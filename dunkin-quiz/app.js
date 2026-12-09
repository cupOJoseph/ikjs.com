import { chapters, drinks, questions, scoreQuiz } from './quiz-data.mjs';

const storageKey = 'ikjs-dunkin-quiz-v1';
const $ = selector => document.querySelector(selector);
const screens = ['intro', 'quiz', 'result'];
const answerLetters = ['A', 'B', 'C', 'D'];
const dimensions = [
  ['STEADY', 'SPONTANEOUS'],
  ['CLASSIC', 'CURIOUS'],
  ['COZY', 'BRIGHT'],
  ['REFLECTIVE', 'SOCIAL']
];

let answers = Array(questions.length).fill(null);
let step = 0;

function readProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    if (!saved || !Array.isArray(saved.answers) || saved.answers.length !== questions.length) return;
    if (saved.answers.some(value => value !== null && (!Number.isInteger(value) || value < 0 || value > 3))) return;
    answers = saved.answers;
    step = Number.isInteger(saved.step) ? Math.max(0, Math.min(questions.length - 1, saved.step)) : 0;
    $('#start-button').textContent = 'Continue the quiz';
  } catch { /* Storage can be unavailable in private browsing. */ }
}

function saveProgress() {
  try { localStorage.setItem(storageKey, JSON.stringify({ answers, step })); } catch { /* Optional. */ }
}

function clearProgress() {
  try { localStorage.removeItem(storageKey); } catch { /* Optional. */ }
}

function showScreen(id) {
  screens.forEach(screen => { $(`#${screen}`).hidden = screen !== id; });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function renderQuestion(shouldFocus = true) {
  const chapter = Math.floor(step / 6);
  const question = questions[step];
  $('#chapter-label').textContent = chapters[chapter].name;
  $('#chapter-index').textContent = String(chapter + 1).padStart(2, '0');
  $('#chapter-line').textContent = chapters[chapter].line;
  $('#question-counter').textContent = `${String(step + 1).padStart(2, '0')} / ${questions.length}`;
  $('#question-title').textContent = question.prompt;
  const progress = $('#progress-fill');
  progress.style.width = `${((step + 1) / questions.length) * 100}%`;
  $('.progress-track').setAttribute('aria-valuenow', String(step + 1));
  const answersNode = $('#answers');
  answersNode.replaceChildren();

  const selectAnswer = index => {
    answers[step] = index;
    answersNode.querySelectorAll('.answer-option').forEach((item, itemIndex) => {
      item.setAttribute('aria-checked', String(itemIndex === index));
      item.tabIndex = itemIndex === index ? 0 : -1;
    });
    $('#next-button').disabled = false;
    saveProgress();
  };

  question.options.forEach((option, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'answer-option';
    button.setAttribute('role', 'radio');
    button.setAttribute('aria-checked', String(answers[step] === index));
    button.tabIndex = answers[step] === index || (answers[step] === null && index === 0) ? 0 : -1;
    button.innerHTML = `<span class="answer-letter">${answerLetters[index]}</span><span class="answer-text"></span><span class="answer-check" aria-hidden="true">●</span>`;
    button.querySelector('.answer-text').textContent = option.text;
    button.addEventListener('click', () => {
      selectAnswer(index);
      advance();
    });
    button.addEventListener('keydown', event => {
      const direction = ['ArrowRight', 'ArrowDown'].includes(event.key) ? 1 :
        ['ArrowLeft', 'ArrowUp'].includes(event.key) ? -1 : 0;
      if (!direction) return;
      event.preventDefault();
      const nextIndex = (index + direction + question.options.length) % question.options.length;
      selectAnswer(nextIndex);
      answersNode.children[nextIndex].focus();
    });
    answersNode.append(button);
  });

  $('#back-button').disabled = step === 0;
  $('#next-button').disabled = answers[step] === null;
  $('#next-button').textContent = step === questions.length - 1 ? 'See my result' : 'Next question';
  if (shouldFocus) $('#question-title').focus({ preventScroll: true });
}

function renderBlend(values, isShared) {
  $('.blend-heading p').textContent = isShared ? 'The signature mix for this drink.' : 'A little read on how you answered.';
  const holder = $('#blend-bars');
  holder.replaceChildren();
  values.forEach((value, index) => {
    const row = document.createElement('div');
    row.className = 'blend-row';
    const labels = document.createElement('div');
    labels.className = 'blend-labels';
    const left = document.createElement('span');
    const right = document.createElement('span');
    left.textContent = dimensions[index][0];
    right.textContent = dimensions[index][1];
    labels.append(left, right);
    const track = document.createElement('div');
    track.className = 'blend-track';
    track.setAttribute('role', 'img');
    track.setAttribute('aria-label', `${dimensions[index][0]} to ${dimensions[index][1]}: ${value}% toward ${dimensions[index][1].toLowerCase()}`);
    const fill = document.createElement('span');
    fill.style.width = `${value}%`;
    track.append(fill);
    row.append(labels, track);
    holder.append(row);
  });
}

function showResult(drink, blend = null) {
  const isShared = blend === null;
  const displayBlend = blend ?? drink.traits.map(value => (value + 1) * 50);
  $('#result-label').textContent = drink.label;
  $('#drink-name').textContent = drink.name.toUpperCase();
  $('#result-lead').textContent = drink.lead;
  $('#result-description').textContent = drink.description;
  $('#result-detail').textContent = drink.detail;
  $('#result').style.setProperty('--drink-color', drink.color);
  $('#result').style.setProperty('--drink-ink', drink.ink);
  $('#share-status').textContent = '';
  renderBlend(displayBlend, isShared);
  const url = new URL(window.location.href);
  url.searchParams.set('drink', drink.id);
  history.replaceState(null, '', url);
  showScreen('result');
  $('#result-title').focus({ preventScroll: true });
}

$('#start-button').addEventListener('click', () => {
  const url = new URL(window.location.href);
  url.searchParams.delete('drink');
  history.replaceState(null, '', url);
  showScreen('quiz');
  renderQuestion();
});

$('#back-button').addEventListener('click', () => {
  if (step === 0) return;
  step -= 1;
  saveProgress();
  renderQuestion();
});

function advance() {
  if (answers[step] === null) return;
  if (step < questions.length - 1) {
    step += 1;
    saveProgress();
    renderQuestion();
  } else {
    const { drink, blend } = scoreQuiz(answers);
    saveProgress();
    showResult(drink, blend);
  }
}

$('#next-button').addEventListener('click', advance);

$('#share-button').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(window.location.href);
    $('#share-status').textContent = 'Result link copied.';
  } catch {
    $('#share-status').textContent = `Copy this link: ${window.location.href}`;
  }
});

$('#retake-button').addEventListener('click', () => {
  answers = Array(questions.length).fill(null);
  step = 0;
  clearProgress();
  const url = new URL(window.location.href);
  url.searchParams.delete('drink');
  history.replaceState(null, '', url);
  showScreen('quiz');
  renderQuestion();
});

readProgress();
const requestedDrink = new URLSearchParams(window.location.search).get('drink');
const sharedDrink = drinks.find(drink => drink.id === requestedDrink);
if (sharedDrink) {
  const complete = answers.every(answer => answer !== null);
  const calculated = complete ? scoreQuiz(answers) : null;
  showResult(sharedDrink, calculated?.drink.id === sharedDrink.id ? calculated.blend : null);
}
