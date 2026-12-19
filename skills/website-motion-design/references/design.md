# 把动效放到合适的位置

先写一句可验证的目标。例如「访客向下滚动时，镜头逐步靠近镜头模组，参数出现在镜片旁边，向上滚动时原路退回」。将这句话拆成触发、进度、变化、终态和回退五部分。

| 场景 | 触发与反馈 | 需要保留的入口 |
| --- | --- | --- |
| 消费电子 | 滚动切换整机、细节、参数，关键部位在画面内连续移动 | 规格对比、购买 |
| 建筑与室内 | 悬停平面图上的房间，局部提亮并联动右侧实景 | 文字目录、键盘选择 |
| 汽车配置 | 选中配色时只切换漆面层，保留光影、镜头与用户选择 | 配置摘要、撤回 |
| 文旅与展览 | 以地图或轨道分布地点，点击开路线卡，长按查看看点 | 路线列表、返回 |
| 教育与培训 | 滚动显示课程阶段，进入新阶段时更新进度标记 | 课程大纲、直接跳转 |
| 软件与企业服务 | 指针移到业务场景时高亮相关模块，点击可打开对应演示 | 试用、咨询 |
| 医疗与公共服务 | 用短过渡强调已选科室、时间或办事步骤 | 稳定的字段、错误提示、确认 |

## 参考拆解和调试顺序

1. 截取起点、最显著变化和落点。先把主体边界、文字基线、留白和遮挡关系调准。宽高不同的参考图用相对坐标。
2. 选定一个主动作。用持续时间、位移、缩放、延迟和缓动曲线记录差别。没有视频时可从按钮 120–180 毫秒、面板 200–320 毫秒、首屏 500–900 毫秒开始试，再按任务调整。
3. 先验证进度为 0、0.5、1 的画面，再处理连续播放。检查刚进入、快速移出、反向拖动、从后台返回和窗口缩放。拖动期间把控制权交给指针，松手后再恢复惯性或自动播放。
4. 文字和主按钮尽量留在 DOM，允许选择、聚焦和点击。用 CSS 处理透明度、平移和短过渡，路径关系可用 SVG，大量粒子或实时光照再用 Canvas 或已有三维引擎。

## 示例 A · 产品页滚动推进

在目标段落的装饰层上加 `data-motion-art`。将下面的函数接入段落挂载与卸载流程。进度取决于段落在视口里的位置，反向滚动自动回退。只对装饰层操作，正文保持静止。

```js
function bindProductMotion(section) {
  const art = section.querySelector('[data-motion-art]')
  if (!art) return () => {}
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  let frame = 0
  function paint() {
    frame = 0
    const rect = section.getBoundingClientRect()
    const progress = (innerHeight * 0.85 - rect.top) / (innerHeight * 0.55 + rect.height * 0.5)
    const t = reduce.matches ? 1 : Math.min(1, Math.max(0, progress))
    art.style.setProperty('--progress', String(t * t * (3 - 2 * t)))
  }
  function queue() {
    if (!frame) frame = requestAnimationFrame(paint)
  }
  const ro = new ResizeObserver(queue)
  ro.observe(section)
  addEventListener('scroll', queue, {passive: true})
  addEventListener('resize', queue)
  reduce.addEventListener('change', queue)
  paint()
  return () => {
    ro.disconnect()
    removeEventListener('scroll', queue)
    removeEventListener('resize', queue)
    reduce.removeEventListener('change', queue)
    cancelAnimationFrame(frame)
    art.style.removeProperty('--progress')
  }
}
```

```css
[data-motion-art] {
  --progress: 1;
  transform: translateY(calc(32px - 32px * var(--progress)))
             scale(calc(.94 + .06 * var(--progress)));
  transform-origin: 50% 60%;
}
@media (prefers-reduced-motion: reduce) {
  [data-motion-art] { transform: none; }
}
```

图片的锚点选在产品最重要的结构上。若已有元素使用 transform，给装饰图加一层独立容器。无脚本时保留可读终态。

## 示例 B · 卡片与行动按钮

给原生链接或按钮添加 `motion-link`，给箭头添加 `data-arrow` 和 `aria-hidden="true"`。鼠标移动和键盘焦点共用反馈，触屏直接执行原有点击。

```css
.motion-link [data-arrow] { display: inline-block; transition: transform 160ms ease-out; }
.motion-link:focus-visible { outline: 2px solid currentColor; outline-offset: 4px; }
.motion-link:focus-visible [data-arrow] { transform: translateX(4px); }
@media (hover: hover) {
  .motion-link:hover [data-arrow] { transform: translateX(4px); }
}
@media (prefers-reduced-motion: reduce) {
  .motion-link [data-arrow] { transition: none; transform: none !important; }
}
```

检查箭头移动不引起邻接文字重排。业务成功态只在真实请求成功后出现。
