const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');
const vm = require('node:vm');

const source = fs.readFileSync(path.join(__dirname, '../js/review.js'), 'utf8');

function createReview(progressByChar = {}) {
  const context = {
    Storage: {
      getCharProgress(char) {
        return progressByChar[char] || { status: 'new', nextReviewDate: null };
      }
    }
  };
  return vm.runInNewContext(`${source}\nReview;`, context);
}

test('review question count grows with the lesson and is capped at 15', () => {
  const review = createReview();
  assert.equal(review.getQuestionCount(2, 20), 3);
  assert.equal(review.getQuestionCount(3, 20), 5);
  assert.equal(review.getQuestionCount(8, 20), 15);
  assert.equal(review.getQuestionCount(20, 20), 15);
});

test('review question count never exceeds the number of learned characters', () => {
  const review = createReview();
  assert.equal(review.getQuestionCount(8, 2), 2);
  assert.equal(review.getQuestionCount(8, 0), 0);
});

test('review grading gets stricter and hides more hints as lessons progress', () => {
  const review = createReview();
  assert.deepEqual(JSON.parse(JSON.stringify(review.getExamConfig(2))), {
    leniency: 1.8,
    showHintAfterMisses: 3,
    showPinyin: true
  });
  assert.deepEqual(JSON.parse(JSON.stringify(review.getExamConfig(4))), {
    leniency: 1.6,
    showHintAfterMisses: 2,
    showPinyin: false
  });
  assert.deepEqual(JSON.parse(JSON.stringify(review.getExamConfig(7))), {
    leniency: 1.4,
    showHintAfterMisses: false,
    showPinyin: false
  });
});

test('review selection prioritizes overdue and recently learned characters', () => {
  const progress = {
    '字一': { status: 'learning', nextReviewDate: '2000-01-01' },
    '字二': { status: 'learning', nextReviewDate: null },
    '字三': { status: 'mastered', nextReviewDate: null },
    '字四': { status: 'new', nextReviewDate: null }
  };
  const review = createReview(progress);
  const characters = [
    { char: '字一', level: 1 },
    { char: '字二', level: 3 },
    { char: '字三', level: 4 },
    { char: '字四', level: 4 }
  ];
  const selected = Array.from(review.getCharsToReview(characters, 5), c => c.char);
  assert.deepEqual(selected, ['字一', '字二', '字三']);
});
