---
name: website-motion-design
description: 专门制作、嵌入和调试 OpenRouter 首页风格的 3D 交互式星系轨道动效。适用于围绕中央立体模型公转的多层椭圆轨道、粒子星群与连线，以及这套星系的拖拽回弹、长按聚焦和松手复位。可将任意行业的分类和内容映射为星群与节点。
---

# 3D 交互式星系轨道

只处理这套星系轨道。复用随附的 Canvas 渲染器、三维模型和交互代码，行业变化只影响造型、配色、内容与节点行为。已指定外观时保留用户的选择。

## 生成星系

使用 Python 3.9+，将 `SKILL_DIR` 设为本文件所在目录。选择一个尚不存在的输出目录。

**已有页面只需要星系区域**时，生成独立组件，按[嵌入方法](references/content.md)接入原页面。保留原导航、文案和按钮。独立组件支持旋转、拖拽、回弹、暂停和复位，无内容节点和标签。

```sh
python3 "$SKILL_DIR/scripts/build.py" --effect-only loop --out ./motion
```

**需要长按查看标签、点击查看内容**时，生成完整星系页。用[配置说明](references/content.md)将分类写入 `groups`，每组的内容写入 `items`，光点显示的短标签写入 `tags`。只使用用户提供的事实和链接。需要演示时可直接选用 `studio`、`travel` 或 `reading` 虚构清单。

```sh
python3 "$SKILL_DIR/scripts/build.py" --input ./site.json --out ./my-site
python3 "$SKILL_DIR/scripts/build.py" --example studio --out ./preview
```

## 调整星系

- 中央模型可选 `loop` 立体环结、`planet` 带环行星、`book` 翻开的书。使用独立组件的 `--effect-only` 参数或完整页的 `center` 字段选择。
- 先用清单中的 `speed` 调公转速度，用分组的 `color` 调分组星球配色。需要新增模型、调整轨道和粒子、改变聚焦倍率或回弹力度时，按[星系轨道的实现方法](references/motion.md)修改输出目录中的 `js/center.js` 和 `js/app.js`。
- 更新已有项目时先在新目录生成，再合并需要的改动。保留现有的模型和交互定制。

## 验证交互

打开输出目录的 `index.html`。在桌面和窄屏检查轨道与星群是否对齐、前后遮挡是否正确。分别拖动中心物与背景，确认松手后模型回弹、轨道惯性减速，暂停和复位可用。检查系统减少动态效果设置下能手动播放。

完整页还要检查短按选择、长按聚焦、标签避让、松手复位、搜索和详情入口。换内容后复查星群仍沿轨道运动。交付时说明打开方式、清单与模型位置、使用的示例和已验证的交互。
