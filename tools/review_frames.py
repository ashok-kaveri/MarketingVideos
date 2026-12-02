#!/usr/bin/env python3
"""Frames from a render, for reviewing it (before marketing does) and for answering review notes.

    python3 tools/review_frames.py <code> --at 2:00 2:37 3:19       # reviewer timestamps -> scene + frames
    python3 tools/review_frames.py <code> --highlights               # one frame inside every highlight
    python3 tools/review_frames.py <code> --highlights --scenes rules-labels label-fulfil
    python3 tools/review_frames.py <code> --render renders/draft_v3.mp4 --at 2:46   # an older draft

--at prints, for each timestamp, the scene it falls in (id, script words, source file, which zoom/highlight is
showing) and saves a sheet of frames from 2 s before to 2 s after: what the reviewer saw.
--highlights saves one frame at the start and one in the middle of every highlight (the self-review of
REVIEW_LESSONS §1/§9: is the box on the thing the voice names, on a screen that has not changed yet, and is the
named block fully in frame?).

The timeline comes from engine/src/generated/<code>.json, so it must match the render: for an older draft
(rendered from an earlier props file) --at only gives the frames; re-run `npm run props` for the scene lookup
of the current draft.
Output: carriers/<code>/review/frames/<name>.jpg (path printed).
"""
import argparse, json, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
FF_DIR = os.path.join(ROOT, 'engine', 'node_modules', '@remotion', 'compositor-darwin-arm64')


def ffmpeg():
    exe = os.path.join(FF_DIR, 'ffmpeg')
    if os.path.exists(exe):
        return [exe], {**os.environ, 'DYLD_LIBRARY_PATH': FF_DIR}
    return ['ffmpeg'], os.environ


def frame(render, t, out, width=640):
    cmd, env = ffmpeg()
    subprocess.run(cmd + ['-loglevel', 'error', '-y', '-ss', f'{max(t, 0):.2f}', '-i', render, '-frames:v', '1',
                          '-vf', f'scale={width}:-1', out], env=env, check=False)
    return os.path.exists(out)


def sheet(items, out, cols=2, w=640):
    from PIL import Image, ImageDraw
    ims = []
    for path, label in items:
        if not os.path.exists(path):
            continue
        im = Image.open(path).convert('RGB')
        im = im.resize((w, int(im.height * w / im.width)))
        d = ImageDraw.Draw(im)
        d.rectangle((0, im.height - 22, w, im.height), fill='black')
        d.text((6, im.height - 18), label, fill='yellow')
        ims.append(im)
    if not ims:
        sys.exit('no frames extracted (is the render path right?)')
    h = ims[0].height
    rows = (len(ims) + cols - 1) // cols
    W = Image.new('RGB', (cols * w, rows * h), 'black')
    for i, im in enumerate(ims):
        W.paste(im, ((i % cols) * w, (i // cols) * h))
    W.save(out, quality=88)
    for p, _ in items:
        if os.path.exists(p):
            os.remove(p)
    return out


def ts(s):
    if ':' in s:
        m, sec = s.split(':')
        return int(m) * 60 + float(sec)
    return float(s)


def fmt(t):
    return f'{int(t // 60)}:{t % 60:04.1f}'


def script_sections(code):
    secs, cur = {}, None
    for line in open(os.path.join(ROOT, 'carriers', code, 'script.md'), encoding='utf8'):
        m = re.match(r'^##\s+([\w-]+)', line)
        if m:
            cur = m.group(1); secs[cur] = []; continue
        if cur and line.strip() and not line.strip().startswith('<!--'):
            secs[cur].append(line.strip())
    return {k: ' '.join(v) for k, v in secs.items()}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('code')
    ap.add_argument('--at', nargs='+', help='timestamps m:ss')
    ap.add_argument('--highlights', action='store_true')
    ap.add_argument('--scenes', nargs='+', help='limit --highlights to these scene ids')
    ap.add_argument('--render', help='render file (default: newest carriers/<code>/renders/draft_v*.mp4)')
    a = ap.parse_args()

    cdir = os.path.join(ROOT, 'carriers', a.code)
    render = a.render and (a.render if os.path.isabs(a.render) else os.path.join(cdir, a.render))
    if not render:
        drafts = sorted([f for f in os.listdir(os.path.join(cdir, 'renders')) if re.match(r'draft_v\d+\.mp4$', f)],
                        key=lambda f: int(re.findall(r'\d+', f)[0]))
        if not drafts:
            sys.exit('no draft render found')
        render = os.path.join(cdir, 'renders', drafts[-1])
    props = json.load(open(os.path.join(ROOT, 'engine', 'src', 'generated', f'{a.code}.json')))
    fps = props.get('fps', 30)
    scenes = props['scenes']
    words = script_sections(a.code)
    outdir = os.path.join(cdir, 'review', 'frames'); os.makedirs(outdir, exist_ok=True)
    tag = os.path.splitext(os.path.basename(render))[0]
    print(f'render: {os.path.relpath(render, ROOT)}')

    if a.at:
        for s in a.at:
            t = ts(s)
            f = int(t * fps)
            sc = next((x for x in scenes if x['from'] <= f < x['from'] + x['duration']), None)
            if sc:
                blk = sc.get('block') or {}
                rel = f - sc['from']
                hl = [h for h in blk.get('highlights', []) if h['from'] <= rel < h['to']]
                zm = [z for z in blk.get('zooms', []) if z['from'] <= rel < z['to']]
                src = (blk.get('media') or {}).get('src', sc.get('type'))
                print(f'\n{s}  scene "{sc["id"]}" ({fmt(sc["from"] / fps)}–{fmt((sc["from"] + sc["duration"]) / fps)}), '
                      f'source {os.path.basename(str(src))}')
                if sc['id'] in words:
                    print(f'   words: {words[sc["id"]]}')
                print(f'   showing: zoom {zm[0]["rect"] if zm else "none"}; highlight {[h["rect"] for h in hl] or "none"}')
            else:
                print(f'\n{s}  (no scene at this time in the current props)')
            items = []
            for k, dt in enumerate((-2, -1, 0, 1, 2)):
                p = os.path.join(outdir, f'_at{k}.png')
                frame(render, t + dt, p)
                items.append((p, f'{fmt(t + dt)}' + ('  <- note' if dt == 0 else '')))
            out = sheet(items, os.path.join(outdir, f'{tag}_at_{s.replace(":", "m")}.jpg'))
            print(f'   frames: {os.path.relpath(out, ROOT)}')

    if a.highlights:
        items = []
        for sc in scenes:
            if a.scenes and sc['id'] not in a.scenes:
                continue
            for i, h in enumerate((sc.get('block') or {}).get('highlights', [])):
                for which, rel in (('start', h['from'] + 4), ('mid', (h['from'] + h['to']) // 2)):
                    t = (sc['from'] + rel) / fps
                    p = os.path.join(outdir, f'_h{len(items)}.png')
                    frame(render, t, p)
                    items.append((p, f'{sc["id"]} #{i + 1} {which} {fmt(t)}'))
        if not items:
            sys.exit('no highlights in the selected scenes')
        for n in range(0, len(items), 12):
            out = sheet(items[n:n + 12], os.path.join(outdir, f'{tag}_highlights_{n // 12 + 1}.jpg'))
            print(f'highlights sheet: {os.path.relpath(out, ROOT)}')
        print('Check each frame: box on the element the voice names; screen not already changed by a click; '
              'named block fully inside the frame; no error/validation text; nothing personal.')


if __name__ == '__main__':
    main()
