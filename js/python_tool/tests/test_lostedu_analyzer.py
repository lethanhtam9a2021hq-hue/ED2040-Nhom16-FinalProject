
import os
import sys
import unittest
from unittest.mock import patch
from io import StringIO

# Them thu muc chua chuong trinh vao duong dan
sys.path.insert(
    0,
    os.path.abspath("js/python_tool")
)

from lostedu_analyzer import analyze_listings


class TestLostEduAnalyzer(unittest.TestCase):

    def test_valid_csv(self):
        with patch("builtins.open", return_value=StringIO(
            "type,status,location\n"
            "lost,approved,Thu vien\n"
            "found,pending,San truong\n"
        )):
            with patch("sys.stdout", new=StringIO()) as output:
                analyze_listings("test.csv")

        self.assertIn("Tong so tin dang: 2", output.getvalue())
        self.assertIn("Tin bao mat: 1", output.getvalue())

    def test_missing_column(self):
        with patch("builtins.open", return_value=StringIO(
            "type,location\n"
            "lost,Thu vien\n"
        )):
            with patch("sys.stdout", new=StringIO()) as output:
                analyze_listings("test.csv")

        self.assertIn("File thieu cot: status", output.getvalue())

    def test_empty_file(self):
        with patch("builtins.open", return_value=StringIO("")):
            with patch("sys.stdout", new=StringIO()) as output:
                analyze_listings("test.csv")

        self.assertIn("File CSV khong co du lieu.", output.getvalue())

    def test_missing_location(self):
        with patch("builtins.open", return_value=StringIO(
            "type,status,location\n"
            "lost,approved,\n"
        )):
            with patch("sys.stdout", new=StringIO()) as output:
                analyze_listings("test.csv")

        self.assertIn("Chua xac dinh : 1", output.getvalue())

    def test_header_only(self):
        with patch("builtins.open", return_value=StringIO(
            "type,status,location\n"
        )):
            with patch("sys.stdout", new=StringIO()) as output:
                analyze_listings("test.csv")

        self.assertIn("File CSV khong co du lieu.", output.getvalue())


if __name__ == "__main__":
    unittest.main()
