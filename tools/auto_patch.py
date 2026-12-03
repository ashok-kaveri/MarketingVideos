#!/usr/bin/env python3
"""Write `patches:` lines for text that must be painted over in a CLIP whose background changes over time
(a page dims while it saves, rows turn grey on hover, fields turn grey once disabled).

It samples the clip (system ffmpeg) at --fps inside the rect, splits time into phases where the background
colour is constant, and prints one patch per phase with that phase's background and text colour (the darkest
pixel in the rect, i.e. the text, at the phase's middle). Paste the lines into shots.yaml (SHOT_SPEC "Patches").

  python3 tools/auto_patch.py carriers/usps-ship/capture/22_bulk_labels.mp4 \
      --rect 2025,780,420,60 --text "USPS Ship - Media Mail" --from 0.5 --to 6 --size 26 --pad-x 9

Several rects with the same text: repeat --rect. --bg-at dx,dy is the point (inside the rect, off the text)
whose colour is the background (default 3,3). Phases shorter than --min seconds are merged into the previous one.
"""
import argparse, subprocess, sys

def frames(clip, t0, t1, fps, crop):
    w, h = crop[2], crop[3]
    cmd = ['ffmpeg', '-v', 'error', '-ss', str(t0), '-t', str(max(0.01, t1 - t0)), '-i', clip,
           '-vf', f'fps={fps},crop={w}:{h}:{crop[0]}:{crop[1]},format=rgb24', '-f', 'rawvideo', '-']
    raw = subprocess.run(cmd, capture_output=True, check=True).stdout
    n = w * h * 3
    return [raw[i:i + n] for i in range(0, len(raw) - n + 1, n)]

def hexc(rgb): return '#%02x%02x%02x' % tuple(rgb)

def darkest(buf):
    best, out = 999, (0, 0, 0)
    for i in range(0, len(buf), 3):
        r, g, b = buf[i], buf[i + 1], buf[i + 2]
        l = r * 0.3 + g * 0.59 + b * 0.11
        if l < best: best, out = l, (r, g, b)
    return out

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('clip')
    ap.add_argument('--rect', action='append', required=True, help='x,y,w,h in source pixels')
    ap.add_argument('--text', default=None)
    ap.add_argument('--from', dest='t0', type=float, default=0)
    ap.add_argument('--to', dest='t1', type=float, required=True)
    ap.add_argument('--fps', type=float, default=10)
    ap.add_argument('--min', type=float, default=0.25)
    ap.add_argument('--bg-at', default='3,3')
    ap.add_argument('--size', type=int, default=26)
    ap.add_argument('--weight', type=int, default=400)
    ap.add_argument('--align', default='left')
    ap.add_argument('--pad-x', type=int, default=0)
    ap.add_argument('--note', default='')
    a = ap.parse_args()
    dx, dy = map(int, a.bg_at.split(','))
    for rs in a.rect:
        x, y, w, h = map(int, rs.split(','))
        bgs = [tuple(f[0:3]) for f in frames(a.clip, a.t0, a.t1, a.fps, (x + dx, y + dy, 1, 1))]
        if not bgs: sys.exit(f'no frames for {rs} in {a.t0}-{a.t1}')
        phases = []   # [start_idx, end_idx, bg]
        for i, c in enumerate(bgs):
            if phases and max(abs(p - q) for p, q in zip(c, phases[-1][2])) <= 4: phases[-1][1] = i
            else: phases.append([i, i, c])
        merged = []
        for p in phases:
            if merged and (p[1] - p[0] + 1) / a.fps < a.min: merged[-1][1] = p[1]
            else: merged.append(p)
        for k, (i0, i1, bg) in enumerate(merged):
            f = a.t0 + i0 / a.fps
            t = a.t1 if k == len(merged) - 1 else a.t0 + merged[k + 1][0] / a.fps
            mid = (f + t) / 2
            col = darkest(frames(a.clip, mid, mid + 0.05, 20, (x, y, w, h))[0]) if a.text else None
            parts = [f'target: [{x}, {y}, {w}, {h}]']
            if a.text: parts.append(f'text: "{a.text}"')
            parts.append(f'bg: "{hexc(bg)}"')
            if a.text:
                parts += [f'color: "{hexc(col)}"', f'size: {a.size}', f'weight: {a.weight}', f'pad_x: {a.pad_x}', f'align: {a.align}']
            parts += [f'from: {f:.2f}', f'to: {t:.2f}']
            print('      - { ' + ', '.join(parts) + ' }' + (f'   # {a.note}' if a.note and k == 0 else ''))

if __name__ == '__main__':
    main()
