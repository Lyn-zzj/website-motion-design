"""Exercise the same CLI used after downloading the skill."""
import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path
from xml.etree import ElementTree

BUILD = Path(__file__).resolve().parents[1] / "skills/website-motion-design/scripts/build.py"


class SiteTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.base = Path(tmp.name)
        self.out = self.base / "site"
        self.post = {"title": "A & B <星球>", "keywords": ["月光", "月光", "阴影"]}
        self.content = {"brand": "A & B", "headline": ["我看见", "一道光"],
                        "summary": "读书与观测", "topics": [{"label": "读书", "posts": [self.post]}]}

    def build(self, sample=False, fails=False):
        args = [sys.executable, str(BUILD), "--out", str(self.out)]
        if not sample:
            source = self.base / "input.json"
            source.write_text(json.dumps(self.content), encoding="utf-8")
            args.extend(["--input", str(source)])
        result = subprocess.run(args, capture_output=True, cwd=self.base)
        self.assertEqual(result.returncode, 2 if fails else 0, result.stderr)

    def test_sample_and_existing_directory(self):
        self.build(sample=True)
        index = self.out / "index.html"
        before = index.read_bytes()
        self.assertEqual(len(list((self.out / "assets/covers").glob("*.svg"))), 9)
        self.build(fails=True)
        self.assertEqual(index.read_bytes(), before)

    def test_single_post(self):
        self.post["url"] = "https://example.org/post?q=1&v=2"
        self.build()
        html = (self.out / "index.html").read_text(encoding="utf-8")
        self.assertIn("A &amp; B", html)
        self.assertIn("2 个</b>关键词", html)
        js = (self.out / "js/site.js").read_text(encoding="utf-8")
        article = json.loads(js.split("=", 1)[1].strip().rstrip(";"))["groups"][0]["items"][0]
        self.assertEqual(article["tags"], ["月光", "阴影"])
        self.assertEqual(article["url"], self.post["url"])
        cover = ElementTree.parse(self.out / article["src"])
        self.assertIn(self.post["title"], "".join(cover.getroot().itertext()))

    def test_service_and_action(self):
        self.content.pop("topics")
        self.content.update(labels={"item": "服务", "unit": "项", "group": "领域"},
                            center="planet", speed=0.5,
                            groups=[{"label": "展览", "items": [
                                {"title": "场馆导览", "detail": "预约现场参观", "tags": ["路线"],
                                 "click": "link", "url": "https://example.org/visit", "action": "预约"},
                                {"title": "展品策划"}]}])
        self.build()
        page = (self.out / "index.html").read_text(encoding="utf-8")
        self.assertIn("搜索服务", page)
        self.assertIn("2 项", page)
        self.assertNotIn("文章", page)
        self.assertNotIn("阅读原文", page)
        data = (self.out / "js/site.js").read_text(encoding="utf-8")
        config = json.loads(data.split("=", 1)[1].strip().rstrip(";"))
        self.assertEqual(config["center"], "planet")
        a, b = config["groups"][0]["items"]
        self.assertEqual((a["click"], a["action"]), ("link", "预约"))
        self.assertEqual((b["tags"], b["url"]), (["展品策划"], ""))

    def test_effect_only(self):
        subprocess.run([sys.executable, str(BUILD), "--effect-only", "loop",
                        "--out", str(self.out)], check=True, capture_output=True)
        data = (self.out / "js/site.js").read_text(encoding="utf-8")
        config = json.loads(data.split("=", 1)[1].strip().rstrip(";"))
        self.assertTrue(config["effectOnly"])
        self.assertEqual(config["groups"], [])
        self.assertFalse((self.out / "assets/covers").exists())

    def test_link_requires_destination(self):
        self.post["click"] = "link"
        self.build(fails=True)
        self.assertFalse(self.out.exists())

    def test_invalid_input_leaves_no_partial_site(self):
        for field, value in [("url", "javascript:alert(1)"), ("keywords", []),
                             ("cover", "../missing.jpg"), ("cover", "input.json")]:
            with self.subTest(field=field, value=value):
                self.content["topics"][0]["posts"] = [{**self.post, field: value}]
                self.build(fails=True)
                self.assertFalse(self.out.exists())


if __name__ == "__main__":
    unittest.main()
