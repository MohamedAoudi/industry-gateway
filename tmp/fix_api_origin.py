import sys, json, hashlib, re, shlex
from pathlib import Path
from datetime import datetime, timezone
import paramiko

sys.stdout.reconfigure(encoding='utf-8')
ssh = paramiko.SSHClient()
ssh.load_system_host_keys()
ssh.connect('37.59.135.234', username='aoudi', password=sys.stdin.readline().rstrip('\r\n'), timeout=20, look_for_keys=False, allow_agent=False)
sftp = ssh.open_sftp()
base = '/home/aoudi/industry-gateway/frontend'
root = Path(__file__).resolve().parents[1] / 'frontend'

def read(path):
    with sftp.open(path, 'rb') as f:
        f.prefetch()
        return f.read()

def write(path, data):
    with sftp.open(path, 'wb') as f:
        f.set_pipelined(True)
        f.write(data)
    sftp.chmod(path, 0o644)

try:
    html = read(base + '/dist/index.html')
    assets = re.findall(rb'/assets/[^"\s]+\.js', html)
    print(json.dumps({'remote_entrypoints': [a.decode() for a in assets]}), flush=True)
    for asset in assets:
        data = read(base + '/dist' + asset.decode())
        print(json.dumps({'asset': asset.decode(), 'contains_local_api': b'http://localhost:8000' in data}), flush=True)
    if sys.argv[1] == 'deploy':
        release = '/home/aoudi/airip-api-origin-' + datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
        sftp.mkdir(release, 0o700)
        for relative, name in [('dist/index.html', 'index.html'), ('src/api/apiAdmin.jsx', 'apiAdmin.jsx')]:
            write(release + '/' + name, read(base + '/' + relative))
        try:
            write(release + '/env.production', read(base + '/.env.production'))
        except FileNotFoundError:
            pass
        uploaded = 0
        command = 'sha256sum ' + shlex.quote(base + '/dist/assets') + '/*'
        _, out, err = ssh.exec_command(command)
        hashes = {line.split(None, 1)[1].strip(): line.split(None, 1)[0] for line in out.read().decode().splitlines()}
        if out.channel.recv_exit_status():
            raise RuntimeError('Could not hash server assets')
        for path in (root / 'dist/assets').iterdir():
            if not path.is_file():
                continue
            target = base + '/dist/assets/' + path.name
            content = path.read_bytes()
            if target in hashes:
                if hashes[target] == hashlib.sha256(content).hexdigest():
                    continue
                raise RuntimeError('Asset content conflict: ' + path.name)
            else:
                write(target, content)
                uploaded += 1
        for relative in ['src/api/apiAdmin.jsx', '.env.production']:
            target = base + '/' + relative
            write(target + '.api-fix-new', (root / relative).read_bytes())
            sftp.posix_rename(target + '.api-fix-new', target)
        target = base + '/dist/index.html'
        write(target + '.api-fix-new', (root / 'dist/index.html').read_bytes())
        sftp.posix_rename(target + '.api-fix-new', target)
        print(json.dumps({'deployed': True, 'backup': release, 'uploaded_assets': uploaded}), flush=True)
finally:
    sftp.close()
    ssh.close()
