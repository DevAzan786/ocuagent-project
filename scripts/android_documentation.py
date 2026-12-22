"""Capture unchanged emulator UI; commands: dump, tap X Y, swipe, back, shot NAME."""
from pathlib import Path
import subprocess
import sys
import xml.etree.ElementTree as ET
import time
sys.stdout.reconfigure(encoding='utf-8')

ADB = r'D:\Android\SDK\platform-tools\adb.exe'
OUT = Path(__file__).resolve().parents[1] / 'docs/screenshots/2026-10-21/android'
OUT.mkdir(parents=True, exist_ok=True)
def adb(*args):
    return subprocess.check_output([ADB, '-s', 'emulator-5554', *args], timeout=45)
action = sys.argv[1]
if action == 'dump':
    remote = f'/sdcard/ocuagent-ui-{time.time_ns()}.xml'
    adb('shell', 'uiautomator', 'dump', remote)
    data = adb('shell', 'cat', remote)
    for e in ET.fromstring(data).iter('node'):
        text = e.get('text') or e.get('content-desc')
        if text or e.get('class') == 'android.widget.EditText':
            print(text, e.get('class'), e.get('bounds'))
elif action == 'shot':
    path = OUT / (sys.argv[2] + '.png')
    data = adb('exec-out', 'screencap', '-p')
    if not data.startswith(b'\x89PNG\r\n\x1a\n'):
        raise RuntimeError('Emulator returned no valid PNG; file not saved')
    path.write_bytes(data)
    print(path)
elif action == 'tap':
    adb('shell', 'input', 'tap', *sys.argv[2:4])
elif action == 'back':
    adb('shell', 'input', 'keyevent', '4')
elif action == 'swipe':
    adb('shell', 'input', 'swipe', '530', '1900', '530', '600', '500')
