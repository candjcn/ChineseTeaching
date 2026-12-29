# 书写练习笔迹渲染

书写练习区使用 `perfect-freehand` 渲染笔迹，HanziWriter 仍负责校验笔顺。
`index.html` 加载 `js/perfect-freehand-pen.js`，它使用本地 vendored 的
`perfect-freehand@1.2.3` ESM 构建，不依赖运行时 CDN；适配器负责实时绘制、
正确笔画保留和错误笔画清除。上游 MIT 许可证位于 `vendor/perfect-freehand/LICENSE`。

调参位置在 `js/app.js` 的 `new PerfectFreehandPen(...)`：

- `size`：笔画基础宽度，按设备像素比缩放。
- `sampleSize`：轨迹采样距离；保持较小以避免丢失起笔和转折。
- `thinning`：线宽随真实压感变化的幅度。
- `smoothing` 和 `streamline`：分别控制边缘柔和度和轨迹平滑。
- `taperStart` / `taperEnd`：起笔和收笔的锋尖长度，按设备像素比缩放。

触摸手势不使用速度模拟压力，避免慢写时线宽一路变粗；手指使用稳定的中性线宽，
压感笔则传入设备报告的真实压力。短笔画会按路径长度缩短两端的收锋，避免锋尖重叠。

`毛笔引擎/brush.js` 和 `brush_demo.html` 保留为旧版自定义画笔的独立演示，
不再由当前练习区加载。
