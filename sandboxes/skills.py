"""Install original SmolVM 1.45.5 skill packets only in selected clients."""

import os
import subprocess
import tarfile
import tempfile
from pathlib import Path, PurePosixPath

REVISION = 'bd63f292547ea19a0d0bd870b11a03a5b3c10bdb'
PACKETS = ('coding-agent', 'throwaway-machine', 'dev-env', 'branch-and-checkpoint',
           'credentials', 'pack', 'teardown', 'local-api')


def inventory(folder):
    files = {}
    for path in folder.rglob('*'):
        if path.is_symlink() or not (path.is_dir() or path.is_file()):
            raise ValueError(f'Unexpected file in skill: {path}')
        if path.is_file():
            files[path.relative_to(folder)] = (path.read_bytes(), bool(path.stat().st_mode & 0o111))
    return files


def fetch():
    files = {name: {} for name in PACKETS}
    with tempfile.TemporaryFile() as raw:
        subprocess.run(['gh', 'api', f'repos/smol-machines/smolvm/tarball/{REVISION}'],
                       stdout=raw, check=True)
        raw.seek(0)
        with tarfile.open(fileobj=raw, mode='r:gz') as archive:
            for entry in archive:
                parts = PurePosixPath(entry.name).parts
                if len(parts) < 4 or parts[1] != 'docs' or parts[2] not in files or entry.isdir():
                    continue
                if not entry.isreg() or '..' in parts or parts[0] == '/':
                    raise ValueError(f'Unexpected packet entry: {entry.name}')
                path = Path(*parts[3:])
                files[parts[2]][path] = (archive.extractfile(entry).read(), bool(entry.mode & 0o111))
    items = [item for packet in files.values() for item in packet.values()]
    if (len(items), sum(exe for _, exe in items)) != (74, 32) or not all(
            Path('SKILL.md') in packet for packet in files.values()):
        raise ValueError('Unexpected SmolVM skill inventory')
    return files


def install(clients):
    home = Path.home()
    roots = {
        'omp': Path(os.environ.get('PI_CODING_AGENT_DIR') or home / '.omp/agent') / 'skills',
        'claude': Path(os.environ.get('CLAUDE_CONFIG_DIR') or home / '.claude') / 'skills',
        'codex': Path(os.environ.get('CODEX_HOME') or home / '.agents') / 'skills',
    }
    selected = list(dict.fromkeys(roots[client].expanduser().resolve() for client in clients))
    files = fetch()
    missing = []
    for root in selected:
        for name, packet in files.items():
            target = root / name
            if target.is_symlink() or target.exists():
                if not target.is_dir() or inventory(target.resolve()) != packet:
                    raise ValueError(f'Existing skill differs; nothing installed: {target}')
            else:
                missing.append(target)
    for target in missing:
        target.parent.mkdir(parents=True, exist_ok=True)
        if target.parent != selected[0]:
            target.symlink_to(selected[0] / target.name, target_is_directory=True)
            continue
        with tempfile.TemporaryDirectory(dir=target.parent) as stage:
            packet = Path(stage) / target.name
            for path, (data, executable) in files[target.name].items():
                dest = packet / path
                dest.parent.mkdir(parents=True, exist_ok=True)
                dest.write_bytes(data)
                dest.chmod(0o755 if executable else 0o644)
            packet.rename(target)
    return f'Verified 8 SmolVM skills for {", ".join(clients)} at {REVISION}.'
