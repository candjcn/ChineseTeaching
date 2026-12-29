# 书写练习笔迹渲染

书写练习区使用 `perfect-freehand` 渲染笔迹，HanziWriter 仍负责校验笔顺。
`index.html` 加载 `js/perfect-freehand-pen.js`，它使用本地 vendored 的
`perfect-freehand@1.2.3` ESM 构建，不依赖运行时 CDN；适配器负责实时绘制、
正确笔画保留和错误笔画清除。上游 MIT 许可证位于 `vendor/perfect-freehand/LICENSE`。

调参位置在 `js/app.js` 的 `new PerfectFreehandPen(...)`：

- `size`：笔画基础宽度，按设备像素比缩放。
- `thinning`：线宽随模拟压力变化的幅度。
- `smoothing` 和 `streamline`：分别控制边缘柔和度和轨迹平滑。
- `taperStart` / `taperEnd`：起笔和收笔的锋尖长度，按设备像素比缩放。

触摸屏手指通常不提供可信的真实压力值，因此当前使用 `perfect-freehand` 的
速度模拟压力；它不会把停留时间误当作力道。压感手写笔的真实压力接入可另行扩展。

`毛笔引擎/brush.js` 和 `brush_demo.html` 保留为旧版自定义画笔的独立演示，
不再由当前练习区加载。
