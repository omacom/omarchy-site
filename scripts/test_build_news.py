import shutil
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def has_ruby_3():
    check = 'exit RUBY_VERSION.to_i >= 3'
    return shutil.which('ruby') and subprocess.run(['ruby', '-e', check]).returncode == 0


@unittest.skipUnless(has_ruby_3(), 'bin/build-news needs Ruby 3')
class BuildNewsTest(unittest.TestCase):
    def test_a_renamed_post_leaves_no_page_behind(self):
        with tempfile.TemporaryDirectory() as folder:
            site = Path(folder)
            shutil.copytree(ROOT / 'templates/news', site / 'templates/news')
            (site / 'bin').mkdir()
            shutil.copy(ROOT / 'bin/build-news', site / 'bin')
            # A stand-in for kramdown, which this test has no use for.
            (site / 'kramdown.rb').write_text('module Kramdown; Document = Struct.new(:to_html, :options); end')
            (site / 'kramdown-parser-gfm.rb').touch()

            def build():
                subprocess.run(['ruby', '-I', site, site / 'bin/build-news'], check=True, capture_output=True)
                return sorted(str(p.relative_to(site)) for p in site.glob('news/**/*.html'))

            posts = site / 'content/news/2026/10'
            posts.mkdir(parents=True)
            (posts / 'old.md').write_text('# A post\n\nText.\n')
            (site / 'news').mkdir()
            (site / 'news/index.html').touch()
            self.assertEqual(build(), ['news/2026/10/old/index.html', 'news/index.html'])

            (posts / 'old.md').rename(posts / 'new.md')
            template = site / 'templates/news/post.html.erb'
            saved = template.rename(site / 'post.html.erb')
            with self.assertRaises(subprocess.CalledProcessError):
                build()
            self.assertTrue((site / 'news/2026/10/old/index.html').is_file())

            saved.rename(template)
            self.assertEqual(build(), ['news/2026/10/new/index.html', 'news/index.html'])


if __name__ == '__main__':
    unittest.main()
