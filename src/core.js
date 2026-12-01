'use strict';

const randomInt = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (items) => items[randomInt(0, items.length - 1)];
const range = (length, start = 0) => Array.from({ length }, (_, index) => start + index);

function shuffle(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index--) {
    const other = randomInt(0, index);
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function question(topic, prompt, answer, solution, details = {}) {
  return { topic, prompt, answer: String(answer), solution, kind: 'text', max: 1, ...details };
}

function choice(topic, prompt, correct, wrong, solution, details = {}) {
  const keys = Array.isArray(correct) ? correct : [correct];
  const options = shuffle([...keys, ...wrong].map(String));
  return question(topic, prompt, keys.join(', '), solution, {
    kind: keys.length > 1 ? 'multi' : 'choice', options, keys: keys.map(String), max: 5, ...details,
  });
}

function matching(topic, prompt, pairs, extra, max = 5) {
  const options = shuffle([...pairs.map(([, value]) => value), ...extra]);
  const codes = pairs.map(([, value]) => String(options.indexOf(value) + 1));
  const labels = pairs.map(([label], index) => `${'АБВГД'[index]}) ${label}`);
  const solution = pairs.map(([, value, why], index) =>
    `${'АБВГД'[index]} → ${codes[index]}. ${value} ${why}`).join('\n');
  return question(topic, prompt, codes.join(''), solution, { kind: 'matching', labels, options, codes, max });
}

const normalize = (value) => String(value ?? '').trim().toLowerCase().replace(/ё/g, 'е')
  .replace(/[−–—]/g, '-').replace(/\s+/g, ' ');

function numberValue(value) {
  const clean = normalize(value).replace(/\s/g, '').replace(/,/g, '.');
  const decimal = '[+-]?(?:\\d+(?:\\.\\d+)?|\\.\\d+)';
  if (!new RegExp(`^${decimal}(?:/${decimal})?$`).test(clean)) return NaN;
  const [numerator, denominator = 1] = clean.split('/');
  return Number(numerator) / Number(denominator);
}

function checkedAnswer(task, answer) {
  if (task.kind === 'choice' || task.kind === 'multi') {
    return Array.isArray(answer) && answer.length === task.keys.length && task.keys.every((key) => answer.includes(key));
  }
  if (task.kind === 'matching') return matchingPoints(task, answer) === task.codes.length;
  const entries = [task.answer, ...(task.accept ?? [])];
  if (task.kind === 'number') return entries.some((entry) => Math.abs(numberValue(answer) - numberValue(entry)) < 1e-9);
  if (task.kind === 'digits') {
    const digits = normalize(answer).replace(/[,;\s]/g, '');
    const sorted = (value) => [...value].sort().join('');
    return /^\d+$/.test(digits) && entries.some((entry) => sorted(digits) === sorted(entry));
  }
  const clean = (value) => normalize(value).replace(/\s*([=,;()[\]∞])\s*/g, '$1');
  return entries.some((entry) => clean(answer) === clean(entry));
}

function matchingPoints(task, answer) {
  if (!Array.isArray(answer)) return 0;
  const frequencies = new Map();
  for (const code of answer) {
    if (code) frequencies.set(code, (frequencies.get(code) ?? 0) + 1);
  }
  return task.codes.filter((code, index) => answer[index] === code && frequencies.get(code) === 1).length;
}

const mathRubric = {
  10: 'Полное верное решение со всеми обоснованиями',
  9: 'Верное решение с опиской или несущественной неточностью',
  8: 'Верное решение с опиской или несущественной неточностью',
  7: 'Ошибка в решении, которая не повлияла на ответ',
  5: 'Ошибка, которая повлияла на ответ',
  3: 'Верный метод и отдельные верные шаги',
  1: 'Есть идея решения',
  0: 'Решение отсутствует или содержит грубую ошибку',
};

const russianScale = [0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 42, 44, 46, 48, 50, 52, 54, 56, 58, 60, 64, 72, 78, 86, 92, 100];

function toRussianScore(shortPoints, matchingScore) {
  const base = russianScale[shortPoints];
  return Math.round(base + matchingScore / 5 * (russianScale[shortPoints + 1] - base));
}

function markTask(subject, task, entry) {
  if (subject === 'math' && Number.isInteger(entry?.mark) && Object.hasOwn(mathRubric, entry.mark)) return entry.mark;
  const answer = entry?.answer;
  if (subject === 'russian' && task.kind === 'matching') return matchingPoints(task, answer);
  return checkedAnswer(task, answer) ? task.max : 0;
}

function generateTasks(subject) {
  return { math: mathVariant, russian: russianVariant, informatics: informaticsVariant }[subject]();
}

const recentLimit = 4;
const candidateLimit = 48;

function taskContentKey(task) {
  const examples = [...(task.options ?? [])].sort();
  const labels = task.labels?.map((label) => label.replace(/^[А-Я]\) /, '')).sort();
  const stem = JSON.stringify(task.formula
    ? [task.prompt, task.code, task.visual, task.formula]
    : [task.prompt, task.code, task.visual]);
  const hasOwnStem = task.code || task.visual || !examples.length || task.keys || task.prompt.includes('\n');
  return {
    exact: JSON.stringify([stem, task.passage, labels, examples]),
    stimulus: task.passage ?? (hasOwnStem ? stem : ''),
    examples: task.passage ? [] : examples,
  };
}

function repetitionCost(task, recent) {
  if (!recent.length) return 0;
  const content = taskContentKey(task);
  return recent.reduce((cost, previous, age) => {
    if (!previous) return cost;
    const weight = 2 ** (recentLimit - 1 - age);
    if (content.exact === previous.exact) return cost + weight * (age === 0 ? 10000 : 300);
    const sameStimulus = content.stimulus && content.stimulus === previous.stimulus;
    const overlap = content.examples.filter((example) => previous.examples.includes(example)).length;
    return cost + weight * ((sameStimulus ? (age === 0 ? 500 : 80) : 0) + overlap);
  }, 0);
}

function makeVariant(subject, recent) {
  const tasks = generateTasks(subject);
  if (!recent.length) return tasks;
  // Select groups together when questions share a passage or their topics depend on one another.
  const groups = subject === 'russian'
    ? [[0, 1, 2], ...range(17, 3).map((index) => [index]), range(5, 20), [25]]
    : tasks.map((_, index) => [index]);
  const histories = tasks.map((_, index) => recent.map((variant) => variant[index]));
  const score = (group, candidate) => group.reduce((cost, index) =>
    cost + repetitionCost(candidate[index], histories[index]), 0);
  const scores = groups.map((group) => score(group, tasks));
  for (let attempt = 1; attempt < candidateLimit && scores.some(Boolean); attempt++) {
    const candidate = generateTasks(subject);
    groups.forEach((group, groupIndex) => {
      if (!scores[groupIndex]) return;
      const cost = score(group, candidate);
      if (cost >= scores[groupIndex]) return;
      for (const index of group) tasks[index] = candidate[index];
      scores[groupIndex] = cost;
    });
  }
  return tasks;
}

function makePracticeTask(subject, index, recent) {
  let task = generateTasks(subject)[index];
  let best = repetitionCost(task, recent);
  for (let attempt = 1; attempt < candidateLimit && best > 0; attempt++) {
    const candidate = generateTasks(subject)[index];
    const cost = repetitionCost(candidate, recent);
    if (cost >= best) continue;
    task = candidate;
    best = cost;
  }
  return task;
}
