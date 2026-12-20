"""Собирает автономную версию «Сметы» в один HTML-файл.

Использование (из папки avtosmeta):
    python build_standalone.py

На выходе:
    index.html  — автономное приложение (можно открывать откуда угодно);
    Смета.html  — та же сборка с понятным именем.

Исходники: index.source.html, styles.css, app.js, data.js, fonts/.
"""

from __future__ import annotations

import base64
import mimetypes
import re
from pathlib import Path


ROOT = Path(__file__).resolve().parent


def data_uri(path: Path) -> str:
    mime = mimetypes.guess_type(path.name)[0] or "application/octet-stream"
    payload = base64.b64encode(path.read_bytes()).decode("ascii")
    return f"data:{mime};base64,{payload}"


def main() -> None:
    html = (ROOT / "index.source.html").read_text(encoding="utf-8")
    css = (ROOT / "styles.css").read_text(encoding="utf-8")
    data_js = (ROOT / "data.js").read_text(encoding="utf-8")
    app_js = (ROOT / "app.js").read_text(encoding="utf-8")

    # Шрифты и любые другие url('fonts/...') превращаем в data:URI,
    # чтобы файл работал без соседних папок.
    def replace_font_url(match: re.Match[str]) -> str:
        rel = match.group(1)
        font_path = ROOT / rel
        if not font_path.is_file():
            raise FileNotFoundError(f"Не найден файл шрифта: {font_path}")
        return f"url('{data_uri(font_path)}')"

    css = re.sub(r"url\('(fonts/[^']+)'\)", replace_font_url, css)
    if "url('fonts/" in css:
        raise RuntimeError("Остались невстроенные ссылки на шрифты")

    # Безопасно закрываем потенциальные </script> внутри встраиваемого JS.
    data_js = data_js.replace("</script", "<\\/script")
    app_js = app_js.replace("</script", "<\\/script")

    html = html.replace(
        '  <link rel="stylesheet" href="styles.css">',
        "  <style>\n" + css + "\n  </style>",
        1,
    )
    html = html.replace(
        '  <script src="data.js"></script>\n  <script src="app.js"></script>',
        "  <script>\n" + data_js + "\n  </script>\n  <script>\n" + app_js + "\n  </script>",
        1,
    )

    if 'href="styles.css"' in html or 'src="data.js"' in html or 'src="app.js"' in html:
        raise RuntimeError("В шаблоне остались внешние ссылки — проверьте замену")

    html = html.replace(
        "  <meta name=\"theme-color\" content=\"#173c32\">",
        "  <meta name=\"theme-color\" content=\"#173c32\">\n"
        "  <!-- Автономная сборка: стили, скрипты и шрифты встроены. Исходники — в build_standalone.py / index.source.html. -->",
        1,
    )

    (ROOT / "index.html").write_text(html, encoding="utf-8")
    (ROOT / "Смета.html").write_text(html, encoding="utf-8")
    print(f"Готово: index.html и Смета.html ({len(html.encode('utf-8')):,} байт)".replace(",", " "))


if __name__ == "__main__":
    main()
