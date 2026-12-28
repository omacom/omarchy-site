"""The retired online installers point at the ISO and fail, without downloading anything."""
from pathlib import Path
import shutil
import subprocess
import tempfile
import unittest

ROOT = Path(__file__).resolve().parent.parent
INSTALLERS = ('install', 'install-dev', 'install-rc')
ISO_PAGE = 'https://omarchy.org/#install'


class InstallerTest(unittest.TestCase):
    def test_it_points_at_the_iso_and_fails_but_leaves_the_shell_open(self):
        bash = shutil.which('bash')
        with tempfile.TemporaryDirectory() as directory:
            # Keep both invocations offline, even if a download comes back.
            calls = Path(directory) / 'calls'
            for tool in ('curl', 'wget'):
                stub = Path(directory) / tool
                stub.write_text('#!/bin/sh\necho called >> "$CALLS"\n')
                stub.chmod(0o755)
            env = {'PATH': directory, 'CALLS': str(calls)}
            for name in INSTALLERS:
                with self.subTest(installer=name):
                    script = (ROOT / name).read_text()
                    piped = subprocess.run([bash], input=script, env=env, capture_output=True, text=True)
                    self.assertNotEqual(piped.returncode, 0)
                    self.assertIn(ISO_PAGE, piped.stderr)
                    evaluated = subprocess.run([bash, '-c', 'eval "$1"; echo "status $?"', 'bash', script],
                                               env=env, capture_output=True, text=True)
                    self.assertEqual(evaluated.stdout, 'status 1\n')
                    self.assertIn(ISO_PAGE, evaluated.stderr)
                    self.assertFalse(calls.exists(), 'the installer tried to download something')


if __name__ == '__main__':
    unittest.main()
