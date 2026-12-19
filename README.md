# Website Motion Design · 3D 交互式星系轨道动效

这个 Skill 专门用来制作 [OpenRouter](https://openrouter.ai/) 首页风格的 **3D 交互式星系轨道动效**。星群沿多层椭圆轨道环绕中央模型，星群里的光点各自转动。拖动模型可以旋转，松手后模型会回弹。长按一个带内容的星群，镜头会拉近，光点旁会显示标签，松手后回到原来的视角。

**[下载 Skill](https://github.com/Lyn-zzj/website-motion-design/releases/latest/download/website-motion-design.zip)**　·　**[下载四个离线示例](https://github.com/Lyn-zzj/website-motion-design/releases/latest/download/motion-examples.zip)**　·　[星系轨道的实现方法](skills/website-motion-design/references/motion.md)

![设计工作室的星系轨道特写，中央环结旋转，长按空间装置星群后展开材料与光影标签](docs/galaxy.gif)

Skill 内置可运行的 Canvas 代码和生成脚本。换掉中央模型、分组、节点和配色，就能用同一套轨道展示产品、作品、旅行路线或文章。内置模型有立体环结、带环行星和翻开的书，其他造型需要修改模型代码。

## 先体验同一套星系的四种用法

解压示例包，进入 `motion-examples`，用浏览器打开任一子目录的 `index.html`。可离线运行。

| 目录 | 中央模型 | 可以试试 |
| --- | --- | --- |
| `effect` · 独立星系 | 立体环结 | 拖动环结，松手观察回弹。拖动空白处让整片星系旋转 |
| `studio` · 设计作品 | 立体环结 | 长按作品分类查看材料、光线和声音标签 |
| `travel` · 旅行路线 | 带环行星 | 按区域探索看点，点击节点查看路线 |
| `reading` · 文章专题 | 翻开的书 | 按主题查找关键词，点击节点预览文章 |

独立星系可以嵌入已有网站，不需要内容清单。后三个示例都是含虚构数据的完整首页，支持短按选择、长按聚焦和松手复位。系统启用减少动态效果时，按播放按钮即可启动。

## 让 Codex 制作你的星系

将下面的安装指令发给 Codex，或解压 Skill 包，把整个 `website-motion-design` 文件夹交给 Codex 读取。

```text
请从 https://github.com/Lyn-zzj/website-motion-design 安装 skills/website-motion-design 这个 Skill。
先检查 SKILL.md 和脚本，保留已安装的同名版本。
```

安装后在新会话里使用。给已有网站添加一块星系，可以这样说。

```text
用 $website-motion-design 在我网站的首屏右侧加入 3D 星系轨道。
中央放一本翻开的书，周围保留多层轨道和粒子连线。
我要能拖动书、松手回弹、拖动背景旋转星系。保留现有导航、标题和按钮。
```

有产品清单时，可以把分类和产品放到轨道上。

```text
用 $website-motion-design 把这份产品清单做成星系轨道首页。
中央用立体环结，按应用场景分组，每款产品对应一个节点。
长按星群显示产品特点，点击节点打开详情。有规格页链接时再显示跳转按钮。
```

## 用 Python 直接生成

在仓库根目录使用 Python 3.9 或更高版本，仅依赖标准库。Windows 可以将 `python3` 换成 `py -3`。按需选择一条命令。

```sh
# 独立星系。模型可选 loop、planet、book
python3 skills/website-motion-design/scripts/build.py --effect-only loop --out motion

# 完整首页。示例可选 studio、travel、reading
python3 skills/website-motion-design/scripts/build.py --example studio --out demo

# 用自己的内容生成星系首页
python3 skills/website-motion-design/scripts/build.py --input site.json --out my-site
```

打开输出目录里的 `index.html`。移动时复制整个目录，重新生成时选择新目录。生成器只在本地写入文件。

- [配置分组、节点、颜色和速度，或嵌入已有网站](skills/website-motion-design/references/content.md)
- [调节轨道透视、粒子密度、模型光影和交互手感](skills/website-motion-design/references/motion.md)
- [设计作品清单](skills/website-motion-design/assets/studio.json) · [旅行路线清单](skills/website-motion-design/assets/travel.json) · [文章专题清单](skills/website-motion-design/assets/reading.json)

## 使用许可

允许个人学习、修改和非商业使用。商业项目、收费交付或商业网站请先通过 [GitHub Issues](https://github.com/Lyn-zzj/website-motion-design/issues) 联系作者取得授权。详见 [个人非商业使用许可](LICENSE.md)。
