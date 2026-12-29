# 书写练习笔迹渲染

书写练习区恢复使用本地 `毛笔引擎/brush.js` 中的 `BrushPen` 绘制笔锋；
HanziWriter 仍负责笔顺校验。正确笔画会保留，错误笔画会清除。

调参位置在 `js/app.js` 的 `new BrushPen(...)`。可在
`毛笔引擎/brush_demo.html` 中体验自定义毛笔引擎的笔锋参数。

`perfect-freehand` 已从当前书写路径移除。
