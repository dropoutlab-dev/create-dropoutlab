"""Interactive CLI test through a real pseudo-terminal (arrow keys, Enter, text prompts)."""
import os, pty, select, shutil, signal, subprocess, sys, tempfile, time, re
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
base = tempfile.mkdtemp(prefix='dol-pty-'); proj = os.path.join(base, 'ptyproj')
pid, fd = pty.fork()
if pid == 0:
    os.execvp('node', ['node', os.path.join(ROOT, 'bin/cli.js'), '--no-git'])
buf = b''
def pump(t):
    global buf
    end = time.time() + t
    while time.time() < end:
        r, _, _ = select.select([fd], [], [], 0.1)
        if r:
            try: d = os.read(fd, 4096)
            except OSError: return False
            if not d: return False
            buf += d
    return True
def send(s, wait=0.5): os.write(fd, s.encode()); pump(wait)
def text(): return re.sub(r'\x1b\[[0-9;?]*[A-Za-z]', '', buf.decode(errors='ignore'))
ok = True
def check(n, c): 
    global ok; ok &= bool(c); print(('PASS ' if c else 'FAIL ') + n)
try:
    pump(1.5)
    check('template prompt shown with spa-html + disabled react-next', 'Which template?' in text() and 'SPA HTML' in text() and 'coming soon' in text())
    send('\x1b[B', 0.3); send('\r', 0.6)          # ↓ must skip the disabled option, Enter selects SPA HTML
    check('arrow-down cannot select the disabled template; Enter picks spa-html', 'SPA HTML' in text() and 'Project name' in text())
    send(proj + '\r', 0.6)                         # project name
    send('My tagline\r', 0.4); send('My description\r', 0.4); send('acme/ptyproj\r', 0.4); send('Ann\r', 0.4)
    check('accent prompt shown', 'Accent colour' in text())
    send('\x1b[B', 0.2); send('\x1b[B', 0.2); send('\r', 0.5)   # Blue? (index 2 = Emerald)
    pump(4)
    t = text()
    check('scaffold completed message', 'ready' in t)
    cfg = open(os.path.join(proj, 'config.js')).read() if os.path.exists(os.path.join(proj, 'config.js')) else ''
    check('answers written to config.js', 'My tagline' in cfg and 'My description' in cfg and 'github.com/acme/ptyproj' in cfg and 'author: "Ann"' in cfg)
    check('arrow selection applied (Emerald #10b981)', 'accent: "#10b981"' in cfg)
finally:
    if not ok: print('--- tail ---'); print(text()[-700:])
    try: os.kill(pid, signal.SIGKILL)
    except Exception: pass
    shutil.rmtree(base, ignore_errors=True)

# Ctrl-C at a prompt → exit code 130, no files written
pid, fd = pty.fork()
if pid == 0: os.execvp('node', ['node', os.path.join(ROOT, 'bin/cli.js'), '--no-git'])
buf = b''; pump(1.2); os.write(fd, b'\r'); pump(0.5); os.write(fd, b'\x03')
t0 = time.time(); code = None
while time.time() - t0 < 5:
    p_, st = os.waitpid(pid, os.WNOHANG)
    if p_: code = os.WEXITSTATUS(st); break
    time.sleep(0.1)
if code is None: os.kill(pid, signal.SIGKILL)
check('Ctrl-C cancels with exit code 130', code == 130)
sys.exit(0 if ok else 1)
