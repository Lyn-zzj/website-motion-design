# 文章星系 · Article Galaxy

把公众号文章、博客或作品集做成一页可以探索的星系。拖动中央的书，看书页在光线下转动。按住一颗主题星球，周围的光点会展开成关键词，松手回到全景。

![用观测笔记示例渲染的动效特写，展示书本旋转、回弹和月面观察星群放大](docs/galaxy.gif)

**[下载可直接体验的示例](https://github.com/Lyn-zzj/article-galaxy-skill/releases/latest/download/galaxy-demo.zip)**　·　**[下载 Skill](https://github.com/Lyn-zzj/article-galaxy-skill/releases/latest/download/article-galaxy.zip)**　·　[动效制作笔记](skills/article-galaxy/references/motion.md)

## 先玩一下

把示例 ZIP 完整解压，用电脑浏览器打开 `galaxy-demo/index.html`。示例里的「观测笔记」是虚构栏目，含 4 个主题和 10 篇文章。

- 拖动书本后松手，观察书脊、紫色书签和回弹。拖动空白处可旋转整个星系。
- 按住紫色的「月面观察」星球约一秒，移动到「环形山」光点查看对应文章。短按主题可展开列表。
- 搜索「地球照」会找到《月牙旁边的灰色圆盘从哪儿来》。点开看题图，按 Esc 返回。
- 如果页面静止，试试右上角的播放按钮。系统启用减少动态效果时会默认暂停。

## 用 Codex 做自己的版本

在 Codex 中发送下面这段话，或者完整解压 Skill 包，把里面的 `article-galaxy` 文件夹交给 Codex 读取。

```text
请从 https://github.com/Lyn-zzj/article-galaxy-skill 安装 skills/article-galaxy 这个 Skill。
先阅读 SKILL.md 和生成脚本，如果本机已有同名版本，请保留它。
```

安装后在新会话中提供自己的文章标题、摘要、原文链接或本地文件，然后试试这条指令。

```text
用 $article-galaxy 把我提供的文章做成离线首页，站名叫「我的观察室」。
按内容归成 3 个主题，每篇选 3 到 5 个具体关键词。缺少封面就生成题图，
没有原文链接就只展示预览。保留可拖动的书、长按放大和搜索功能。
输出到一个新目录，给我入口文件和可继续修改的内容清单。
```

想按自己的审美继续调，可以指定「将主轨道速度降到现在的一半，光点自转保持原速」，或者提供参考图，指定希望调整的部分。可读 [Skill 工作流程](skills/article-galaxy/SKILL.md) 了解从首屏到交付的步骤。

## 也可以直接运行

下载仓库并解压，在仓库根目录运行下列命令。只需要 Python 3.9 或更新版本，无需安装 Python 第三方包。Windows 可以把 `python3` 换成 `py -3`。

```sh
python3 skills/article-galaxy/scripts/build.py --out galaxy-demo
```

要替换内容，把 [示例清单](skills/article-galaxy/assets/example.json) 复制到仓库根目录，改名为 `content.json`，按 [字段说明](skills/article-galaxy/references/content.md) 修改，再运行下面的命令。

```sh
python3 skills/article-galaxy/scripts/build.py --input content.json --out my-site
```

打开 `my-site/index.html`。每次生成请使用新目录，已有文件会保留。移动网站时复制整个输出目录。打开和浏览本地内容无需联网，访问原文链接需要网络。

## 范围与许可

模板支持 1–6 个主题。星群位置有 59 个，优先显示主题，其余文章仍可从目录和搜索访问。生成器读取你提供的清单，不登录公众号，不同步正文，也不会自动发布网站。

视觉灵感来自 [OpenRouter 首页](https://openrouter.ai/)。书本、轨道和交互由本项目的 JavaScript 与 Canvas 绘制。示例使用程序生成的题图，未打包原站截图或品牌图标。

允许个人学习、修改和非商业使用。商业使用请先通过 [GitHub Issues](https://github.com/Lyn-zzj/article-galaxy-skill/issues) 联系作者取得授权。详见 [使用许可](LICENSE.md)。
