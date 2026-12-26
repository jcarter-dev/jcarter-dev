import tempfile
from pathlib import Path
import unittest
from check_portfolio_links import check_local, check_portfolio_page


class LinkChecks(unittest.TestCase):
    def test_relative_images_files_and_directories(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "docs").mkdir()
            (root / "docs" / "note.md").write_text("[Back](../README.md)\n", encoding="utf-8")
            (root / "pic.png").touch()
            (root / "README.md").write_text(
                "[Note](docs/note.md#top)\n![Preview](pic.png)\n[Browse](docs/)\n",
                encoding="utf-8",
            )
            self.assertEqual(check_local(root), (4, []))

    def test_broken_and_outside_paths_are_reported(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "README.md").write_text(
                "[Absent](missing.md)\n[Outside](../)\n", encoding="utf-8"
            )
            count, errors = check_local(root)
            self.assertEqual(count, 2)
            self.assertEqual(len(errors), 2)
            self.assertIn("README.md:1", errors[0])

    def test_fences_and_external_urls_are_not_local_checks(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            (root / "README.md").write_text(
                "~~~md\n[Example](skip.md)\n~~~\n[Web](https://example.org/)\n[Heading](#top)\n",
                encoding="utf-8",
            )
            self.assertEqual(check_local(root), (0, []))


    def test_portfolio_page_references(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            page = root / "docs/portfolio"
            page.mkdir(parents=True)
            (page / "style.css").touch()
            (page / "index.html").write_text(
                '<a href="#tools">Tools</a><section id="tools"></section>'
                '<link href="style.css"><img src="missing.png">'
                '<a href="#about">About</a><a href="../../README.md">Outside</a>'
                '<a href="https://example.org">External</a>', encoding="utf-8")
            count, errors = check_portfolio_page(root)
            self.assertEqual(count, 5)
            self.assertEqual(len(errors), 3)
            self.assertTrue(any("missing.png" in e for e in errors))
            self.assertTrue(any("#about" in e for e in errors))
            self.assertTrue(any("README.md" in e for e in errors))

    def test_actual_portfolio_has_no_broken_local_references(self):
        count, errors = check_portfolio_page(Path(__file__).resolve().parents[1])
        self.assertGreater(count, 10)
        self.assertEqual(errors, [])

if __name__ == "__main__":
    unittest.main()
