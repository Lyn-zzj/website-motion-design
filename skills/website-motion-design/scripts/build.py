#!/usr/bin/env python3
"""Build an interactive orbital website using the Python standard library."""
import argparse
import json
import re
import shutil
import tempfile
from html import escape
from pathlib import Path
from string import Template
from urllib.parse import urlsplit

ASSETS = Path(__file__).resolve().parents[1] / "assets"
COLORS = ["#7342ea", "#315ce6", "#cc571f", "#098269", "#a23f8d", "#28688d"]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def text(value, key):
    require(isinstance(value, str) and value.strip(), f"{key} 需要非空字符串")
    require(not re.search(r"[\x00-\x08\x0b\x0c\x0e-\x1f]", value), f"{key} 包含控制字符")
    return value.strip()


def make_card(path, number, label, title, color):
    """A lightweight vector cover when the author provides no image."""
    caption = escape(title[:17] + ("…" if len(title) > 17 else ""))
    topic = escape(label[:15])
    path.write_text(f'''<svg xmlns="http://www.w3.org/2000/svg" width="940" height="400" viewBox="0 0 940 400">
<rect width="940" height="400" fill="#121424"/>
<circle cx="786" cy="181" r="99" fill="{color}"/>
<g transform="rotate(-22 786 181)" fill="none" stroke="white">
<ellipse cx="786" cy="181" rx="224" ry="49" stroke-width="3"/>
<ellipse cx="786" cy="181" rx="285" ry="84" opacity=".48" stroke-width="2"/>
<circle cx="562" cy="181" r="8" fill="white"/></g>
<g fill="white" font-family="sans-serif">
<text x="52" y="82" font-size="32">{number:02}　{topic}</text>
<text x="48" y="348" font-size="43" font-weight="bold">{caption}</text></g></svg>''', encoding="utf-8")


def cover(item, base, dest, number, label, color):
    if "cover" not in item:
        path = dest / f"{number}.svg"
        make_card(path, number, label, item["title"], color)
    else:
        rel = Path(text(item["cover"], "cover"))
        src = (base / rel).resolve()
        require(not rel.is_absolute() and base in src.parents and src.is_file(),
                f"封面须在清单目录内且文件存在，收到 {rel}")
        ext = src.suffix.lower()
        signatures = {".jpg": b"\xff\xd8\xff", ".jpeg": b"\xff\xd8\xff",
                      ".png": b"\x89PNG\r\n\x1a\n", ".webp": b"RIFF"}
        with src.open("rb") as stream:
            head = stream.read(12)
        require(ext in signatures and head.startswith(signatures[ext]) and
                (ext != ".webp" or head[8:12] == b"WEBP"), f"需要 JPG、PNG 或 WebP 封面，收到 {rel}")
        path = dest / f"{number}{ext}"
        shutil.copyfile(src, path)
    return "assets/covers/" + path.name


def populate(source, folder, effect=None):
    if effect:
        data = dict(brand="Orbit", headline=["Orbit"], summary="交互式轨道动效",
                    center=effect, groups=[])
    else:
        data = json.loads(source.read_text(encoding="utf-8-sig"))
    require(isinstance(data, dict), "清单顶层应为对象")
    brand = text(data.get("brand"), "brand")
    summary = text(data.get("summary"), "summary")
    head = data.get("headline")
    require(isinstance(head, list) and 1 <= len(head) <= 2, "headline 请提供一到两行标题")
    headline = "<br>".join(escape(text(line, "headline")) for line in head)
    legacy = "topics" in data and "groups" not in data
    groups = data.get("topics" if legacy else "groups")
    require(effect or (isinstance(groups, list) and 1 <= len(groups) <= 6), "请提供 1 到 6 个分组")
    center = data.get("center", "book" if legacy else "loop")
    require(center in ("loop", "planet", "book"), "center 支持 loop、planet 或 book")
    speed = data.get("speed", 1)
    require(type(speed) in (float, int) and 0 <= speed <= 3, "speed 范围为 0 到 3")
    labels = dict(item="项目", unit="项", group="分类", tag="标签", explore="探索星系",
                  directory="全部项目", action="查看详情", featured="焦点推荐")
    if legacy:
        labels.update(item="文章", unit="篇", group="主题", tag="关键词",
                      directory="文章目录", action="阅读原文", featured="本期精选")
    overrides = data.get("labels", {})
    require(isinstance(overrides, dict) and not overrides.keys() - labels.keys(),
            "labels 只能包含 " + ", ".join(labels))
    labels.update({k: text(v, k) for k, v in overrides.items()})
    if "directory" not in overrides:
        labels["directory"] = labels["item"] + "目录"
    shutil.copytree(ASSETS / "template", folder)
    dest = folder / "assets/covers"
    if not effect:
        dest.mkdir()
    sections, words, names = [], set(), set()
    number = 0
    for i, group in enumerate(groups):
        require(isinstance(group, dict), f"第 {i+1} 个分组应为对象")
        label = text(group.get("label"), "label")
        require(label not in names, f"重复分组 {label}")
        names.add(label)
        nav = text(group.get("nav", label), "nav")
        color = text(group.get("color", COLORS[i]), "color")
        require(re.fullmatch("#[0-9a-fA-F]{6}", color), f"{label} 的 color 应为 #RRGGBB")
        items = group.get("posts" if legacy else "items")
        require(isinstance(items, list) and items, f"{label} 缺少节点")
        nodes = []
        for item in items:
            number += 1
            require(isinstance(item, dict), f"第 {number} 个节点应为对象")
            title = text(item.get("title"), f"第 {number} 个节点的 title")
            tags = item.get("keywords" if legacy else "tags", [title[:8]])
            require(isinstance(tags, list) and 1 <= len(tags) <= 8, f"《{title}》需要 1 到 8 个标签")
            tags = list(dict.fromkeys(text(k, "tags") for k in tags))
            words.update(tags)
            url = text(item["url"], "url") if "url" in item else ""
            if url:
                u = urlsplit(url)
                require(u.scheme in ("http", "https") and u.hostname and not u.username
                        and not re.search(r"[\s\\]", url), f"《{title}》的 url 应为公开的 HTTP 或 HTTPS 链接")
                _ = u.port
            mode = item.get("click", "preview")
            require(mode in ("preview", "link") and (mode != "link" or url),
                    f"《{title}》click 请选择 preview 或提供 url 的 link")
            action = text(item.get("action", labels["action"]), "action")
            detail = text(item["detail"], "detail") if "detail" in item else ""
            src = cover(item, source.parent, dest, number, label, color)
            nodes.append(dict(id=number, title=title, tags=tags, src=src, url=url,
                              detail=detail, action=action, click=mode))
        sections.append(dict(label=label, nav=nav, color=color, items=nodes))
    config = dict(effectOnly=bool(effect), groups=sections, center=center, speed=speed, labels=labels)
    js = json.dumps(config, ensure_ascii=False, indent=2).replace("<", "\\u003c")
    (folder / "js/site.js").write_text("const orbitSite = " + js + ";\n", encoding="utf-8")
    index = folder / "index.html"
    page = Template(index.read_text(encoding="utf-8")).substitute(
        brand=escape(brand), headline=headline, description=escape(summary),
        summary=escape(summary), total=number, count=len(sections), words=len(words),
        **{key: escape(value) for key, value in labels.items()})
    if effect:
        page = page.replace('<body>', '<body class="effect-only">')
        page = page.replace('<title>Orbit · 项目星系</title>', '<title>Orbit</title>')
    index.write_text(page, encoding="utf-8")
    return len(sections), number


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    inputs = parser.add_mutually_exclusive_group()
    inputs.add_argument("--example", choices=("studio", "travel", "reading"), default="studio")
    inputs.add_argument("--effect-only", choices=("loop", "planet", "book"), help="独立动效区域，无需内容清单")
    inputs.add_argument("--input", type=Path, help="UTF-8 JSON 清单")
    parser.add_argument("--out", type=Path, required=True, help="新网站目录，已有目录不会被覆盖")
    args = parser.parse_args()
    out = args.out.expanduser().absolute()
    try:
        require(not out.exists() and not out.is_symlink(), f"{out} 已存在，请选择新的输出目录")
        require(ASSETS not in out.resolve().parents, "请在模板目录之外输出")
        out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(dir=out.parent) as staging:
            folder = Path(staging) / "site"
            source = args.input or ASSETS / (args.example + ".json")
            n, m = populate(source.expanduser().resolve(), folder, args.effect_only)
            folder.rename(out)
    except (OSError, ValueError) as exc:
        parser.error(str(exc))
    print(f"打开 {out / 'index.html'}")


if __name__ == "__main__":
    main()
