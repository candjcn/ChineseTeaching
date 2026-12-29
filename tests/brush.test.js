const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

function createContext() {
  return {
    fillStyle: '',
    paths: [],
    path: [],
    arcs: 0,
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
    arc() {
      this.arcs++;
    },
    save() {},
    restore() {},
    clearRect() {},
    drawImage() {}
  };
}

const source = fs.readFileSync(path.join(__dirname, '../毛笔引擎/brush.js'), 'utf8');
const window = {};
const document = {
  createElement() {
    return { width: 200, height: 200, getContext: createContext };
  }
};
vm.runInNewContext(source, { window, document, performance });

function createPen(options = {}) {
  const context = createContext();
  const canvas = { width: 200, height: 200, getContext: () => context };
  return { pen: new window.BrushPen(canvas, options), context };
}

test('pointer samples are resampled at a fixed distance before smoothing', () => {
  const { pen } = createPen({ sampleSpacing: 3 });
  pen.start(0, 0, 0.5, 0, 1);
  pen.move(2, 0, 0.5, 0, 3);
  assert.equal(pen.raw.length, 1);

  pen.move(4, 0, 0.5, 0, 5);
  assert.equal(pen.raw.length, 2);
  pen.move(6, 0, 0.5, 0, 7);
  assert.equal(pen.raw.length, 3);
  assert.ok(pen.raw[1].x > 0 && pen.raw[1].x < 3);
  assert.ok(pen.raw[2].x > pen.raw[1].x);
});

test('brush outlines taper to points at both ends without round cap blobs', () => {
  const { pen, context } = createPen({
    baseWidth: 24,
    minWidth: 1,
    speedInfluence: 0,
    taperStart: 0.1,
    taperEnd: 0.12
  });
  const points = Array.from({ length: 21 }, (_, i) => ({
    x: 100,
    y: i * 5,
    p: 0.5,
    s: 0,
    t: i * 10
  }));
  pen._renderStroke(context, points);

  const widths = pen._computeWidths(points);
  assert.equal(widths[0].w, 0);
  assert.equal(widths.at(-1).w, 0);
  assert.ok(widths[10].w > 20);
  assert.equal(context.arcs, 0);
  assert.deepEqual(context.paths[0][0], context.paths[0].at(-1));
});

test('real pressure takes priority, with velocity used when pressure is unavailable', () => {
  const { pen } = createPen({
    baseWidth: 20,
    minWidth: 1,
    maxWidth: 40,
    speedInfluence: 0.8,
    pressureInfluence: 0.5,
    widthSmoothing: 0,
    taperStart: 0,
    taperEnd: 0
  });
  const pressureWidths = pen._computeWidths([
    { x: 0, y: 0, p: 0.2, s: 0, t: 0 },
    { x: 10, y: 0, p: 0.9, s: 0, t: 100 }
  ]);
  assert.ok(pressureWidths[1].w > pressureWidths[0].w);

  const slowWidths = pen._computeWidths([
    { x: 0, y: 0, p: 0.5, s: 0, t: 0 },
    { x: 10, y: 0, p: 0.5, s: 0, t: 100 }
  ]);
  const fastWidths = pen._computeWidths([
    { x: 0, y: 0, p: 0.5, s: 0, t: 0 },
    { x: 10, y: 0, p: 0.5, s: 0, t: 10 }
  ]);
  assert.ok(fastWidths[1].w < slowWidths[1].w);
});
