import getpass, hashlib, io, json, os, shlex, subprocess, tarfile, sys
from datetime import datetime, timezone
from pathlib import Path
import paramiko

sys.stdout.reconfigure(encoding='utf-8')
ROOT = Path(__file__).resolve().parents[1]
REMOTE = '/home/aoudi/industry-gateway'
ssh = paramiko.SSHClient()
ssh.load_system_host_keys()
ssh.connect('37.59.135.234', username='aoudi', password=getpass.getpass('SSH password: '), look_for_keys=False, allow_agent=False, timeout=25)
sftp = ssh.open_sftp()

def run(command, timeout=180):
    _, out, err = ssh.exec_command(command, timeout=timeout)
    result, errors = out.read().decode(), err.read().decode()
    if out.channel.recv_exit_status():
        raise RuntimeError('Remote operation failed: ' + result[:1500] + errors[:800])
    return result

def read(path):
    with sftp.open(path, 'rb') as f:
        return f.read()

def python(code):
    return run("python3 - <<'PY'\n" + code + '\nPY')

def digest(data):
    return hashlib.sha256(data).hexdigest()

def protected():
    return json.loads(python("""import os,hashlib,json
root='/home/aoudi/industry-gateway'
paths=[]
for folder in ['backend','frontend']:
 for name in os.listdir(root+'/'+folder):
  if name.startswith('.env') and os.path.isfile(root+'/'+folder+'/'+name): paths.append(folder+'/'+name)
for d,dirs,files in os.walk(root+'/backend/storage/app'):
 for f in files: paths.append(os.path.relpath(os.path.join(d,f),root))
result={}
for p in sorted(paths):
 with open(root+'/'+p,'rb') as f: result[p]=hashlib.file_digest(f,'sha256').hexdigest()
print(json.dumps(result))
""".replace("hashlib.file_digest(f,'sha256').hexdigest()", "hashlib.sha256(f.read()).hexdigest()")))

try:
    for path in ['backend/composer.json', 'backend/composer.lock', 'frontend/package.json', 'frontend/package-lock.json']:
        remote_data = read(REMOTE+'/'+path)
        local_data = (ROOT/path).read_bytes()
        if remote_data.replace(b'\r', b'') != local_data.replace(b'\r', b''):
            remote_json, local_json = json.loads(remote_data), json.loads(local_data)
            if path == 'backend/composer.json':
                remote_json['require'].pop('php', None)
                local_json['require'].pop('php', None)
            elif path == 'backend/composer.lock':
                remote_packages = {p['name']:p['version'] for p in remote_json['packages']}
                local_packages = {p['name']:p['version'] for p in local_json['packages']}
                if not set(local_packages).issubset(remote_packages):
                    raise RuntimeError('Server lacks required PHP packages')
                if not remote_packages['laravel/framework'].startswith('v12.'):
                    raise RuntimeError('Unexpected server Laravel version')
                print('Preserving server PHP dependencies; Laravel 12 verified.', flush=True)
                continue
            if remote_json != local_json:
                raise RuntimeError('Dependency manifest differs; requires review: '+path)
    print('Dependency versions match the server.', flush=True)
    env = dict(os.environ)
    for name in list(env):
        if name.startswith('VITE_'): del env[name]
    for filename in ['.env', '.env.production', '.env.production.local']:
        try: contents = read(REMOTE+'/frontend/'+filename).decode()
        except FileNotFoundError: continue
        for line in contents.splitlines():
            if line.strip().startswith('VITE_') and '=' in line:
                key,value=line.split('=',1)
                env[key.strip()]=value.strip().strip('\"\'')
    if env.get('VITE_API_BASE_URL','').rstrip('/') != 'https://airip.aidsmo.org':
        raise RuntimeError('Unexpected production API origin')
    build = ROOT/('tmp/production-build-'+datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ'))
    subprocess.run(['npm.cmd','run','build','--','--outDir',str(build)], cwd=ROOT/'frontend', env=env, check=True, stdout=subprocess.DEVNULL)
    print('Production build passed using server VITE settings.', flush=True)
    prefixes=['frontend/src','backend/app','backend/routes','backend/database/migrations']
    files={}
    for prefix in prefixes:
        for p in (ROOT/prefix).rglob('*'):
            if p.is_file(): files[p.relative_to(ROOT).as_posix()]=p.read_bytes()
    for name in []:
        p=ROOT/'frontend'/name
        if p.exists(): files['frontend/'+name]=p.read_bytes()
    server_hashes=json.loads(python('import os,json,hashlib\nr='+repr(REMOTE)+'\nresult={}\nfor base in '+repr(prefixes)+':\n for d,ds,fs in os.walk(r+"/"+base):\n  for f in fs:\n   p=os.path.join(d,f)\n   with open(p,"rb") as h: result[os.path.relpath(p,r)]=hashlib.sha256(h.read().replace(b"\\r",b"")).hexdigest()\nprint(json.dumps(result))'))
    changed={}
    for name,data in files.items():
        current=server_hashes.get(name)
        if current is None:
            try: current=digest(read(REMOTE+'/'+name).replace(b'\r',b''))
            except FileNotFoundError: pass
        if current != digest(data.replace(b'\r',b'')): changed[name]=data
    before=protected()
    stamp=datetime.now(timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    release='/home/aoudi/airip-release-'+stamp
    run('umask 077; mkdir -p '+shlex.quote(release+'/new'))
    archive=ROOT/'tmp/current-release.tar.gz'
    dist_hashes=json.loads(python('import os,hashlib,json\nr='+repr(REMOTE+'/frontend/dist')+'\nd={}\nfor root,dirs,names in os.walk(r):\n for name in names:\n  p=os.path.join(root,name)\n  with open(p,"rb") as f: d[os.path.relpath(p,r)]=hashlib.sha256(f.read()).hexdigest()\nprint(json.dumps(d))'))
    with tarfile.open(archive,'w:gz') as tar:
        for name,data in changed.items():
            info=tarfile.TarInfo(name); info.size=len(data); info.mode=0o644
            tar.addfile(info,io.BytesIO(data))
        for p in build.rglob('*'):
            if p.is_file():
                relative=p.relative_to(build).as_posix()
                if relative == 'index.html' or dist_hashes.get(relative) != digest(p.read_bytes()):
                    tar.add(p,arcname='frontend/dist/'+relative)
    sftp.put(str(archive),release+'/release.tar.gz')
    run('tar -xzf '+shlex.quote(release+'/release.tar.gz')+' -C '+shlex.quote(release+'/new'))
    existing=[name for name in changed if name in server_hashes]
    for name in changed:
        if name not in existing:
            try: sftp.stat(REMOTE+'/'+name); existing.append(name)
            except FileNotFoundError: pass
    existing.append('frontend/dist/index.html')
    run('cd '+shlex.quote(REMOTE)+' && tar -czf '+shlex.quote(release+'/before.tar.gz')+' '+ ' '.join(shlex.quote(n) for n in existing))
    for name in changed:
        if name.endswith('.php'): run('/usr/bin/php8.4 -l '+shlex.quote(release+'/new/'+name))
    manifest={'release':release,'files':list(changed),'existing':existing,'protected_count':len(before)}
    (ROOT/'tmp/current-deployment.json').write_text(json.dumps(manifest,indent=2))
    with sftp.open(release+'/manifest.json','w') as f: f.write(json.dumps(manifest))
    print(json.dumps({'prepared':True,'changed_files':len(changed),'protected_files':len(before),'backup':release+'/before.tar.gz'}),flush=True)
    # Install assets first; retain old hashed assets so already-open pages keep working.
    print(python('import os,shutil\nr='+repr(REMOTE)+'\ns='+repr(release+'/new')+'\nfor d,ds,fs in os.walk(s+"/frontend/dist"):\n for f in fs:\n  p=os.path.join(d,f); rel=os.path.relpath(p,s)\n  if rel=="frontend/dist/index.html": continue\n  target=r+"/"+rel\n  os.makedirs(os.path.dirname(target),exist_ok=True)\n  shutil.copy2(p,target)\nfor rel in '+repr([name for name in changed if not name.startswith('backend/routes/')])+':\n target=r+"/"+rel\n os.makedirs(os.path.dirname(target),exist_ok=True)\n mode=os.stat(target).st_mode & 0o777 if os.path.exists(target) else 0o644\n shutil.copyfile(s+"/"+rel,target+".release-new")\n os.chmod(target+".release-new",mode)\n os.replace(target+".release-new",target)\nprint("Application files installed.")'),flush=True)
    print(run('cd '+shlex.quote(REMOTE+'/backend')+' && /usr/bin/php8.4 artisan migrate --path=database/migrations/2026_12_22_000001_create_admin_community_tables.php --force'), flush=True)
    route_files=[name for name in changed if name.startswith('backend/routes/')]
    python('import os,shutil\nr='+repr(REMOTE)+'\ns='+repr(release+'/new')+'\nfor rel in '+repr(route_files)+':\n target=r+"/"+rel\n mode=os.stat(target).st_mode & 0o777 if os.path.exists(target) else 0o644\n shutil.copyfile(s+"/"+rel,target+".release-new")\n os.chmod(target+".release-new",mode)\n os.replace(target+".release-new",target)')
    print(run('cd '+shlex.quote(REMOTE+'/backend')+' && /usr/bin/php8.4 artisan route:clear && /usr/bin/php8.4 artisan route:list --path=admin-community'), flush=True)
    python('import os,shutil\np='+repr(REMOTE+'/frontend/dist/index.html')+'\nshutil.copyfile('+repr(release+'/new/frontend/dist/index.html')+',p+".release-new")\nos.replace(p+".release-new",p)')
    after=protected()
    if before != after:
        raise RuntimeError('Protected files changed during deployment; investigate concurrent writes')
    html=run('curl --fail --silent https://airip.aidsmo.org/')
    import re
    if digest(html.encode()) != digest((build/'index.html').read_bytes()):
        raise RuntimeError('Live HTML does not match the new production build')
    assets=re.findall(r'(?:src|href)="(/assets/[^\"]+)"',html)
    for asset in assets:
        live=run('curl --fail --silent --output /tmp/airip-verify-asset '+shlex.quote('https://airip.aidsmo.org'+asset)+' && sha256sum /tmp/airip-verify-asset').split()[0]
        if live != digest((build/asset.removeprefix('/')).read_bytes()):
            raise RuntimeError('Live asset differs from release: '+asset)
    api=json.loads(run('curl --fail --silent https://airip.aidsmo.org/api/media-items?category=releases'))
    for path in ['/api/admin-community/posts','/api/admin-community/posts/1/image']:
        status=run('curl --silent --output /dev/null --write-out "%{http_code}" --header "Accept: application/json" '+shlex.quote('https://airip.aidsmo.org'+path)).strip()
        if status != '401': raise RuntimeError('Private endpoint did not reject guest: '+path+' ('+status+')')
    verify_php = '''<?php
require '/home/aoudi/industry-gateway/backend/vendor/autoload.php';
$app = require '/home/aoudi/industry-gateway/backend/bootstrap/app.php';
$app->make(Illuminate\\Contracts\\Console\\Kernel::class)->bootstrap();
$user = App\\Models\\User::where('role','superviseur')->firstOrFail();
$request = Illuminate\\Http\\Request::create('/api/admin-community/posts','GET');
$request->setUserResolver(fn () => $user);
$response = app(App\\Http\\Controllers\\AdminCommunityController::class)->index($request);
$payload = $response->getData(true);
if (!is_array($payload['data']) || $response->getStatusCode() !== 200) throw new RuntimeException('Community read failed');
echo json_encode(['admin_feed_ok'=>true,'total_posts'=>$payload['total']]);
'''
    # PHP namespace separators are single backslashes in the generated source.
    verify_php=verify_php.replace('\\\\','\\')
    with sftp.open(release+'/verify-community.php','w') as f: f.write(verify_php)
    print(run('/usr/bin/php8.4 '+shlex.quote(release+'/verify-community.php')),flush=True)
    print(json.dumps({'deployed':True,'protected_unchanged':True,'live_assets_checked':len(assets),'api_ok':isinstance(api.get('data'),list),'backup':release+'/before.tar.gz'}),flush=True)
finally:
    sftp.close(); ssh.close()
