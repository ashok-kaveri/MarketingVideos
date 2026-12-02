#!/usr/bin/env python3
"""Fill the common script blocks into a carrier's script.md.

carriers/_common/script_blocks.md holds the standard wording for topics that are the same in every video
(product weight in Shopify, HS code + country of origin, the two rule sets, shipping profiles, ...).
A carrier's script.md pulls one in with a marker line under its section heading:

    ## product-weight
    <!-- common: product-weight -->

This tool writes the block's text under each marker ({Carrier} -> carrier.yaml name), replacing whatever was
there, so the words stay identical across carriers. Run it after editing the library or adding a marker.

Usage: python3 tools/script_common.py <code>            # rewrite carriers/<code>/script.md
       python3 tools/script_common.py <code> --check    # exit 1 if any marked section is out of date
       python3 tools/script_common.py --list            # list the blocks
"""
import os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
LIB = os.path.join(ROOT, 'carriers', '_common', 'script_blocks.md')
MARK = re.compile(r'^\s*<!--\s*common:\s*([\w-]+)\s*-->\s*$')
HEAD = re.compile(r'^##\s+([\w-]+)')


def load_blocks():
    blocks, cur, fence = {}, None, False
    for line in open(LIB, encoding='utf8'):
        if line.startswith('```'):
            fence = not fence
            continue
        if fence:
            continue
        m = HEAD.match(line)
        if m:
            cur = m.group(1)
            blocks[cur] = []
            continue
        if cur is None or line.strip().startswith('<!--') or not line.strip():
            continue
        blocks[cur].append(line.strip())
    return {k: ' '.join(v) for k, v in blocks.items()}


def carrier_name(code):
    path = os.path.join(ROOT, 'carriers', code, 'carrier.yaml')
    for line in open(path, encoding='utf8'):
        m = re.match(r'^name:\s*(.+?)\s*$', line)
        if m:
            return m.group(1).strip('"\'')
    sys.exit(f'no "name:" in {path}')


def main():
    if '--list' in sys.argv:
        for k, v in load_blocks().items():
            print(f'{k}: {v}')
        return
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args:
        sys.exit(__doc__)
    code, check = args[0], '--check' in sys.argv
    blocks, name = load_blocks(), carrier_name(code)
    path = os.path.join(ROOT, 'carriers', code, 'script.md')
    lines = open(path, encoding='utf8').read().split('\n')
    out, i, changed, used = [], 0, [], []
    while i < len(lines):
        line = lines[i]
        m = MARK.match(line)
        if not m:
            out.append(line)
            i += 1
            continue
        key = m.group(1)
        if key not in blocks:
            sys.exit(f'{path}: unknown common block "{key}" (see carriers/_common/script_blocks.md)')
        text = blocks[key].replace('{Carrier}', name)
        # the marked section's body = marker + text, up to the next heading
        j = i + 1
        while j < len(lines) and not HEAD.match(lines[j]):
            j += 1
        old = [l for l in lines[i + 1:j] if l.strip()]
        if old != [text]:
            changed.append(key)
        out += [line, text, '']
        used.append(key)
        i = j
    if check:
        if changed:
            print(f'out of date: {", ".join(changed)} — run: python3 tools/script_common.py {code}')
            sys.exit(1)
        print(f'ok  {code}: {len(used)} common block(s) up to date')
        return
    open(path, 'w', encoding='utf8').write('\n'.join(out))
    print(f'{code}: {len(used)} common block(s) written' + (f' (updated: {", ".join(changed)})' if changed else ''))


if __name__ == '__main__':
    main()
