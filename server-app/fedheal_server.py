"""FedHeal Server: starts the services on localhost and exposes them through ONE port.
  python fedheal_server.py                 run the server
  python fedheal_server.py admin EMAIL     create the first super admin
"""
import http.client, os, secrets, ssl, subprocess, sys, time
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent
ENV_FILE = HERE / "server.env"
SERVICES = {"auth": 8001, "validation": 8002, "admin": 8005, "synthesis": 8006}
PUBLIC = ("auth", "admin", "synthesis")  # validation stays internal
KEYS = ["FEDMED_JWT_SECRET"] + [f"FEDHEAL_SVC_SIGNING_KEY_{p}" for p in ("M3_M1", "M1_M2", "M2_M7", "M3_M7", "M8_M7")]


def load_env():
    if not ENV_FILE.exists():
        lines = [
            "FEDHEAL_ENV=staging",
            "FEDHEAL_FIREBASE_PROJECT_ID=CHANGE_ME",
            "GOOGLE_APPLICATION_CREDENTIALS=CHANGE_ME",
            "FEDHEAL_DASHBOARD_ORIGIN=https://desktop.fedheal.invalid",
            "FEDHEAL_PORT=8000",
            "# HTTPS certificate, needed for other computers to connect",
            "FEDHEAL_TLS_CERT=",
            "FEDHEAL_TLS_KEY=",
        ] + [f"{k}={secrets.token_urlsafe(48)}" for k in KEYS]
        ENV_FILE.write_text("\n".join(lines) + "\n")
        sys.exit(f"Created {ENV_FILE}. Replace both CHANGE_ME values, then run again.")
    for line in ENV_FILE.read_text(encoding="utf-8-sig").splitlines():
        if line.strip() and not line.startswith("#"):
            key, _, value = line.partition("=")
            if value.strip() == "CHANGE_ME":
                sys.exit(f"Set {key} in {ENV_FILE}")
            if value.strip():
                os.environ[key.strip()] = value.strip()


class Gateway(BaseHTTPRequestHandler):
    def forward(self):
        parts = self.path.split("/", 3)  # /api/<service>/<rest>
        if len(parts) < 4 or parts[1] != "api" or parts[2] not in PUBLIC:
            return self.send_error(404)
        try:
            length = int(self.headers.get("Content-Length") or 0)
            if not 0 <= length <= 25_000_000:
                return self.send_error(413)
            headers = {k: v for k, v in self.headers.items()
                       if k.lower() not in ("host", "connection", "origin", "x-forwarded-for")}
            headers["X-Forwarded-For"] = self.client_address[0]
            conn = http.client.HTTPConnection("127.0.0.1", SERVICES[parts[2]], timeout=120)
            conn.request(self.command, "/" + parts[3], self.rfile.read(length), headers)
            reply = conn.getresponse()
            body = reply.read()
        except (OSError, ValueError):
            return self.send_error(502)
        self.send_response(reply.status)
        for k, v in reply.getheaders():
            if k.lower() not in ("transfer-encoding", "connection", "content-length", "server", "date"):
                self.send_header(k, v)
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    do_GET = do_POST = do_PUT = do_PATCH = do_DELETE = forward


def main():
    load_env()
    if sys.argv[1:2] == ["admin"]:
        script = ROOT / "server" / "auth" / "create_super_admin.py"
        sys.exit(subprocess.call([sys.executable, str(script), "--email", sys.argv[2]]))
    cert, key = os.environ.get("FEDHEAL_TLS_CERT"), os.environ.get("FEDHEAL_TLS_KEY")
    # Without HTTPS, passwords would cross the network in plain text, so stay on this computer.
    host = "0.0.0.0" if cert and key else "127.0.0.1"
    gateway = ThreadingHTTPServer((host, int(os.environ.get("FEDHEAL_PORT", 8000))), Gateway)
    if cert and key:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(cert, key)
        gateway.socket = ctx.wrap_socket(gateway.socket, server_side=True)
    procs = [subprocess.Popen([sys.executable, "-m", "uvicorn", "main:app", "--app-dir",
                               str(ROOT / "server" / name), "--host", "127.0.0.1", "--port", str(port)])
             for name, port in SERVICES.items()]
    try:
        time.sleep(5)
        dead = [n for n, p in zip(SERVICES, procs) if p.poll() is not None]
        if dead:
            sys.exit(f"These services failed to start: {', '.join(dead)}. See the errors above.")
        print(f"FedHeal Server ready on {'https' if cert and key else 'http'}://{host}:{gateway.server_port}")
        gateway.serve_forever()
    except KeyboardInterrupt:
        pass
    finally:
        for p in procs:
            p.terminate()


if __name__ == "__main__":
    main()
