"""Собирает «Открыть-на-телефоне.cmd» — один самодостаточный файл для Windows.

Внутри .cmd лежат:
  • мини-сервер на Python (запускается через уже установленный python);
  • автономное приложение index.html в base64.

Поэтому .cmd можно открыть откуда угодно — даже из временной папки или
просмотрщика архива: рядом с ним не нужны index.html и phone_server.py.
"""

from __future__ import annotations

import base64
import textwrap
from pathlib import Path


ROOT = Path(__file__).resolve().parent


SERVER_CODE = r'''
import base64
import socket
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer


APP_BYTES = base64.b64decode(SMETA_APP_B64)
DEFAULT_PORT = 8088


def local_ips():
    """Возвращает вероятные адреса компьютера в локальной сети."""
    found = []
    try:
        probe = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
        try:
            probe.settimeout(0.3)
            probe.connect(("8.8.8.8", 80))
            found.append(probe.getsockname()[0])
        finally:
            probe.close()
    except OSError:
        pass
    try:
        for info in socket.getaddrinfo(socket.gethostname(), None, socket.AF_INET):
            found.append(info[4][0])
    except OSError:
        pass
    clean = []
    for ip in found:
        if ip.startswith("127.") or ip.startswith("169.254."):
            continue
        if ip not in clean:
            clean.append(ip)
    return clean


class AppHandler(BaseHTTPRequestHandler):
    server_version = "SmetaLocal/1.0"

    def do_GET(self):
        path = self.path.split("?", 1)[0].split("#", 1)[0]
        if path not in ("/", "/index.html", "/Смета.html", "/smeta.html"):
            self.send_error(404, "Not found")
            return
        self.send_response(200)
        self.send_header("Content-Type", "text/html; charset=utf-8")
        self.send_header("Content-Length", str(len(APP_BYTES)))
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.end_headers()
        self.wfile.write(APP_BYTES)

    def log_message(self, fmt, *args):
        return


def main():
    try:
        sys.stdout.reconfigure(encoding="utf-8")
    except (AttributeError, ValueError):
        pass
    server = None
    last_error = None
    for port in range(DEFAULT_PORT, DEFAULT_PORT + 20):
        try:
            server = ThreadingHTTPServer(("0.0.0.0", port), AppHandler)
            break
        except OSError as exc:
            last_error = exc
    if server is None:
        print("Не удалось занять порт. Закройте другие копии сервера и попробуйте снова.")
        if last_error:
            print("Техническая причина: " + str(last_error))
        return 1
    port = server.server_address[1]
    ips = local_ips()
    line = "=" * 64
    print(line)
    print("  Смета — доступ с телефона")
    print(line)
    print("  Сервер работает. Не закрывайте это окно, пока пользуетесь")
    print("  приложением на телефоне.")
    print()
    print("  Телефон и компьютер должны быть в одной Wi-Fi-сети.")
    print("  Откройте на телефоне в браузере:")
    print()
    if ips:
        for ip in ips:
            print("      http://" + ip + ":" + str(port) + "/")
    else:
        print("      Не удалось автоматически определить адрес компьютера.")
        print("      Узнайте IPv4-адрес в настройках Wi-Fi и добавьте :" + str(port))
    print()
    print("  Если страница не открывается:")
    print("  • разрешите Python доступ к частным сетям, когда спросит брандмауэр;")
    print("  • проверьте, что Wi-Fi не «гостевой» и устройства видят друг друга.")
    print()
    print("  Остановить сервер: закройте это окно или нажмите Ctrl+C.")
    print(line, flush=True)
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nСервер остановлен.")
    finally:
        server.server_close()
    return 0


raise SystemExit(main())
'''


def wrap_b64(text: str) -> str:
    return "\n".join(textwrap.wrap(text, 1000))


def main() -> None:
    index_path = ROOT / "index.html"
    if not index_path.is_file():
        raise FileNotFoundError("Сначала соберите index.html: python build_standalone.py")
    app_b64 = base64.b64encode(index_path.read_bytes()).decode("ascii")
    server_b64 = base64.b64encode(SERVER_CODE.encode("utf-8")).decode("ascii")

    bootstrap = (
        "import sys,base64;"
        "t=open(sys.argv[1],'r',encoding='utf-8',errors='ignore').read();"
        "b=t.split('\\n@SMETA_BOOTSTRAP@\\n',1)[1].split('\\n@SMETA_APP@\\n',1)[0];"
        "a=t.split('\\n@SMETA_APP@\\n',1)[1];"
        "exec(compile(base64.b64decode(''.join(b.split())),'smeta_phone.py','exec'),"
        "{'__name__':'__main__','SMETA_APP_B64':''.join(a.split())})"
    )

    batch = "\n".join(
        [
            "@echo off",
            "chcp 65001 >nul",
            "title Смета — доступ с телефона",
            "where python >nul 2>nul",
            "if errorlevel 1 (",
            "    echo Не найден Python 3. Установите его с python.org и запустите файл снова.",
            "    echo.",
            "    pause",
            "    exit /b 1",
            ")",
            'set "SMETA_BOOT=' + bootstrap + '"',
            'python -c "%SMETA_BOOT%" "%~f0"',
            "echo.",
            "pause",
            "exit /b 0",
            "@SMETA_BOOTSTRAP@",
            wrap_b64(server_b64),
            "@SMETA_APP@",
            wrap_b64(app_b64),
            "",
        ]
    )
    # Windows cmd надёжнее читает CRLF.
    target = ROOT / "Открыть-на-телефоне.cmd"
    target.write_bytes(batch.replace("\n", "\r\n").encode("utf-8"))
    print("Готово: Открыть-на-телефоне.cmd")


if __name__ == "__main__":
    main()
