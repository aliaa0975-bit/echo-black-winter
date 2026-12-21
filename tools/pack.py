"""Create the V37 developer download with the playable source and tests."""
import json
from pathlib import Path
import re
from zipfile import ZIP_DEFLATED, ZipFile, ZipInfo

root = Path(__file__).resolve().parents[1]
dist = root / "dist"
target = dist / "Echo-V37.zip"
base = "Echo-V37/"
include = {
    "HANDOFF.md",
    "tools/pack.py",
    "tools/catalog.cjs",
    "tools/check.cjs",
}
for folder, suffixes in [
    (root / "tests", {".js", ".cjs"}),
    (dist, {".js", ".html", ".txt", ".wav", ".mp3", ".jpg", ".png", ".webp", ".jpeg"}),
]:
    for file in folder.rglob("*"):
        if file.is_file() and not file.is_symlink() and file.suffix.lower() in suffixes:
            include.add(file.relative_to(root).as_posix())

# The separate release video and download itself are hosted alongside the
# site. Keep the local files page usable when extracted without either.
def local_files(contents):
    html = contents.decode("utf8")
    html = re.sub(r"<!-- server-download -->.*?<!-- /server-download -->", "", html, flags=re.S)
    html = re.sub(
        r"<!-- server-video -->.*?<!-- /server-video -->",
        '<img src="armory/trail.webp" alt="الكلاشنكوف في غابة الصنوبر">'
        '<figcaption>نسخة المطوّر المحلية · ECHO V37</figcaption>',
        html, flags=re.S)
    assert "Echo-V37.zip" not in html and "ECHO-V37.mp4" not in html
    return html.encode("utf8")

tmp = target.with_suffix(".tmp")
with ZipFile(tmp, "w") as out:
    for rel in sorted(include):
        body = (root / rel).read_bytes()
        if rel == "dist/files.html":
            body = local_files(body)
        info = ZipInfo(base + rel, (2026, 12, 20, 0, 0, 0))
        info.create_system = 3
        info.external_attr = 0o100644 << 16
        out.writestr(info, body, compress_type=ZIP_DEFLATED, compresslevel=7)
with ZipFile(tmp) as check:
    assert check.testzip() is None
    assert len(check.namelist()) == len(include)
if tmp.stat().st_size > 25 * 1024 * 1024:
    raise ValueError("Source download exceeds the static file limit")
tmp.replace(target)
print(target.name, len(include), "files", target.stat().st_size, "bytes")
