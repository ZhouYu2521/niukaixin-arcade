"""Rebuild the per-game download indexes after updating games/."""
import hashlib
import json
import mimetypes
import subprocess
from pathlib import Path

root = Path(__file__).resolve().parents[1]
out = root / 'downloads'
out.mkdir(exist_ok=True)
def flush_pack(data, pending, batches):
    digest = hashlib.sha256(data).hexdigest()
    pack = out / (digest + '.bin')
    pack.write_bytes(data)
    batches.append([pack.relative_to(root).as_posix(), digest, len(data)])
    for row in pending:
        row[0] = digest
    data.clear()
    pending.clear()


for game in sorted((root / 'games').iterdir()):
    if not game.is_dir():
        continue
    batches = []
    files = {}
    data = bytearray()
    pending = []
    for raw in subprocess.check_output(['git', 'ls-files', '-z', '--', 'games/' + game.name], cwd=root).split(b'\0'):
        if not raw:
            continue
        path = root / raw.decode()
        name = path.relative_to(game).as_posix()
        if path.name.endswith('.html.source'):
            continue
        source = path.with_name(path.name + '.source')
        payload = source if path.suffix == '.html' and source.is_file() else path
        body = payload.read_bytes()
        size = len(body)
        mime = {'.js': 'text/javascript', '.mjs': 'text/javascript', '.wasm': 'application/wasm'}.get(path.suffix) or mimetypes.guess_type(name)[0] or 'application/octet-stream'
        if size >= 65536:
            digest = hashlib.sha256(body).hexdigest()
            files[name] = [digest, 0, size, mime]
            batches.append([payload.relative_to(root).as_posix(), digest, size])
        else:
            files[name] = [None, len(data), size, mime]
            pending.append(files[name])
            data.extend(body)
            if len(data) >= 2**21:
                flush_pack(data, pending, batches)
    if pending:
        flush_pack(data, pending, batches)
    # Identical large files share one download and one saved Blob.
    unique = {row[1]: row for row in batches}
    (out / (game.name + '.json')).write_text(json.dumps({'batches': list(unique.values()), 'files': files}, ensure_ascii=False, separators=(',', ':')))
