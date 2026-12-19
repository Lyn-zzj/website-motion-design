# 星系布局与内容配置

## 已有网站只加一个动效区

```sh
python3 "$SKILL_DIR/scripts/build.py" --effect-only loop --out ./motion
```

把整个 `motion` 目录放在原网站的静态资源目录里，按站点路径调整下面的地址。组件会在框内居中，保留暂停、复位、拖动中心物和旋转背景。它不需要任何产品或文章数据，也没有目录、搜索和标签浮卡。

```html
<iframe src="./motion/index.html" title="可拖动的立体轨道"
        style="display:block;width:100%;height:clamp(280px,46vw,680px);border:0"></iframe>
```

如果要在原组件中原生集成，保留宿主的布局、路由和按钮。将渲染函数接到原有 canvas，在组件销毁时解除监听并停止帧循环。不要把演示页的全局样式直接覆盖到宿主上。

## 完整探索页

从 [设计工作室](../assets/studio.json)、[文旅路线](../assets/travel.json) 或 [阅读栏目](../assets/reading.json) 选择接近的案例。下面是一份最小的设备展示示例，示意链接在实际项目中换成用户确认的地址，缺少地址就省略。

```json
{
  "brand": "微光实验室",
  "headline": ["让每束光，", "抵达桌面。"],
  "summary": "选一种照明场景，查看灯具与材料。",
  "center": "loop",
  "speed": 0.8,
  "labels": {
    "item": "灯具", "unit": "款", "group": "场景", "tag": "特性",
    "directory": "灯具一览", "explore": "选择场景",
    "featured": "推荐灯具", "action": "查看规格"
  },
  "groups": [{
    "label": "书桌",
    "items": [{
      "title": "弧光台灯",
      "tags": ["铝材", "漫射", "调光"],
      "detail": "弧形灯罩与桌面平行，灯臂可折叠收纳。",
      "url": "https://example.org/lamp"
    }]
  }]
}
```

### 如何映射业务

| 字段 | 建议 |
| --- | --- |
| `brand`、`headline`、`summary` | 站名、一至两行主标题、简短介绍。标题每行建议六个汉字以内 |
| `center` | `loop` 立体环结、`planet` 带环行星、`book` 翻开的书 |
| `speed` | 整体公转速度倍数，默认 1，范围 0–3。设为 0 时仍保留局部运动，全部暂停请用播放控件 |
| `labels` | 可选，覆盖示例中的单项称呼、计数单位、分组、标签和按钮文案。按钮建议不超过五个汉字 |
| `groups` | 1–6 组，每组 `label` 唯一。可指定导航短名 `nav` 和 `#RRGGBB` 格式的 `color` |
| `items` | 每组至少一个节点。首组的第一个节点作为初始推荐。所有节点都能通过目录或搜索找到 |
| `title`、`tags` | 名称必填。可提供 1–8 个具体短标签，省略时用名称前八个字符。首页统计去重后的标签数 |
| `detail`、`cover` | 可选详情和图片。图片须为 JSON 所在目录内的相对路径，支持 JPG、PNG、WebP，建议宽高比 2.35∶1。无图时自动生成 SVG 题图 |
| `click`、`url`、`action` | 默认 `preview` 打开详情，有链接时再显示行动按钮。节点的 `action` 可覆盖全站默认值。设为 `link` 时要求提供 HTTP 或 HTTPS 地址，点击直接在新标签页打开 |

星群有 59 个位置，优先显示分组。超过位置数量的项目仍能从列表访问。较窄屏幕保留分组星球和目录。用户的已有清单如采用 v1 的 `topics → posts → keywords`，仍可原样输入，默认沿用翻书造型。

只放可对外展示的信息。图片按原文件复制，发布前核对授权及元数据。清单内容将写入 `js/site.js`，不要填写访问凭证、后台地址或不公开的数据。
