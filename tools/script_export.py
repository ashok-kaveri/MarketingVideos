#!/usr/bin/env python3
"""Export carriers/<code>/script.md in marketing's script format: review/<Carrier>_script_vN.txt + .pdf.

    python3 tools/script_export.py <code> <N> [--note "Draft v3 (Amazon review round 2)"]

Format (memory/feedback: marketing reads flowing paragraphs, like reference/ups/script.txt):
"<CARRIER> SHIPPING SETUP ON SHOPIFY:" title, blank line, one paragraph per line, curly apostrophes, no scene ids.
A new paragraph starts at the sections in PARAGRAPH_STARTS (a topic); every other section joins the paragraph
before it. Add `<!-- para -->` under a section heading in script.md to force a break there.
Runs `tools/script_common.py <code> --check` first: a script with stale common blocks is not exported.
The PDF is printed with the installed Google Chrome (headless).
"""
import argparse, html, os, re, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CHROME = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
PARAGRAPH_STARTS = {
    'intro', 'install', 'carriers-tab', 'packaging-menu', 'product-weight', 'customs-info', 'rules-two-sets',
    'rates-menu', 'shipping-profile', 'checkout', 'single-label', 'edit-card', 'label-fulfil', 'bulk-card',
    'returns', 'international', 'fulfil', 'recap', 'support-card',
}
WPM = 158  # Kokoro af_heart at the engine's speed


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('code'); ap.add_argument('version', type=int); ap.add_argument('--note', default='')
    a = ap.parse_args()
    chk = subprocess.run([sys.executable, os.path.join(ROOT, 'tools', 'script_common.py'), a.code, '--check'])
    if chk.returncode:
        sys.exit('common blocks out of date: run python3 tools/script_common.py ' + a.code)
    cdir = os.path.join(ROOT, 'carriers', a.code)
    name = next(re.match(r'^name:\s*(.+?)\s*$', l).group(1).strip('"\'')
                for l in open(os.path.join(cdir, 'carrier.yaml'), encoding='utf8') if re.match(r'^name:', l))
    secs, cur = [], None
    for line in open(os.path.join(cdir, 'script.md'), encoding='utf8'):
        m = re.match(r'^##\s+([\w-]+)', line)
        if m:
            cur = [m.group(1), [], m.group(1) in PARAGRAPH_STARTS]; secs.append(cur); continue
        if cur is None or not line.strip():
            continue
        if line.strip() == '<!-- para -->':
            cur[2] = True; continue
        if line.strip().startswith('<!--'):
            continue
        cur[1].append(line.strip())
    paras = []
    for _, text, new in secs:
        t = ' '.join(text)
        if not t:
            continue
        if new or not paras:
            paras.append(t)
        else:
            paras[-1] += ' ' + t
    paras = [p.replace("'", '’') for p in paras]
    mins = sum(len(p.split()) for p in paras) / WPM
    stem = f'{name.replace(" ", "_")}_script_v{a.version}'
    out = os.path.join(cdir, 'review'); os.makedirs(out, exist_ok=True)
    txt = os.path.join(out, stem + '.txt')
    brand = re.sub(r'\s+(Ship|Shipping)$', '', name)   # "Amazon Shipping" / "USPS Ship" -> not "... SHIPPING SHIPPING"
    open(txt, 'w', encoding='utf8').write(f'{brand.upper()} SHIPPING SETUP ON SHOPIFY:\n\n' + '\n'.join(paras) + '\n')
    sub = ' · '.join(x for x in ['PH MultiCarrier Shipping Label', f'Draft v{a.version}', a.note,
                                 f'about {int(mins)}:{int(mins % 1 * 60):02d} of narration'] if x)
    page = os.path.join(out, f'{a.code}_script_v{a.version}_prose.html')
    open(page, 'w', encoding='utf8').write(
        '<!doctype html><html><head><meta charset="utf-8"><title>' + html.escape(stem) + '</title><style>'
        'body{font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;color:#14213d;font-size:12pt;line-height:1.6}'
        'h1{font-size:18pt;margin:0 0 1mm}.sub{color:#5a6b85;font-size:10pt;margin-bottom:7mm}p{margin:0 0 4.5mm}'
        f'</style></head><body><h1>{html.escape(name)} — marketing video script</h1><div class="sub">{html.escape(sub)}</div>'
        + ''.join(f'<p>{html.escape(p)}</p>' for p in paras) + '</body></html>')
    pdf = os.path.join(out, stem + '.pdf')
    subprocess.run([CHROME, '--headless=new', '--disable-gpu', '--no-pdf-header-footer', f'--print-to-pdf={pdf}',
                    'file://' + page], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    print(f'{os.path.relpath(txt, ROOT)}\n{os.path.relpath(pdf, ROOT) if os.path.exists(pdf) else "PDF FAILED (Chrome)"}'
          f'\n{len(paras)} paragraphs, about {int(mins)}:{int(mins % 1 * 60):02d}')


if __name__ == '__main__':
    main()
