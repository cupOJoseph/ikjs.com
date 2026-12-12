import test from 'node:test';
import assert from 'node:assert/strict';
import { drinks, questions, scoreQuiz } from './quiz-data.mjs';

test('the complete quiz has distinct questions and valid answer mappings', () => {
  assert.equal(questions.length, 26);
  assert.equal(new Set(questions.map(question => question.prompt)).size, 26);
  assert.match(questions[3].prompt, /last relationship/);
  assert.match(questions[4].prompt, /turned into a rat/);
  assert.equal(drinks.length, 104);
  const ids = new Set(drinks.map(drink => drink.id));
  assert.equal(ids.size, 104);
  assert.equal(new Set(drinks.map(drink => drink.name)).size, 104);
  const families = new Set(drinks.filter(drink => !/\d$/.test(drink.id)).map(drink => drink.id));
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    for (const option of question.options) {
      assert.ok(option.text.length > 0);
      assert.ok(families.has(option.first));
      assert.ok(families.has(option.second));
      assert.notEqual(option.first, option.second);
    }
  }
});

test('all eight drink families are reachable through coherent answer choices', () => {
  for (const drink of drinks.filter(drink => !/\d$/.test(drink.id))) {
    const answers = questions.map(question => {
      const first = question.options.findIndex(option => option.first === drink.id);
      if (first >= 0) return first;
      const second = question.options.findIndex(option => option.second === drink.id);
      return Math.max(0, second);
    });
    const result = scoreQuiz(answers);
    assert.ok(result.drink.id === drink.id || result.drink.id.startsWith(`${drink.id}-`));
    assert.equal(result.blend.length, 4);
    assert.ok(result.blend.every(value => value >= 0 && value <= 100));
    assert.deepEqual(scoreQuiz(answers), result);
  }
});

test('all 104 exact orders are reachable and deterministic', () => {
  const seen = new Set();
  let seed = 17;
  for (let run = 0; run < 25000; run += 1) {
    const answers = questions.map(() => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed >>> 30;
    });
    const result = scoreQuiz(answers);
    seen.add(result.drink.id);
    if (run % 1000 === 0) assert.equal(scoreQuiz(answers).drink.id, result.drink.id);
  }
  assert.equal(seen.size, drinks.length);
});

test('every answer can change the exact drink match', () => {
  const answers = Array(questions.length).fill(0);
  const original = scoreQuiz(answers).drink.id;
  for (let index = 0; index < answers.length; index += 1) {
    const changed = [...answers];
    changed[index] = 1;
    assert.notEqual(scoreQuiz(changed).drink.id, original, `Question ${index + 1} had no effect`);
  }
});

test('incomplete or out-of-range answers cannot be scored', () => {
  assert.throws(() => scoreQuiz([]));
  assert.throws(() => scoreQuiz(Array(26).fill(null)));
  assert.throws(() => scoreQuiz(Array(26).fill(4)));
});
