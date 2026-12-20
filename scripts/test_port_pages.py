import importlib.util
from pathlib import Path
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('port_content', Path(__file__).with_name('port_content.py'))
port = importlib.util.module_from_spec(spec)
spec.loader.exec_module(port)


class PageDiscoveryTest(unittest.TestCase):
    def test_new_html_pages_are_discovered_without_an_allowlist(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            for slug in ['new-page', 'new-page/details', 'manual', 'news', 'themes', 'discord']:
                source = root / slug / 'index.html'
                source.parent.mkdir(parents=True, exist_ok=True)
                source.write_text('<main><p>New content</p></main>' if slug != 'discord' else '<meta http-equiv="refresh"><main>Redirecting</main>')
            self.assertEqual(sorted(slug for slug, _ in port.page_sources(root)), ['new-page', 'new-page/details'])


class NewsBylineTest(unittest.TestCase):
    def test_a_post_carries_the_author_and_link_its_page_names(self):
        self.assertEqual(
            port.news_byline('<span class="news-byline">By <a href="https://example.org/?a=1&amp;b=2" rel="author">Ada &amp; Bo</a></span> on'),
            ('Ada & Bo', 'https://example.org/?a=1&b=2'),
        )

    def test_an_author_without_a_link_has_none(self):
        self.assertEqual(port.news_byline('<span class="news-byline">By Omarchy Core</span> on'), ('Omarchy Core', None))
