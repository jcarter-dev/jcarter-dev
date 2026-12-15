import tempfile
from pathlib import Path
import unittest
from check_portfolio_links import check_local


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


if __name__ == "__main__":
    unittest.main()
