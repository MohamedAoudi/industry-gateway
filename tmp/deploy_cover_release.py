import argparse
import hashlib
import json
import re
import shlex
import stat
import subprocess
import sys
from datetime import datetime, timezone
from pathlib import Path

import paramiko

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
REMOTE = '/home/aoudi/industry-gateway'
FILES = [
    'backend/app/Http/Controllers/MediaItemController.php',
    'frontend/src/Admin/pages/MediaCenter/ManageMediaCenter.jsx',
    'frontend/src/User/pages/MediaCenter/MediaCenterSection.jsx',
]


def run(command, timeout=120):
    _, out, err = ssh.exec_command(command, timeout=timeout)
    output = out.read().decode('utf-8', errors='replace')
    errors = err.read().decode('utf-8', errors='replace')
    code = out.channel.recv_exit_status()
    if code:
        # Commands never contain credentials. Do not print arbitrary server exception bodies.
        raise RuntimeError(f'Remote command failed with exit {code}: {output[:1200]} {errors[:600]}')
    return output


def mkdir(path, mode=0o755):
    try:
        sftp.stat(path)
    except FileNotFoundError:
        mkdir(path.rsplit('/', 1)[0], mode)
        sftp.mkdir(path, mode)


def read(path):
    with sftp.open(path, 'rb') as handle:
        return handle.read()


def write(path, data, mode=0o644):
    mkdir(path.rsplit('/', 1)[0])
    with sftp.open(path, 'wb') as handle:
        handle.set_pipelined(True)
        handle.write(data)
    sftp.chmod(path, mode)


FINGERPRINT = '''import os,hashlib,json
base='/home/aoudi/industry-gateway/backend/storage/app/public'
files={}
for directory,dirs,names in os.walk(base):
    dirs.sort()
    for name in sorted(names):
        path=os.path.join(directory,name)
        if os.path.islink(path):
            files[os.path.relpath(path,base)]='symlink:'+os.readlink(path)
        else:
            digest=hashlib.sha256()
            with open(path,'rb') as handle:
                for chunk in iter(lambda:handle.read(1024*1024),b''):
                    digest.update(chunk)
            files[os.path.relpath(path,base)]=digest.hexdigest()
print(json.dumps(files,sort_keys=True))
'''


def fingerprint():
    return json.loads(run("python3 - <<'PY'\n" + FINGERPRINT + '\nPY'))


def prepare():
    stamp = datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    release = '/home/aoudi/airip-cover-' + stamp
    mkdir(release, 0o700)
    sftp.chmod(release, 0o700)
    stage = release + '/new'
    mkdir(stage, 0o700)
    existing = []
    previous = json.loads((ROOT / 'tmp/drive-deployment.json').read_text())
    for relative in FILES:
        local = (ROOT / relative).read_bytes()
        try:
            server = read(REMOTE + '/' + relative)
            existing.append(relative)
            try:
                if relative in previous['files']:
                    base = read(previous['stage'] + '/' + relative)
                else:
                    base = subprocess.run(['git', 'show', 'HEAD:' + relative], cwd=ROOT, capture_output=True, check=True).stdout
                if server.replace(b'\r', b'') != base.replace(b'\r', b''):
                    # Protect edits already made on the server from a blind replacement.
                    raise RuntimeError('Server file differs from the repository baseline: ' + relative)
            except subprocess.CalledProcessError:
                raise RuntimeError('Unexpected existing new file on server: ' + relative)
        except FileNotFoundError:
            pass
        write(stage + '/' + relative, local)

    build = ROOT / 'tmp/cover-production-build'
    assert (build / 'index.html').is_file()
    assets = []
    asset_hash_script = FINGERPRINT.replace("backend/storage/app/public", "frontend/dist/assets")
    remote_assets = json.loads(run("python3 - <<'PY'\n" + asset_hash_script + '\nPY'))
    for path in (build / 'assets').iterdir():
        if path.is_file():
            relative = 'frontend/dist/assets/' + path.name
            local = path.read_bytes()
            if path.name in remote_assets:
                if remote_assets[path.name] == hashlib.sha256(local).hexdigest():
                    continue
                raise RuntimeError('Existing hashed asset has different content: ' + relative)
            assets.append(relative)
            write(stage + '/' + relative, local)
    write(stage + '/frontend/dist/index.html', (build / 'index.html').read_bytes())

    backup_files = existing + ['frontend/dist/index.html']
    command = 'set -eu\numask 077\ncd ' + shlex.quote(REMOTE) + '\ntar -czf ' + shlex.quote(release + '/before.tar.gz') + ' ' + ' '.join(shlex.quote(path) for path in backup_files)
    run(command)
    for relative in FILES:
        if relative.endswith('.php'):
            run('/usr/bin/php8.4 -l ' + shlex.quote(stage + '/' + relative))
    before = fingerprint()
    write(release + '/storage-before.json', json.dumps(before, sort_keys=True).encode(), 0o600)
    metadata = {'release': release, 'stage': stage, 'files': FILES, 'assets': assets, 'storage_count': len(before), 'existing': existing}
    (ROOT / 'tmp/cover-deployment.json').write_text(json.dumps(metadata, indent=2), encoding='utf-8')
    write(release + '/manifest.json', json.dumps(metadata, indent=2).encode(), 0o600)
    print(json.dumps({'prepared': True, 'release': release, 'new_assets': len(assets), 'storage_files': len(before)}), flush=True)


def deploy():
    metadata = json.loads((ROOT / 'tmp/cover-deployment.json').read_text())
    stage, release = metadata['stage'], metadata['release']
    # Install compiled assets before switching the HTML entrypoint. Existing assets remain available.
    for relative in metadata['assets']:
        target = REMOTE + '/' + relative
        write(target, read(stage + '/' + relative))
    for relative in FILES:
        target = REMOTE + '/' + relative
        mkdir(target.rsplit('/', 1)[0])
        temporary = target + '.drive-deploy-new'
        write(temporary, read(stage + '/' + relative), 0o600 if relative.endswith('/.env') else 0o644)
        sftp.posix_rename(temporary, target)
    print('Cover selection changes installed; server environment preserved.', flush=True)
    print(run('/usr/bin/php8.4 -l ' + shlex.quote(REMOTE + '/backend/app/Http/Controllers/MediaItemController.php')), flush=True)
    html = REMOTE + '/frontend/dist/index.html'
    write(html + '.drive-deploy-new', read(stage + '/frontend/dist/index.html'))
    sftp.posix_rename(html + '.drive-deploy-new', html)
    after = fingerprint()
    before = json.loads(read(release + '/storage-before.json'))
    write(release + '/storage-after.json', json.dumps(after, sort_keys=True).encode(), 0o600)
    if before != after:
        raise RuntimeError('Public storage fingerprint changed; investigate before completing deployment.')
    print(json.dumps({'deployed': True, 'storage_unchanged': True, 'storage_files': len(after), 'backup': release + '/before.tar.gz'}), flush=True)


parser = argparse.ArgumentParser()
parser.add_argument('phase', choices=['prepare', 'deploy'])
args = parser.parse_args()
password = sys.stdin.readline().rstrip('\r\n')
ssh = paramiko.SSHClient()
ssh.load_system_host_keys()
ssh.connect('37.59.135.234', username='aoudi', password=password, timeout=20, look_for_keys=False, allow_agent=False)
password = None
sftp = ssh.open_sftp()
try:
    {'prepare': prepare, 'deploy': deploy}[args.phase]()
finally:
    sftp.close()
    ssh.close()
