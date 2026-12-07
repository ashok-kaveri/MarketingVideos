#!/usr/bin/env python3
"""Patch alignment check (REVIEW_LESSONS A#31): every `patches:` cover must hide the whole element it replaces and
must not stick out past it. Run after `npm run props -- <c>` (reads engine/src/generated/<c>.json), no render needed.

usage: python3 tools/patch_check.py <carrier> [--scene <id>] [--samples 3] [--props other.json]

For each patch, at a few moments of its time window, the source frame is taken and the patch is painted over it
(its bg and radius; text ignored). Then, per side (corners left out):
  - PEEK:     just outside the patch, pixels are neither the page nor the patch colour -> the element's edge,
              border, text or icon shows around the patch (grow that side: negative inset).
  - OVERHANG: just inside the patch, the original pixels are the page, not the element, and the patch colour
              differs from the page -> a block of patch colour sticks out (shrink that side: positive inset).
  - COLOUR:   the patch bg differs from the element it covers (and from the page) -> a visible two-tone box.
Exit code 1 if anything is flagged. Writes carriers/<c>/review/patch_check/{report.md, <scene>_<n>.png}
(flagged patches, 3x crop: original | patched).
"""
import json, shutil, subprocess, sys, tempfile
from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
FPS = 30
args = [a for a in sys.argv[1:] if not a.startswith("--")]
if not args:
    sys.exit(__doc__)
code = args[0]
opt = lambda k, d=None: sys.argv[sys.argv.index(k) + 1] if k in sys.argv else d
only = opt("--scene")
samples = int(opt("--samples", 3))
props = Path(opt("--props")) if opt("--props") else ROOT / "engine" / "src" / "generated" / f"{code}.json"
if not props.exists():
    sys.exit(f"{props} missing: run `cd engine && npm run props -- {code}` first")
out = ROOT / "carriers" / code / "review" / "patch_check"
shutil.rmtree(out, ignore_errors=True)
out.mkdir(parents=True)
tmp = Path(tempfile.mkdtemp(prefix="patch_check_"))

TOL = 14          # colour distance that still counts as "the same colour"
NEAR = (2, 6)     # px outside / inside (1 px left for anti-aliasing) the patch edge that are tested (source px at 4K; scaled for other sizes)
SEAM = 5          # a shade step still visible next to a flat patch (#2a2a2a vs #303030)
FAR = (12, 20)    # px outside: the page around the element
FLAG = 0.08       # share of a side's tested pixels that must be wrong to flag it

def hexrgb(h):
    h = h.lstrip("#")
    if len(h) == 3: h = "".join(c * 2 for c in h)
    return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))

def dist(a, b):
    return max(abs(a[0] - b[0]), abs(a[1] - b[1]), abs(a[2] - b[2]))

def dominant(px):
    """most common colour (quantised to 4 levels) and its mean, so text and anti-aliasing don't count"""
    buckets = {}
    for p in px:
        k = (p[0] >> 2, p[1] >> 2, p[2] >> 2)
        buckets.setdefault(k, []).append(p)
    if not buckets: return None
    best = max(buckets.values(), key=len)
    return tuple(sum(c[i] for c in best) // len(best) for i in range(3))

def src_time(media, f):
    segs = media.get("segments") or []
    for s in segs:
        if s["outFrom"] <= f < s["outTo"]:
            return s["srcFrom"] if s.get("freeze") else s["srcFrom"] + (f - s["outFrom"]) / FPS * s["rate"]
    if segs:
        last = segs[-1]
        return last["srcFrom"] if last.get("freeze") else max(0, last["srcTo"] - 1 / FPS)
    return 0

_cache = {}
def frame(media, t):
    src = ROOT / media["src"]
    if media["kind"] == "image":
        key = (src, 0)
        if key not in _cache: _cache[key] = Image.open(src).convert("RGB")
        return _cache[key]
    key = (src, round(t, 2))
    if key not in _cache:
        png = tmp / f"{len(_cache)}.png"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t:.3f}", "-i", str(src), "-frames:v", "1", str(png)], check=True)
        _cache[key] = Image.open(png).convert("RGB")
    return _cache[key]

def side_pixels(img, rect, d0, d1, side, skip):
    """pixels in a band d0..d1 px outside (positive) or inside (negative) one side of rect, corners skipped"""
    x, y, w, h = rect
    W, H = img.size
    px = img.load()
    res = []
    for d in range(d0, d1 + 1) if d0 <= d1 else range(d0, d1 - 1, -1):
        if side in ("top", "bottom"):
            yy = y - d if side == "top" else y + h - 1 + d
            if 0 <= yy < H:
                res += [px[xx, yy] for xx in range(max(0, x + skip), min(W, x + w - skip))]
        else:
            xx = x - d if side == "left" else x + w - 1 + d
            if 0 <= xx < W:
                res += [px[xx, yy] for yy in range(max(0, y + skip), min(H, y + h - skip))]
    return res

def paint(img, p):
    im = img.copy()
    x, y, w, h = p["rect"]
    ImageDraw.Draw(im).rounded_rectangle([x, y, x + w - 1, y + h - 1], radius=p.get("radius") or 0, fill=hexrgb(p["bg"]))
    return im

def check(img, p):
    """-> list of problems for one patch on one frame"""
    k = img.size[0] / 3840
    s = lambda v: max(1, round(v * k))
    x, y, w, h = p["rect"]
    patched = paint(img, p)
    bg = hexrgb(p["bg"])
    skip = (p.get("radius") or 0) + s(6)
    inner_all = [img.getpixel((xx, yy)) for xx in range(x + s(2), x + w - s(2), s(3)) for yy in range(y + s(2), y + h - s(2), s(3))
                 if 0 <= xx < img.size[0] and 0 <= yy < img.size[1]]
    element = dominant(inner_all)
    probs = []
    page_all = []
    for side in ("left", "top", "right", "bottom"):
        far = side_pixels(img, p["rect"], s(FAR[0]), s(FAR[1]), side, skip)
        page = dominant(far)
        if page is None or element is None: continue
        page_all += far
        near_out = side_pixels(patched, p["rect"], s(NEAR[0]), s(NEAR[1]), side, skip)
        mirror = side_pixels(img, p["rect"], -s(NEAR[0]) + 1, -s(NEAR[1]) + 1, side, skip)   # same spots, just inside
        # what still shows: neither the page nor the patch colour (an element edge of the same colour as the patch just
        # makes the shape a few px wider, which nobody sees), where the covered thing runs on across the edge (the pixel
        # mirrored inside is not the page either). A border, divider or the next word beside the patch is not a peek.
        peek = sum(1 for c, m in zip(near_out, mirror) if dist(c, page) > SEAM and dist(c, bg) > SEAM and dist(m, page) > SEAM) / max(1, len(near_out))
        if peek > FLAG:
            probs.append(f"PEEK {side}: {peek:.0%} of the {NEAR[1]} px band outside still shows the covered element — grow the {side} edge (negative inset)")
        if dist(element, page) <= TOL:
            continue   # element looks like the page on this side: nothing to overhang
        near_in = side_pixels(img, p["rect"], -s(NEAR[0]), -s(NEAR[1]), side, skip)
        over = sum(1 for c in near_in if dist(c, page) <= TOL and dist(c, element) > TOL) / max(1, len(near_in))
        if over > FLAG * 2 and dist(bg, page) > TOL:
            probs.append(f"OVERHANG {side}: {over:.0%} of the patch edge covers the page ({fmt(page)}), not the element — shrink the {side} edge (positive inset)")
    page = dominant(page_all)
    if element and page and dist(bg, element) > TOL and dist(bg, page) > TOL:
        probs.append(f"COLOUR: patch bg {p['bg']} matches neither the element ({fmt(element)}) nor the page ({fmt(page)})")
    return probs

fmt = lambda c: "#%02x%02x%02x" % c

def blocks(scene):
    b = scene.get("block")
    return [("", b)] if b else []

report = [f"# Patch check — {code}", "", "| scene | patch | rect | time (src s) | problem |", "|---|---|---|---|---|"]
flagged = 0
n_patches = 0
for sc in json.load(open(props))["scenes"]:
    if only and sc["id"] != only: continue
    for _, b in blocks(sc):
        media = b["media"]
        for i, p in enumerate(b.get("patches") or []):
            if p["to"] >= 1e8 or p.get("noCheck"): continue   # callout copies of an earlier scene's patches; `check: false`
            n_patches += 1
            span = p["to"] - p["from"]
            fs = [p["from"] + min(6, span // 4)] if media["kind"] == "image" else \
                 sorted({int(p["from"] + span * (j + 0.5) / samples) for j in range(samples)})
            seen = {}
            for f in fs:
                t = src_time(media, f)
                img = frame(media, t)
                for pr in check(img, p):
                    seen.setdefault(pr.split(":")[0], (pr, t, img))
            if not seen: continue
            flagged += 1
            label = p.get("text") or p.get("image") or p["bg"]
            for pr, t, img in seen.values():
                report.append(f"| {sc['id']} | {label} | {p['rect']} | {t:.2f} | {pr} |")
            pr, t, img = next(iter(seen.values()))
            x, y, w, h = p["rect"]
            m = round(40 * img.size[0] / 3840)
            box = (max(0, x - m), max(0, y - m), min(img.size[0], x + w + m), min(img.size[1], y + h + m))
            a, z = img.crop(box), paint(img, p).crop(box)
            sheet = Image.new("RGB", (a.width * 2 + 8, a.height), (255, 0, 255))
            sheet.paste(a, (0, 0)); sheet.paste(z, (a.width + 8, 0))
            sheet = sheet.resize((sheet.width * 3, sheet.height * 3), Image.NEAREST)
            sheet.save(out / f"{sc['id']}_{i}.png")

report += ["", f"{n_patches} patches checked, {flagged} flagged. Crops (original | patched, 3x): review/patch_check/*.png"]
if not flagged:
    del report[2:4]
(out / "report.md").write_text("\n".join(report) + "\n")
shutil.rmtree(tmp, ignore_errors=True)
print("\n".join(report))
sys.exit(1 if flagged else 0)
