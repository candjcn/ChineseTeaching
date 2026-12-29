import assert from 'node:assert/strict';
import test from 'node:test';

function createContext() {
  return {
    paths: [],
    path: [],
    beginPath() {
      this.path = [];
    },
    moveTo(x, y) {
      this.path.push([x, y]);
    },
    lineTo(x, y) {
      this.path.push([x, y]);
    },
    closePath() {},
    fill() {
      this.paths.push(this.path);
    },
    clearRect() {},
    drawImage() {},
    arc() {}
  };
}

globalThis.window = {};
globalThis.document = {
  createElement() {
    return { width: 200, height: 200, getContext: createContext };
  }
};

await import('../js/perfect-freehand-pen.js');
const PerfectFreehandPen = globalThis.window.PerfectFreehandPen;

function strokeWidthAt(polygon, y) {
  const intersections = [];
  for (let i = 0; i < polygon.length; i++) {
    const [x1, y1] = polygon[i];
    const [x2, y2] = polygon[(i + 1) % polygon.length];
    if ((y1 <= y && y < y2) || (y2 <= y && y < y1)) {
      intersections.push(x1 + ((y - y1) * (x2 - x1)) / (y2 - y1));
    }
  }
  return intersections.length >= 2
    ? Math.max(...intersections) - Math.min(...intersections)
    : 0;
}

test('finger strokes keep a steady body width and taper at both ends', () => {
  const context = createContext();
  const canvas = { width: 200, height: 200, getContext: () => context };
  const pen = new PerfectFreehandPen(canvas);

  pen.start(100, 20, 0.5);
  for (let y = 24; y <= 180; y += 4) pen.move(100, y, 0.5);

  const polygon = context.paths.at(-1);
  const startWidth = strokeWidthAt(polygon, 24);
  const bodyWidth = strokeWidthAt(polygon, 100);
  const endWidth = strokeWidthAt(polygon, 178);

  assert.ok(bodyWidth >= 17 && bodyWidth <= 19, `body width was ${bodyWidth}`);
  assert.ok(startWidth < bodyWidth * 0.8, `start width was ${startWidth}`);
  assert.ok(endWidth < bodyWidth * 0.8, `end width was ${endWidth}`);
  assert.ok(polygon.length > 10, 'the stroke should retain sampled points for smooth edges');
});
