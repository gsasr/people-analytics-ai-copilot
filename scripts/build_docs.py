"""Render the repository's Markdown subset as offline, CSP-compatible Pages HTML."""
import html
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ("architecture", "data", "statistics", "governance", "evaluation")
TOKEN = re.compile(r"\[([^\]]+)\]\(([^)]+)\)|"+chr(96)+r"([^"+chr(96)+r"]+)"+chr(96)+r"|\*\*([^*]+)\*\*")

def inline(text):
    result, start = [], 0
    for match in TOKEN.finditer(text):
        result.append(html.escape(text[start:match.start()]))
        label, link, code, bold = match.groups()
        if link and link.startswith(("https://", "../../", "./")):
            result.append(f'<a href="{html.escape(link, quote=True)}">{html.escape(label)}</a>')
        elif code:
            result.append(f"<code>{html.escape(code)}</code>")
        elif bold:
            result.append(f"<strong>{html.escape(bold)}</strong>")
        else:
            result.append(html.escape(match.group()))
        start = match.end()
    return "".join(result) + html.escape(text[start:])

def blocks(text):
    lines = iter(text.splitlines())
    for line in lines:
        if not line.strip():
            continue
        if line.startswith(chr(96)*3):
            code = []
            for row in lines:
                if row.startswith(chr(96)*3):
                    break
                code.append(row)
            yield "<pre><code>" + html.escape("\n".join(code)) + "</code></pre>"
        elif line.startswith("#"):
            marker, _, title = line.partition(" ")
            yield f"<h{len(marker)}>{inline(title)}</h{len(marker)}>"
        elif line.startswith("|"):
            cells = lambda row: [inline(cell.strip()) for cell in row.strip().strip("|").split("|")]
            header = "".join(f'<th scope="col">{cell}</th>' for cell in cells(line))
            yield f'<div class="table-wrap"><table><thead><tr>{header}</tr></thead><tbody>'
            next(lines, None)
            for row in lines:
                if not row.startswith("|"):
                    break
                yield "<tr>" + "".join(f"<td>{cell}</td>" for cell in cells(row)) + "</tr>"
            yield "</tbody></table></div>"
        else:
            yield "<p>" + inline(line.removeprefix("- ")) + "</p>"

def build():
    for document in DOCS:
        source = (ROOT/"docs"/f"{document}.md").read_text(encoding="utf-8")
        title = html.escape(source.splitlines()[0].removeprefix("# "))
        target = ROOT/"site/docs"/document/"index.html"
        target.parent.mkdir(parents=True, exist_ok=True)
        rendered = "\n".join(blocks(source))
        target.write_text(f"""<!doctype html>
<html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'self'; base-uri 'none'">
<title>{title} · People Analytics AI Copilot</title>
<link rel="stylesheet" href="../../style.css"><link rel="stylesheet" href="../../docs.css"></head>
<body><header class="mast"><div class="wrap mast-inner">People Analytics AI Copilot · Gabriel Santa Rosa</div></header>
<main class="wrap doc"><a class="back" href="../../#transparencia">← Transparência</a>
{rendered}</main></body></html>
""", encoding="utf-8")

if __name__ == "__main__":
    build()
