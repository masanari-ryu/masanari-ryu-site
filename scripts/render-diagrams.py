# diagrams/*.mmd から dist/diagram-<名前>-{wide,tall}.svg を、diagrams/en/*.mmd から dist/diagram-en-<名前>-{wide,tall}.svg を生成する。図を直したときだけ実行する。
# 準備: npm i --no-save mermaid@11 && pip install playwright && playwright install chromium
# 実行: python3 scripts/render-diagrams.py [mermaid.min.js のパス]
import hashlib, pathlib, re, sys
from playwright.sync_api import sync_playwright

root = pathlib.Path(__file__).resolve().parent.parent
library = sys.argv[1] if len(sys.argv) > 1 else str(root / 'node_modules/mermaid/dist/mermaid.min.js')
# 値は（全体の向き, 枠の中の向き）。枠を持つ図は、横長では枠を上下に重ねて中を横に流す。
ROWS = ('TB', 'LR')
LAYOUTS = {
    'wide': {'default': ('LR', 'LR'), **dict.fromkeys(('rag', 'bpr', 'consulting', 'poc', 'internal-enablement', 'manual-redesign', 'training', 'claude-code-training'), ROWS)},
    'tall': {'default': ('TB', 'TB')},
}
CONFIG = {
    'startOnLoad': False, 'theme': 'base', 'htmlLabels': False,
    'flowchart': {'htmlLabels': False, 'curve': 'basis', 'nodeSpacing': 22, 'rankSpacing': 32, 'padding': 12, 'diagramPadding': 16, 'subGraphTitleMargin': {'top': 4, 'bottom': 10}, 'wrappingWidth': 400},
    'themeVariables': {
        'fontFamily': '"Hiragino Sans","Noto Sans JP","Noto Sans CJK JP",sans-serif', 'fontSize': '15px',
        'primaryColor': '#ffffff', 'primaryTextColor': '#0a2443', 'primaryBorderColor': '#0a2443',
        'lineColor': '#4f7686', 'clusterBkg': '#eef4f6', 'clusterBorder': '#d3e0e6', 'titleColor': '#0a2443',
        'edgeLabelBackground': '#ffffff',
    },
    'themeCSS': '.edgeLabel rect,.edgeLabel .background{opacity:1!important;fill:#fff!important} .node rect{stroke-width:1px;rx:3px;ry:3px} .flowchart-link{stroke-width:1.2px} .cluster-label text{font-weight:700} .node.key rect{fill:#1d6172!important;stroke:#1d6172!important} .node.key text,.node.key tspan{fill:#fff!important}',
}

with sync_playwright() as p:
    browser = p.chromium.launch()
    page = browser.new_page()
    page.set_content('<html lang="ja"><body></body></html>')
    page.add_script_tag(path=library)
    for source in sorted((root / 'diagrams').glob('**/*.mmd')):
        prefix = 'en-' if source.parent.name == 'en' else ''
        code = source.read_text(encoding='utf-8')
        digest = hashlib.sha256(code.encode()).hexdigest()[:12]
        for variant, layouts in LAYOUTS.items():
            # 縦長はスマートフォンで文字が小さくならないよう、余白を詰める。
            tight = {'padding': 8, 'nodeSpacing': 12, 'diagramPadding': 4} if variant == 'tall' else {}
            dense = {'nodeSpacing': 8 if tight else 14, 'rankSpacing': 22 if tight else 18, 'padding': 8} if source.stem == 'bpr' else {}
            # 英語は、閲覧環境で文字幅が変わって枠からはみ出さないよう Arial にする（Linuxでは同じ幅の Liberation Sans で描かれる）。
            theme = {**CONFIG['themeVariables'], 'fontFamily': 'Arial,"Liberation Sans",Helvetica,sans-serif'} if prefix else CONFIG['themeVariables']
            page.evaluate('config => mermaid.initialize(config)', {**CONFIG, 'themeVariables': theme, 'flowchart': {**CONFIG['flowchart'], **tight, **dense}})
            direction, inner = layouts.get(source.stem, layouts['default'])
            # 「%%wide:」「%%tall:」で始まる行は、その向きのときだけ使う。
            other = 'tall' if variant == 'wide' else 'wide'
            text = re.sub(rf'^%%{other}:.*\n', '', code, flags=re.M).replace(f'%%{variant}:', '')
            text = re.sub(r'^flowchart \w+', f'flowchart {direction}', text).replace('__SUB__', inner)
            text += '\n  classDef key fill:#1d6172,stroke:#1d6172,color:#fff'
            svg = page.evaluate('''async text => {
              const { svg } = await mermaid.render('d', text);
              const box = document.createElement('div'); box.innerHTML = svg;
              const el = box.querySelector('svg');
              const [, , w, h] = el.getAttribute('viewBox').split(/\\s+/).map(Number);
              el.setAttribute('width', Math.ceil(w)); el.setAttribute('height', Math.ceil(h)); el.removeAttribute('style');
              return new XMLSerializer().serializeToString(el);
            }''', text)
            (root / f'dist/diagram-{prefix}{source.stem}-{variant}.svg').write_text(f'<!-- source:{digest} -->\n{svg}\n', encoding='utf-8')
            print(prefix + source.stem, variant, re.search(r'viewBox="([^"]+)"', svg).group(1))
    browser.close()
