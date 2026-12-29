import {
  getStrokeOutlinePoints,
  getStrokePoints
} from '../vendor/perfect-freehand/index.mjs';

class PerfectFreehandPen {
  constructor(canvas, options = {}) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.options = {
      size: 28,
      thinning: 0.6,
      smoothing: 0.6,
      streamline: 0.45,
      taperStart: 12,
      taperEnd: 20,
      ...options
    };
    this.committed = document.createElement('canvas');
    this.committed.width = canvas.width;
    this.committed.height = canvas.height;
    this.committedContext = this.committed.getContext('2d');
    this.strokes = [];
    this.raw = null;
  }

  clear() {
    this.strokes = [];
    this.raw = null;
    this.committedContext.clearRect(0, 0, this.committed.width, this.committed.height);
    this._render();
  }

  cancelStroke() {
    this.raw = null;
    this._render();
  }

  commitStroke() {
    if (!this.raw) return;
    this.strokes.push(this.raw);
    this._drawStroke(this.committedContext, this.raw);
    this.raw = null;
    this._render();
  }

  start(x, y) {
    this.raw = [[x, y]];
    this._render();
  }

  move(x, y) {
    if (!this.raw) return;
    this.raw.push([x, y]);
    this._render();
  }

  _render() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    this.ctx.drawImage(this.committed, 0, 0);
    if (this.raw) this._drawStroke(this.ctx, this.raw);
  }

  _drawStroke(ctx, points) {
    if (points.length === 1) {
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(points[0][0], points[0][1], this.options.size * 0.18, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const options = {
      size: this.options.size,
      thinning: this.options.thinning,
      smoothing: this.options.smoothing,
      streamline: this.options.streamline,
      simulatePressure: true,
      last: true
    };
    const strokePoints = getStrokePoints(points, options);
    if (strokePoints.length < 2) {
      ctx.fillStyle = '#1a1a1a';
      ctx.beginPath();
      ctx.arc(points[points.length - 1][0], points[points.length - 1][1], this.options.size * 0.18, 0, Math.PI * 2);
      ctx.fill();
      return;
    }

    const pathLength = strokePoints[strokePoints.length - 1].runningLength;
    const hasRoomForBothTapers = strokePoints.length >= 3 &&
      pathLength > (this.options.taperStart + this.options.taperEnd) * 1.25;
    const outlineOptions = hasRoomForBothTapers
      ? {
          ...options,
          start: { cap: true, taper: this.options.taperStart },
          end: { cap: true, taper: this.options.taperEnd }
        }
      : {
          ...options,
          end: { cap: true, taper: Math.min(this.options.taperEnd, pathLength * 0.4) }
        };
    const outline = getStrokeOutlinePoints(strokePoints, outlineOptions);
    if (outline.length === 0) return;

    ctx.fillStyle = '#1a1a1a';
    ctx.beginPath();
    ctx.moveTo(outline[0][0], outline[0][1]);
    for (let i = 1; i < outline.length; i++) {
      ctx.lineTo(outline[i][0], outline[i][1]);
    }
    ctx.closePath();
    ctx.fill();
  }
}

window.PerfectFreehandPen = PerfectFreehandPen;
