"""Optional Ubuntu guests. No VM or host credentials are part of the distribution."""

import argparse
import contextlib
import fcntl
import hashlib
import json
import os
import platform
import secrets
import shutil
import signal
import socket
import subprocess
import sys
import tempfile
from pathlib import Path

VERSION = '1.45.5'
UBUNTU = 'ubuntu:24.04@sha256:90aa95dc2dc1c90f4757324b71c82f19bcafc69e46b22ac44fa3aeef7541a563'
RECIPES = Path(__file__).resolve().parent / 'recipes'
HOME = Path(os.environ.get('ROADWARRIOR_SANDBOX_HOME') or Path.home() / 'SmolVM/roadwarrior').absolute()
DIST = f'smolvm-{VERSION}-darwin-arm64'
PROFILES = {
    'dev': ('dev.sh', 'editor.lua', 'verify-dev.sh', 'verify-editor.lua'),
    'internet': ('internet.sh', 'browse.py', 'verify-internet.py'),
    'research': ('research.sh', 'verify-research.sh'),
}
ASSETS = {
    'dev-omp-linux-arm64': ('can1357/oh-my-pi', 'v19.8.14', 'omp-linux-arm64',
                            '443d295404a20375635343310c8d74aa1edb95f807e10b70ff26416da48a2432'),
    'dev-nvim-linux-arm64-v0.13.0.tar.gz': ('neovim/neovim', 'v0.13.0', 'nvim-linux-arm64.tar.gz',
                                          '2b7008f7f7dbf794b5d9e9a21422d629b4e46df98954b67eca1e0700c21f98b8'),
    'dev-bun-linux-aarch64-v1.5.0.zip': ('oven-sh/bun', 'bun-v1.5.0', 'bun-linux-aarch64.zip',
                                      '24f0230bcb70747cf48920197a22ba4e057d67636381a3a764b6a77f7062f159'),
    'research-ghidra-12.2-public.zip': ('NationalSecurityAgency/ghidra', 'Ghidra_12.2_build',
                                      'ghidra_12.2_PUBLIC_20261016.zip',
                                      '2c2cd776db3c1f6a097ba418922378ac3649cadd5e844a6f5f088ae628a7be67'),
    'research-codeql-v2.27.7-linux-arm64.zip': ('github/codeql-cli-binaries', 'v2.27.7',
                                             'codeql-linux-arm64.zip',
                                             '124892b1434a922e32f47af6a96307bf2d7d1a65cc4bc8e2e0bc832ea01b70a4'),
    'research-zword-v0.2.4-aarch64-unknown-linux-gnu.tar.gz': (
        'sai2fast/zword', 'v0.2.4', 'zword-v0.2.4-aarch64-unknown-linux-gnu.tar.gz',
        '73d9cfb1f8e43dd7cb5b670102c50aa26209a4f20406b695c98caf1044e86610'),
}
GUEST_HOME = Path('/home') / 'agent'
GUEST_ENV = (f'HOME={GUEST_HOME}', 'LANG=C.UTF-8', 'PLAYWRIGHT_BROWSERS_PATH=/opt/browsers',
             'CARGO_HOME=/opt/cargo', 'RUSTUP_HOME=/opt/rustup',
             f'PATH={GUEST_HOME}/.local/bin:/opt/tools/bin:/opt/node/bin:/opt/go/bin:/opt/cargo/bin:'
             '/opt/bun/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin')


def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as src:
        for chunk in iter(lambda: src.read(1024 * 1024), b''):
            h.update(chunk)
    return h.hexdigest()


def download(dest, repo, tag, asset, expected):
    subprocess.run(['gh', 'release', 'download', tag, '-R', repo, '-p', asset, '-O', dest], check=True)
    if digest(dest) != expected:
        raise ValueError(f'Checksum mismatch: {asset}')


def runtime():
    local = HOME / DIST / 'smolvm'
    executable = str(local) if local.is_file() else shutil.which('smolvm')
    if executable and subprocess.check_output([executable, '--version'], text=True).strip() == f'smolvm {VERSION}':
        return executable
    raise ValueError(f'SmolVM {VERSION} required. Run sandbox setup.')


def setup():
    if not (HOME / DIST).exists():
        with tempfile.TemporaryDirectory(dir=HOME) as tmp:
            archive = Path(tmp) / (DIST + '.tar.gz')
            download(archive, 'smol-machines/smolvm', 'v' + VERSION, archive.name,
                     'b56b4b2920127f81249a7706c71244a78f10d9fa0fe2900ab247a678de7b4836')
            subprocess.run(['tar', '-xzf', archive, '-C', tmp], check=True)
            (Path(tmp) / DIST).rename(HOME / DIST)
    print('SmolVM ready:', runtime())


class Guest:
    def __init__(self):
        self.engine = runtime()
        self.name = 'rw-sandbox-' + secrets.token_hex(8)

    def machine(self, action, *args, **options):
        return subprocess.run([self.engine, 'machine', action, '--name', self.name, *args],
                              cwd=HOME, check=True, **options)

    @contextlib.contextmanager
    def create(self, flags):
        self.machine('create', *flags, '--user', '1000:1000', '--', 'sleep', 'infinity')
        try:
            self.machine('start', stdout=sys.stderr)
            yield self
        finally:
            self.machine('delete', '--force', stdout=sys.stderr)

    def copy(self, path, dest):
        subprocess.run([self.engine, 'machine', 'cp', '--mode', '644', path, self.name + ':' + dest], check=True)

    def root(self, *args):
        self.machine('exec', '--user', 'root', '--env', 'HOME=/root', '--stream', '--timeout', '90m', '--', *args)


def launch(image, profile, command, *, online=False, source=None, output=None):
    flags = ['--from', image, '--workdir', '/workspace']
    if profile == 'internet' or online:
        flags.append('--block-private')
    if profile == 'internet':
        flags.extend(['--init', '/usr/local/sbin/internet-init'])
        command = ['/usr/local/bin/internet-entry', *command]
    for path, target in ((source, '/input:ro'), (output, '/output')):
        if path is not None:
            directory = path.resolve(strict=True)
            if not directory.is_dir() or ':' in str(directory) or directory in (Path('/'), Path.home()):
                raise ValueError(f'Use a dedicated directory for {target}')
            flags.extend(['-v', f'{directory}:{target}'])
    with Guest().create(flags) as guest:
        tty = ['-it'] if sys.stdin.isatty() and sys.stdout.isatty() else []
        guest.machine('exec', *tty, '--', *command)


def verify(image, profile):
    if profile == 'internet':
        with socket.socket() as listener:
            listener.bind(('127.0.0.1', 0))
            listener.listen()
            launch(image, profile, ['/opt/web/.venv/bin/python', '/opt/image-recipes/verify-internet.py',
                                    str(listener.getsockname()[1])])
    else:
        launch(image, profile, ['bash', '-ec', 'test -z "$(awk \'NR>1 && $2=="00000000" {print $1}\' /proc/net/route)"; '
                                f'exec bash /opt/image-recipes/verify-{profile}.sh'])
    print(f'{profile}: fresh guest verified')


def build(profile, target):
    if target.exists() or target.is_symlink():
        raise ValueError(f'{profile} already exists. Verify it or explicitly remove it before rebuilding.')
    layers = ('dev', 'research') if profile == 'research' else (profile,)
    files = ('base.sh', 'finalize.sh', *(name for layer in layers for name in PROFILES[layer]))
    assets = {name: spec for name, spec in ASSETS.items() if name.split('-', 1)[0] in layers}
    memory = '12288' if profile == 'research' else '8192'
    flags = ['--image', UBUNTU, '--cpus', '4', '--mem', memory, '--storage', '40',
             '--block-private', '--workdir', '/tmp']
    for item in GUEST_ENV:
        flags.extend(['--env', item])
    with tempfile.TemporaryDirectory(dir=HOME) as work:
        scratch = Path(work)
        folder = scratch / profile
        folder.mkdir()
        for name, spec in assets.items():
            download(scratch / name, *spec)
        with Guest().create(flags) as guest:
            guest.root('mkdir', '-p', '/opt/image-recipes', '/opt/image-assets')
            for name in files:
                guest.copy(RECIPES / name, '/opt/image-recipes/' + name)
            for name in assets:
                guest.copy(scratch / name, '/opt/image-assets/' + name)
            guest.root('bash', '/opt/image-recipes/base.sh', layers[0])
            for layer in layers:
                guest.root('bash', '/opt/image-recipes/' + layer + '.sh')
            identity = 'omp-vuln-research' if profile == 'research' else profile
            guest.root('bash', '/opt/image-recipes/finalize.sh', identity)
            guest.machine('stop')
            policy = ['--cpus', '2', '--mem', '4096'] if profile == 'internet' else ['--no-net']
            entry = ['/usr/local/bin/internet-entry'] if profile == 'internet' else []
            guest.machine('update', *policy, '--workdir', '/workspace', '--', *entry, 'bash')
            subprocess.run([guest.engine, 'pack', 'create', '--from-vm', guest.name, '--include-workspace',
                            '--output', folder / profile], check=True)
        image = folder / (profile + '.smolmachine')
        verify(image, profile)
        receipt = dict(profile=profile, smolvm=VERSION, ubuntu=UBUNTU, bytes=image.stat().st_size,
                       sha256=digest(image), recipes={name: digest(RECIPES / name) for name in files},
                       assets={name: spec[3] for name, spec in assets.items()})
        (folder / 'receipt.json').write_text(json.dumps(receipt, indent=2) + '\n')
        folder.rename(target)
        print('Saved:', target / image.name)


def main():
    parser = argparse.ArgumentParser(prog='roadwarrior.py sandbox', description=__doc__)
    subs = parser.add_subparsers(dest='action', required=True)
    subs.add_parser('list', help='show available profiles and local builds')
    subs.add_parser('setup', help='download the verified Apple Silicon SmolVM runtime locally')
    subs.add_parser('skills', help='install original optional SmolVM skills').add_argument(
        'clients', nargs='+', choices=('omp', 'claude', 'codex'))
    for action, help_text in [('build', 'pull Ubuntu and build locally'), ('verify', 'hash and boot a fresh guest'),
                              ('run', 'run a disposable guest'), ('remove', 'remove a local build')]:
        sub = subs.add_parser(action, help=help_text)
        sub.add_argument('profile', choices=PROFILES)
        if action == 'run':
            sub.add_argument('--input', type=Path, help='read-only directory at /input')
            sub.add_argument('--output', type=Path, help='writable directory at /output')
            sub.add_argument('--online', action='store_true', help='public network access; always on for internet')
        if action == 'remove':
            sub.add_argument('--yes', required=True, action='store_true', help='confirm deletion')
    argv = sys.argv[1:]
    split = argv.index('--') if '--' in argv else len(argv)
    args = parser.parse_args(argv[:split])
    if args.action != 'run' and split != len(argv):
        parser.error('Only run accepts a guest command')
    if args.action == 'list':
        for name in PROFILES:
            image = HOME / name / (name + '.smolmachine')
            print(name, 'public network' if name == 'internet' else 'offline',
                  f'{image.stat().st_size / 2**30:.2f} GiB' if image.is_file() else 'not built', sep=' · ')
        return
    if args.action == 'skills':
        from skills import install
        print(install(args.clients))
        return
    if platform.system() != 'Darwin' or platform.machine() != 'arm64':
        parser.error('These guests require Apple Silicon macOS')
    HOME.mkdir(mode=0o700, parents=True, exist_ok=True)
    with (HOME / '.lock').open('a') as lock:
        try:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
        except BlockingIOError:
            sys.exit('Another sandbox operation is using this directory.')
        if args.action == 'setup':
            return setup()
        profile = args.profile
        folder = HOME / profile
        if args.action == 'build':
            return build(profile, folder)
        image = folder / (profile + '.smolmachine')
        if folder.is_symlink() or image.is_symlink() or not image.is_file():
            raise ValueError(f'No local build. Run sandbox build {profile}')
        receipt = json.loads((folder / 'receipt.json').read_text())
        if receipt['profile'] != profile or digest(image) != receipt['sha256']:
            raise ValueError('Local image does not match the build receipt')
        if args.action == 'remove':
            for file in (image, folder / profile, folder / 'receipt.json'):
                file.unlink(missing_ok=True)
            folder.rmdir()
        elif args.action == 'verify':
            verify(image, profile)
        else:
            launch(image, profile, argv[split+1:] or ['bash'], online=args.online,
                   source=args.input, output=args.output)


if __name__ == '__main__':
    signal.signal(signal.SIGTERM, lambda *_: sys.exit(143))
    try:
        main()
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except (OSError, ValueError, KeyError) as error:
        sys.exit(f'Sandbox: {error}')
