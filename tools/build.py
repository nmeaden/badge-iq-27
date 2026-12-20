#!/usr/bin/env python3
"""Builds the app from src/.

  python3 tools/build.py [--sign KEY.pem] [--artifact OUT.html]

Writes index.html (the web app, with install and offline tags). With --sign it also writes
index.html.sig, an ECDSA P-256 / SHA-256 signature that the Android app (1.3+) checks before it
accepts a downloaded update. The signing key must never be committed.
"""
import argparse, base64, os, subprocess, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PWA_HEAD = ('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#0b0c10">\n'
            '<link rel="icon" href="icon-192.png">\n<link rel="apple-touch-icon" href="apple-touch-icon.png">\n'
            '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
            '<meta name="apple-mobile-web-app-title" content="Badge IQ">\n<meta name="apple-mobile-web-app-status-bar-style" content="black">\n')
PWA_SW = ('<script>if("serviceWorker" in navigator&&location.protocol==="https:")addEventListener("load",'
          '()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));</script>\n')


def read(p):
    with open(os.path.join(ROOT, p), encoding='utf-8') as f:
        return f.read()


def plain():
    """The single-file app without install tags (used for previews and the hosted artifact)."""
    return (read('src/head.html') + '<script id="data" type="application/json">' + read('src/data.json').strip()
            + '</script>\n<script id="lang" type="application/json">' + read('src/lang.json').strip()
            + '</script>\n<script>\n' + read('src/i18n.js').rstrip('\n') + '\n' + read('src/engine.js').rstrip('\n') + '\n' + read('src/ui.js').rstrip('\n')
            + '\n\n</script>\n</body>\n</html>\n')


def pwa(html):
    i = html.index('<link rel="preconnect"')
    html = html[:i] + PWA_HEAD + html[i:]
    j = html.rindex('</body>')
    return html[:j] + PWA_SW + html[j:]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--sign', help='PEM private key for update signatures')
    ap.add_argument('--artifact', help='also write the plain single-file version here')
    a = ap.parse_args()
    html = plain()
    if a.artifact:
        with open(a.artifact, 'w', encoding='utf-8') as f:
            f.write(html)
    out = os.path.join(ROOT, 'index.html')
    with open(out, 'w', encoding='utf-8') as f:
        f.write(pwa(html))
    print('wrote index.html', os.path.getsize(out), 'bytes')
    if a.sign:
        sig = subprocess.run(['openssl', 'dgst', '-sha256', '-sign', a.sign, out], check=True, capture_output=True).stdout
        with open(out + '.sig', 'w') as f:
            f.write(base64.b64encode(sig).decode() + '\n')
        print('wrote index.html.sig')
    elif os.path.exists(out + '.sig'):
        print('WARNING: index.html changed but was not signed; Android 1.3+ will ignore this update until it is', file=sys.stderr)


if __name__ == '__main__':
    main()
