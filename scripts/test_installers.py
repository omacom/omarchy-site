"""The retired online installers point at the ISO and fail, without downloading anything."""
from pathlib import Path
import subprocess
import unittest

ROOT = Path(__file__).resolve().parent.parent
INSTALLERS = ('install', 'install-dev', 'install-rc')
ISO_PAGE = 'https://omarchy.org/#install'


class InstallerTest(unittest.TestCase):
    def test_it_points_at_the_iso_and_fails_but_leaves_the_shell_open(self):
        for name in INSTALLERS:
            with self.subTest(installer=name):
                # As run by `eval "$(curl -fsSL https://omarchy.org/install)"`.
                result = subprocess.run(['bash', '-c', 'eval "$(cat "$1")"; echo "status $?"', 'bash', str(ROOT / name)],
                                        capture_output=True, text=True)
                self.assertEqual(result.stdout, 'status 1\n')
                self.assertIn(ISO_PAGE, result.stderr)


if __name__ == '__main__':
    unittest.main()
