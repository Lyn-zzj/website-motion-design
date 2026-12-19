# Website Motion Design · 网站动效设计

给 Codex 一张参考图、一段录屏或现有页面，告诉它你希望访客先看到什么、接下来做什么。这个 Skill 帮你把这些信息转成可交互的网页动效。

**[下载 Skill](https://github.com/Lyn-zzj/website-motion-design/releases/latest/download/website-motion-design.zip)**　·　**[下载四个可离线体验的示例](https://github.com/Lyn-zzj/website-motion-design/releases/latest/download/motion-examples.zip)**　·　[设计与实现方法](skills/website-motion-design/references/design.md)

![设计工作室示例的局部动效，拖动立体环结，长按空间装置星群查看材料与光影标签](docs/galaxy.gif)

图中是内置的轨道动效特写。拖动中央的立体环结，松手后它会回弹。按住「空间装置」星群，周围的光点会展开成作品的材料、光线和声音标签。

## 你想让访客做什么？

| 网站 | 可以直接发给 Codex 的需求 |
| --- | --- |
| 科技产品 | 向下滚动时让镜头靠近产品，分段展示结构和参数，反向滚动时原路退回。 |
| 企业服务 | 按客户场景展示不同解决方案，悬停时高亮关联服务，点击打开对应方案页。 |
| 建筑与设计 | 用立体环结作为视觉中心，按空间、材料和项目类型探索作品。 |
| 旅行与展览 | 用行星组织各个区域，长按显示看点，点击查看路线。 |
| 教育与出版 | 用一本可以拖动的书组织课程、章节或阅读专题。 |
| 已有官网 | 只在首屏右侧加入可旋转的主体，保留我现有的导航、文案和按钮。 |

**使用方式有两种。** 可以让 Codex 在现有页面实现滚动、视差、悬停和点击反馈。想直接复用上图中的轨道效果时，也可以运行附带的生成器，选择独立动效区或完整探索页。不同的行业不需要使用同一种布局。

## 先体验，不用安装

下载示例包并完整解压。进入 `motion-examples`，用电脑浏览器打开任一子目录的 `index.html`。

| 目录 | 可体验的交互 |
| --- | --- |
| `effect` | 纯动效区。拖动主体和背景，试试暂停与复位。无需准备数据 |
| `studio` | 折光设计。立体环结、作品分类、材料标签和项目说明 |
| `travel` | 山海漫游。带环行星、区域、看点和路线卡 |
| `reading` | 观测笔记。银白色翻书、主题、关键词和文章预览 |

三个完整首页使用虚构数据。短按选择，长按约一秒查看标签。系统启用减少动态效果时，可按播放按钮启动。

## 用 Codex 制作自己的动效

可以将下面的安装指令发给 Codex，或解压下载的 Skill 包，把整个 `website-motion-design` 文件夹交给 Codex 读取。

```text
请从 https://github.com/Lyn-zzj/website-motion-design 安装 skills/website-motion-design 这个 Skill。
先检查 SKILL.md 和脚本，保留已安装的同名版本。
```

安装后，在新会话里附上项目或参考图，按需修改下面的提示词。

```text
用 $website-motion-design 给我的灯具品牌官网做首屏动效。
保留导航、标题和咨询按钮。希望访客拖动灯具时能感受到材质变化，
往下滚动看到光线从聚拢到散开的过程。先做一个可操作的首屏。
```

```text
用 $website-motion-design 把这份产品清单做成轨道式产品导航。
按应用场景分组，长按显示产品特点，点击打开详情并提供规格页入口。
没有链接的产品不要出现跳转按钮。输出到新目录。
```

## 用 Python 直接生成轨道动效

在仓库根目录使用 Python 3.9+，Windows 可以将 `python3` 换成 `py -3`。仅依赖标准库。以下命令按需选用。

```sh
# 独立动效，可嵌入已有网站。也可选择 planet 或 book
python3 skills/website-motion-design/scripts/build.py --effect-only loop --out motion

# 完整示例，也可选择 travel 或 reading
python3 skills/website-motion-design/scripts/build.py --example studio --out demo

# 把自己的配置文件转成独立网站
python3 skills/website-motion-design/scripts/build.py --input site.json --out my-site
```

打开输出目录中的 `index.html`。需要移动时复制整个目录，重新生成时选新目录。生成器适用于轨道布局，其他形式的动效按目标页面定制。

- [配置和嵌入方法](skills/website-motion-design/references/content.md) · [设计工作室清单](skills/website-motion-design/assets/studio.json) · [文旅清单](skills/website-motion-design/assets/travel.json)
- [从参考图到交互的工作流程](skills/website-motion-design/SKILL.md) · [透视、网格和手感调校](skills/website-motion-design/references/motion.md)

轨道案例的视觉灵感来自 [OpenRouter](https://openrouter.ai/)。中心物、星群和光影由本项目的 Canvas 代码绘制。生成器不会上传数据或发布网站。

## 使用许可

允许个人学习、修改和非商业使用。商业项目、收费交付或商业网站请先通过 [GitHub Issues](https://github.com/Lyn-zzj/website-motion-design/issues) 联系作者取得授权。详见 [个人非商业使用许可](LICENSE.md)。
