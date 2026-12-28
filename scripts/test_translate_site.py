import contextlib
import importlib.util
import io
import json
from pathlib import Path
import subprocess
import tempfile
import threading
import unittest
from unittest.mock import patch

SPEC = importlib.util.spec_from_file_location('translate_site', Path(__file__).with_name('translate-site.py'))
worker = importlib.util.module_from_spec(SPEC)
SPEC.loader.exec_module(worker)


def entry(source, kind='messages', locale='da'):
    return {'locale': locale, 'kind': kind, 'source': source}


class ValidationTests(unittest.TestCase):
    def test_fragments_allow_translation_but_preserve_markup(self):
        source = '<a href="/news" title="News">Read <strong>more</strong></a>'
        value = '<a href="/news" title="Nyheder">Læs <strong>mere</strong></a>'
        self.assertEqual(worker.validate_value(source, value), value)
        for invalid in [value.replace('/news', '/other'), value + '<script>x()</script>',
                        value.replace('title=', 'onclick='), value.replace('strong', 'em')]:
            with self.subTest(value=invalid), self.assertRaises(worker.TranslationError):
                worker.validate_value(source, invalid)

    def test_inline_markup_may_follow_the_language_word_order(self):
        source = 'Built by <a href="/a">Ann</a> with <code>omarchy-menu</code>'
        self.assertEqual(worker.validate_value(source, '<code>omarchy-menu</code>で<a href="/a">Ann</a>が作成'),
                         '<code>omarchy-menu</code>で<a href="/a">Ann</a>が作成')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value(source, '<code>omarchy-menu</code>で<a href="/b">Ann</a>が作成')

    def test_plain_text_cannot_end_on_an_unfinished_tag(self):
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('Hello', 'Hej<img src=x onerror=alert(1) ')

    def test_plain_text_cannot_introduce_html(self):
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('Hello', '<b>Hej</b>')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('Hello', '')

    def test_placeholder_counts_and_commands_are_preserved(self):
        source = 'Run `omarchy-update` for {name}: %s ${version} {{count}} %(other)s %1$d'
        value = 'Kør `omarchy-update` for {name}: %s ${version} {{count}} %(other)s %1$d'
        self.assertEqual(worker.validate_value(source, value), value)
        for bad in [value.replace('{name}', '{navn}'), value + ' %s',
                    value.replace('omarchy-update', 'omarchy-opdater'), value.replace('%1$d', '%2$d')]:
            with self.subTest(value=bad), self.assertRaises(worker.TranslationError):
                worker.validate_value(source, bad)

    def test_localized_numeric_formatting_is_allowed_but_value_changes_fail(self):
        worker.validate_value('Over 1,000 downloads', 'Over 1.000 downloads')
        worker.validate_value('29 languages', '٢٩ لغة')
        worker.validate_value('Over 1,000 downloads', 'Plus de 1 000 téléchargements')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('29 languages', '28 sprog')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('29 languages', 'sprog')

    def test_numbers_keep_decimals_and_scale(self):
        worker.validate_value('1.5 seconds', '1,5 sekunder')
        worker.validate_value('1.5 seconds', '١٫٥ ثانية')
        worker.validate_value('1.5 million', '1,5 millioner')
        worker.validate_value('1,200.50', '1.200,50')
        worker.validate_value('$1,000,000', '১০,০০,০০০ USD')
        worker.validate_value('a 2011 laptop', '2011 m. kompiuteris')
        worker.validate_value('Omarchy 4.5 is here', 'Omarchy 4.5 k dispozici')
        worker.validate_value('Omarchy 4.5 is here', 'Omarchy 4.5 K dispozici')
        worker.validate_value('Omarchy 4.6.3', 'Omarchy ٤.٦.٣')
        worker.validate_value('25K', '25 K USD')
        worker.validate_value('25K followers', '25 K sledujících')
        worker.validate_value('$3 million', '3 m. USD')
        worker.validate_value('$3 million', 'milioni 3 USD')
        worker.validate_value('3,000', '3k')
        worker.validate_value('3.125 seconds', '3.125 sekunder')
        worker.validate_value('3.125 seconds', '3,125 sekunder')
        worker.validate_value('It took 3.125.', 'Det tog 3,125.')
        worker.validate_value('3.125 seconds', '৩.১২৫ সেকেন্ড')
        worker.validate_value('3,125 people', '3.125 personer')
        worker.validate_value('Omarchy 4.10', 'Omarchy 4.10')
        worker.validate_value('Omarchy 4.10', 'Omarchy ٤.١٠')
        worker.validate_value('Omarchy 4.10 is here', 'Omarchy 4.10 k dispozici')
        worker.validate_value('1.50 million', '1,50 millioner')
        worker.validate_value('1.50 million', '1,5 millioner')
        for source, value in [('1.5 seconds', '15 seconds'), ('4.6', '46'), ('3.125 seconds', '3125 sekunder'),
                              ('Omarchy 4.10', 'Omarchy 4.1'), ('Omarchy 4.1', 'Omarchy 4.10'), ('2 million', '2 billion'),
                              ('Omarchy 4.1', 'Omarchy ٤.١٠'),
                              ('$3 million', '3 USD'), ('3 million', '3k'), ('3 billion', '3m'),
                              ('2 million people', '2 billion people and 2 dogs'),
                              ('3 million', '3.0 billion and 3 dogs'),
                              ('$1,000,000', '১০,০০,০০১ USD'),
                              ('2 million', '2万'), ('2 million', '2'), ('1.5 million', '15 millioner'),
                              ('1 million and 1', '1')]:
            with self.subTest(value=value), self.assertRaises(worker.TranslationError):
                worker.validate_value(source, value)

    def test_spelled_out_numbers_may_become_numerals(self):
        worker.validate_value('ten principles', '10の原則')
        worker.validate_value('more than twenty years', '20年以上')
        worker.validate_value('29 languages and ten themes', '29言語と10テーマ')

    def test_scaled_amounts_may_use_cjk_units_but_keep_their_value(self):
        worker.validate_value('with $1.5 million in tokens', '150万USD相当のトークン')
        worker.validate_value('with $1.5 million in tokens', '150萬 USD 的代幣')
        worker.validate_value('with $1.5 million in tokens', '150만 USD 상당의 토큰')
        worker.validate_value('$23.7 million raised', '2,370万USD')
        worker.validate_value('$1.5 million', '1,500,000 USD')
        worker.validate_value('$1.5 million', '1.500.000 USD')
        worker.validate_value('$1.5 million', '1 500 000 USD')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('$1.5 million', '1.600.000 USD')
        worker.validate_value('$100,000 from each', '各10万USD')
        worker.validate_value('$1,000,000 to the mission', '100만 USD')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('$100,000 from each', '各100万USD')
        worker.validate_value('with $1.5 million in tokens', 'با ۱٬۵۰۰٬۰۰۰ USD توکن')
        worker.validate_value('$1.5 million', '1\u00a0500\u00a0000 USD')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('with $1.5 million in tokens', '160万USD')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('1.5 seconds', '150万')

    def test_code_and_empty_paragraphs_rejected(self):
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('<p>Hello</p><p><code>ls</code></p>', '<p>Hej</p><p><code>cd</code></p>')
        with self.assertRaises(worker.TranslationError):
            worker.validate_value('<p>Hello</p><p>World</p>', '<p>Hej</p><p> </p>')

    def test_batch_decoding_retains_valid_items(self):
        valid, errors = worker.decode_batch('{"0":"Hej","1":"١٫٢,٥"}', {'0': 'Hello', '1': '1.25'})
        self.assertEqual(valid, {'0': 'Hej'})
        self.assertEqual(set(errors), {'1'})
        items = {'0': 'Hello', '1': 'World'}
        valid, errors = worker.decode_batch('{"0":"Hej","1":""}', items)
        self.assertEqual(valid, {'0': 'Hej'})
        self.assertEqual(set(errors), {'1'})
        valid, errors = worker.decode_batch('[{"id":"0","translation":"Hej"},{"id":"1","translation":"Verden"}]', items)
        self.assertEqual(valid, {'0': 'Hej', '1': 'Verden'})
        self.assertFalse(errors)
        with self.assertRaises(worker.TranslationError):
            worker.decode_batch('{"2":"Hej"}', items)

    def test_retries_only_invalid_items_and_retains_partial_success(self):
        responses = [subprocess.CompletedProcess([], 0, '{"0":"Hej","1":""}', ''),
                     subprocess.TimeoutExpired(['muse'], 300),
                     subprocess.CompletedProcess([], 0, '{"1":""}', '')]
        prompts = []

        def run(command, **kwargs):
            prompts.append(Path(command[command.index('--prompt-file') + 1]).read_text())
            value = responses.pop(0)
            if isinstance(value, Exception):
                raise value
            return value

        batch = worker.batch_jobs([entry('Hello'), entry('World')])[0]
        with patch.object(worker.subprocess, 'run', side_effect=run) as invoked, patch.object(worker.time, 'sleep'):
            valid, errors = worker.muse_translate(batch, 'Dansk', 'test')
        self.assertEqual(valid, {'0': 'Hej'})
        self.assertEqual(set(errors), {'1'})
        self.assertEqual(invoked.call_count, 3)
        self.assertNotIn('"0":', prompts[1])
        self.assertEqual(invoked.call_args.kwargs['timeout'], 300)


class BatchTests(unittest.TestCase):
    def test_batches_by_locale_kind_count_and_size(self):
        pending = [entry(f'String {n}') for n in range(21)] + [entry('Other', 'blocks'), entry('Other', locale='fr')]
        batches = worker.batch_jobs(pending)
        self.assertEqual([len(batch['items']) for batch in batches], [20, 1, 1, 1])
        sized = worker.batch_jobs([entry('a' * 5000), entry('b' * 5000)])
        self.assertEqual(len(sized), 2)
        self.assertEqual(len(worker.batch_jobs([entry('a' * 9000)])), 1)

    def test_duplicate_sources_are_not_queued_twice(self):
        self.assertEqual(len(worker.batch_jobs([entry('Hello'), entry('Hello')])[0]['items']), 1)


class ProcessingTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.root = Path(self.tmp.name)
        self.path = self.root / 'src/i18n/messages/da.json'
        self.path.parent.mkdir(parents=True)
        self.path.write_text(json.dumps({'Existing': 'Eksisterende'}))

    def test_parallel_merges_and_partial_failure(self):
        pending = [entry('Hello'), entry('World'), entry('Broken')]
        batches = [worker.batch_jobs([e])[0] for e in pending]
        barrier = threading.Barrier(2)

        def translate(batch, *args):
            source = batch['items']['0']
            if source == 'Broken':
                return {}, {'0': 'empty translation'}
            barrier.wait(timeout=5)
            return {'0': {'Hello': 'Hej', 'World': 'Verden'}[source]}, {}

        with contextlib.redirect_stdout(io.StringIO()), contextlib.redirect_stderr(io.StringIO()):
            saved, failed = worker.process_batches(self.root, batches, {'da': 'Dansk'}, 3, 'test', translate,
                                                    lambda root: pending)
        self.assertEqual((saved, failed), (2, 1))
        self.assertEqual(json.loads(self.path.read_text()), {'Existing': 'Eksisterende', 'Hello': 'Hej', 'World': 'Verden'})

    def test_recollection_discards_removed_sources_and_filled_values(self):
        batch = worker.batch_jobs([entry('Removed'), entry('Existing'), entry('Hello')])[0]
        with patch.object(worker, 'collect_pending'):
            saved = worker.save_batch(self.root, batch, {'0': 'Fjernet', '1': 'Changed', '2': 'Hej'},
                                      threading.Lock(), lambda root: [entry('Existing'), entry('Hello')])
        self.assertEqual(saved, 1)
        self.assertEqual(json.loads(self.path.read_text()), {'Existing': 'Eksisterende', 'Hello': 'Hej'})

    def test_source_recollection_failure_leaves_catalogue_untouched(self):
        batch = worker.batch_jobs([entry('Hello')])[0]

        def fail(root):
            raise subprocess.TimeoutExpired(['node'], 60)

        with self.assertRaises(subprocess.TimeoutExpired):
            worker.save_batch(self.root, batch, {'0': 'Hej'}, threading.Lock(), fail)
        self.assertEqual(json.loads(self.path.read_text()), {'Existing': 'Eksisterende'})

    def test_blocks_write_to_separate_catalogue(self):
        batch = worker.batch_jobs([entry('<em>Hello</em>', 'blocks')])[0]
        pending = [entry('<em>Hello</em>', 'blocks')]
        worker.save_batch(self.root, batch, {'0': '<em>Hej</em>'}, threading.Lock(), lambda root: pending)
        self.assertEqual(json.loads((self.root / 'src/i18n/da/blocks.json').read_text()), {'<em>Hello</em>': '<em>Hej</em>'})


if __name__ == '__main__':
    unittest.main()
