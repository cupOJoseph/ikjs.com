import test from 'node:test';
import assert from 'node:assert/strict';
import { drinks, questions, scoreQuiz } from './quiz-data.mjs';

test('the complete quiz has distinct questions and valid answer mappings', () => {
  assert.equal(questions.length, 26);
  assert.equal(new Set(questions.map(question => question.prompt)).size, 26);
  assert.match(questions[3].prompt, /last relationship/);
  assert.match(questions[4].prompt, /turned into a rat/);
  assert.equal(drinks.length, 8);
  const ids = new Set(drinks.map(drink => drink.id));
  for (const question of questions) {
    assert.equal(question.options.length, 4);
    for (const option of question.options) {
      assert.ok(option.text.length > 0);
      assert.ok(ids.has(option.first));
      assert.ok(ids.has(option.second));
      assert.notEqual(option.first, option.second);
    }
  }
});

test('all eight results are reachable through coherent answer choices', () => {
  for (const drink of drinks) {
    const answers = questions.map(question => {
      const first = question.options.findIndex(option => option.first === drink.id);
      if (first >= 0) return first;
      const second = question.options.findIndex(option => option.second === drink.id);
      return Math.max(0, second);
    });
    const result = scoreQuiz(answers);
    assert.equal(result.drink.id, drink.id);
    assert.equal(result.blend.length, 4);
    assert.ok(result.blend.every(value => value >= 0 && value <= 100));
    assert.deepEqual(scoreQuiz(answers), result);
  }
});

test('incomplete or out-of-range answers cannot be scored', () => {
  assert.throws(() => scoreQuiz([]));
  assert.throws(() => scoreQuiz(Array(26).fill(null)));
  assert.throws(() => scoreQuiz(Array(26).fill(4)));
});
