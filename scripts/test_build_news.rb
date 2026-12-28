require "minitest/autorun"
require "fileutils"
require "tmpdir"

load File.expand_path("../bin/build-news", __dir__)

class BuildNewsAuthorsTest < Minitest::Test
  def build_single_post(front_matter, slug: "sample-post")
    Dir.mktmpdir do |dir|
      post_path = File.join(dir, "content", "news", "2026", "09", "#{slug}.md")
      FileUtils.mkdir_p(File.dirname(post_path))
      File.write(post_path, "---\n#{front_matter}\n---\n\nHello world.\n")

      silence_stdout { build(site_root: dir) }

      html = File.read(File.join(dir, "news", "2026", "09", slug, "index.html"))
      rss = File.read(File.join(dir, "news", "rss.xml"))
      return [html, rss]
    end
  end

  def assert_build_aborts(front_matter, pattern)
    Dir.mktmpdir do |dir|
      post_path = File.join(dir, "content", "news", "2026", "09", "bad-post.md")
      FileUtils.mkdir_p(File.dirname(post_path))
      File.write(post_path, "---\n#{front_matter}\n---\n\nHello world.\n")

      err = nil
      out_err = capture_io do
        err = assert_raises(SystemExit) { build(site_root: dir) }
      end
      refute err.success?, "Expected non-zero exit status"
      assert_match pattern, out_err[1]
    end
  end

  def silence_stdout
    capture_io { yield }
  end

  def test_legacy_author_and_author_url
    html, rss = build_single_post(<<~YAML)
      title: Legacy linked
      date: 2026-09-01 12:00 +0000
      author: Alice
      author_url: https://alice.example
    YAML

    assert_includes html, %(<span class="news-byline">By <a href="https://alice.example" rel="author">Alice</a></span>)
    assert_includes rss, "  <dc:creator>Alice</dc:creator>\n"
  end

  def test_legacy_author_without_url
    html, rss = build_single_post(<<~YAML)
      title: Legacy plain
      date: 2026-09-01 12:00 +0000
      author: Alice
    YAML

    assert_includes html, %(<span class="news-byline">By <span class="news-author">Alice</span></span>)
    assert_includes rss, "  <dc:creator>Alice</dc:creator>\n"
  end

  def test_default_author_when_omitted
    html, rss = build_single_post(<<~YAML)
      title: Default author
      date: 2026-09-01 12:00 +0000
    YAML

    assert_includes html, %(<span class="news-byline">By <span class="news-author">Omarchy</span></span>)
    assert_includes rss, "  <dc:creator>Omarchy</dc:creator>\n"
  end

  def test_single_entry_authors_list
    html, rss = build_single_post(<<~YAML)
      title: One in list
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice
          url: https://alice.example
    YAML

    assert_includes html, %(<span class="news-byline">By <a href="https://alice.example" rel="author">Alice</a></span>)
    assert_includes rss, "  <dc:creator>Alice</dc:creator>\n"
  end

  def test_two_authors_mixed_urls
    html, rss = build_single_post(<<~YAML)
      title: Two authors
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice
          url: https://alice.example
        - name: Bob
    YAML

    expected_byline = %(<span class="news-byline">By <a href="https://alice.example" rel="author">Alice</a> and <span class="news-author">Bob</span></span>)
    assert_includes html, expected_byline
    assert_includes rss, "  <dc:creator>Alice</dc:creator>\n  <dc:creator>Bob</dc:creator>\n"
  end

  def test_three_authors_with_oxford_comma_and_html_escaping
    html, rss = build_single_post(<<~YAML)
      title: Three authors
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice & Co <dev>
          url: https://alice.example/?a=1&b=2
        - name: Bob
        - name: Carol
          url: https://carol.example
    YAML

    expected_byline = %(<span class="news-byline">By <a href="https://alice.example/?a=1&amp;b=2" rel="author">Alice &amp; Co &lt;dev&gt;</a>, <span class="news-author">Bob</span>, and <a href="https://carol.example" rel="author">Carol</a></span>)
    assert_includes html, expected_byline
    assert_includes rss, "  <dc:creator>Alice &amp; Co &lt;dev&gt;</dc:creator>\n  <dc:creator>Bob</dc:creator>\n  <dc:creator>Carol</dc:creator>\n"
  end

  def test_rejects_both_author_and_authors
    assert_build_aborts(<<~YAML, /not both/)
      title: Conflict
      date: 2026-09-01 12:00 +0000
      author: Alice
      authors:
        - name: Bob
    YAML
  end

  def test_rejects_both_author_url_and_authors
    assert_build_aborts(<<~YAML, /not both/)
      title: Conflict url
      date: 2026-09-01 12:00 +0000
      author_url: https://alice.example
      authors:
        - name: Bob
    YAML
  end

  def test_rejects_non_array_authors
    assert_build_aborts(<<~YAML, /non-empty list/)
      title: Bad type
      date: 2026-09-01 12:00 +0000
      authors: Alice
    YAML
  end

  def test_rejects_empty_authors_array
    assert_build_aborts(<<~YAML, /non-empty list/)
      title: Empty list
      date: 2026-09-01 12:00 +0000
      authors: []
    YAML
  end

  def test_rejects_non_mapping_author_entry
    assert_build_aborts(<<~YAML, /must be a mapping/)
      title: String entry
      date: 2026-09-01 12:00 +0000
      authors:
        - Alice
    YAML
  end

  def test_rejects_missing_or_blank_or_non_string_name
    assert_build_aborts(<<~YAML, /non-empty string 'name'/)
      title: Missing name
      date: 2026-09-01 12:00 +0000
      authors:
        - url: https://alice.example
    YAML

    assert_build_aborts(<<~YAML, /non-empty string 'name'/)
      title: Blank name
      date: 2026-09-01 12:00 +0000
      authors:
        - name: "   "
    YAML

    assert_build_aborts(<<~YAML, /non-empty string 'name'/)
      title: Unicode blank name
      date: 2026-09-01 12:00 +0000
      authors:
        - name: "\u00a0"
    YAML

    assert_build_aborts(<<~YAML, /non-empty string 'name'/)
      title: Numeric name
      date: 2026-09-01 12:00 +0000
      authors:
        - name: 123
    YAML
  end

  def test_rejects_invalid_url_and_unknown_keys
    assert_build_aborts(<<~YAML, /non-empty string/)
      title: Numeric url
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice
          url: 42
    YAML

    assert_build_aborts(<<~YAML, /non-empty string/)
      title: Empty url
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice
          url: ""
    YAML

    assert_build_aborts(<<~YAML, /Unknown key/)
      title: Unknown key
      date: 2026-09-01 12:00 +0000
      authors:
        - name: Alice
          author_url: https://alice.example
    YAML
  end
end

class BuildNewsCleanupTest < Minitest::Test
  def test_a_renamed_post_is_removed_only_after_a_successful_build
    Dir.mktmpdir do |dir|
      posts = File.join(dir, "content/news/2026/10")
      news = File.join(dir, "news")
      FileUtils.mkdir_p(posts)
      File.write("#{posts}/old.md", "# A post\n\nText.\n")
      capture_io { build(site_root: dir) }
      assert File.file?("#{news}/2026/10/old/index.html")
      FileUtils.touch("#{news}/index.html")

      File.rename("#{posts}/old.md", "#{posts}/new.md")
      FileUtils.mkdir_p("#{news}/2026/10/new/index.html")
      assert_raises(Errno::EISDIR) { build(site_root: dir) }
      assert File.file?("#{news}/2026/10/old/index.html")

      Dir.rmdir("#{news}/2026/10/new/index.html")
      capture_io { build(site_root: dir) }
      assert_equal ["2026/10/new/index.html", "index.html"], Dir.glob("**/*.html", base: news)
    end
  end

  def test_brackets_in_the_site_root_are_literal
    Dir.mktmpdir do |dir|
      site = File.join(dir, "site[1]")
      sibling = File.join(dir, "site1/news/2026/10/other")
      FileUtils.mkdir_p(sibling)
      FileUtils.touch("#{sibling}/index.html")
      FileUtils.mkdir_p("#{dir}/site1/content/news/2026/10")
      File.write("#{dir}/site1/content/news/2026/10/other.md", "---\ntitle: Other\ndate: 2026-10-01\n---\n")
      FileUtils.mkdir_p("#{site}/content/news/2026/10")
      File.write("#{site}/content/news/2026/10/post.md", "# A post\n")

      capture_io { build(site_root: site) }
      assert File.file?("#{sibling}/index.html")
      assert File.file?("#{site}/news/2026/10/post/index.html")
    end
  end
end
