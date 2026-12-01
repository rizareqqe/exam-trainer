const subjects = {
  math: { title: 'Прикладная математика', symbol: '∑', topics: 'Алгебра, геометрия, графики, вероятность' },
  russian: { title: 'Русский язык', symbol: 'Аа', topics: 'Текст, нормы языка, орфография, пунктуация' },
  informatics: { title: 'Информатика и ИКТ', symbol: '{ }', topics: 'Кодирование, алгоритмы, программы и сети' },
};

const practiceTopics = {
  math: mathTopics,
  russian: [
    'Главная информация текста', 'Средства связи предложений', 'Значение слова в тексте',
    'Ударение', 'Паронимы', 'Лексические нормы', 'Формы слов', 'Согласование и управление',
    'Правописание корней', 'Правописание приставок', 'Правописание суффиксов', 'Окончания глаголов и суффиксы причастий',
    'Правописание НЕ и НИ', 'Слитное, дефисное и раздельное написание', 'Н и НН в суффиксах',
    'Однородные члены и сложносочинённые предложения', 'Обособленные члены', 'Вводные слова и обращения',
    'Сложноподчинённые предложения', 'Предложения с разными видами связи',
    'Тире, двоеточие и выразительность', 'Тема и стиль текста', 'Тип речи и словосочетания',
    'Значение слова и объяснение орфограмм', 'Связь предложений, формы слов и выразительность', 'Грамматические ошибки',
  ],
  informatics: [
    'Информация и информационные процессы', 'Кодирование текста и звука', 'Кодирование изображений',
    'Системы счисления', 'Логические схемы', 'Типы компьютеров и их назначение', 'Аппаратные средства',
    'Программные средства', 'Файлы и папки', 'Текстовые редакторы', 'Электронные таблицы',
    'Цель и свойства модели', 'Виды моделей', 'Блок-схемы', 'Ветвления', 'Циклы',
    'Базы данных', 'Адреса сайтов', 'Компьютерные сети', 'Защита информации',
  ],
};

const examDuration = 60 * 60 * 1000;
const storageKey = 'vstupitelnye-2025:v1';
const practiceStorageKey = storageKey + ':practice';
const app = document.getElementById('app');
const sessions = readSessions();
const practiceHistory = readPracticeHistory();
let subject = null;
let review = false;
let practice = null;

function readSessions() {
  try {
    const stored = JSON.parse(localStorage.getItem(storageKey));
    if (!stored || typeof stored !== 'object') return {};
    return Object.fromEntries(Object.entries(stored).filter(([key, session]) =>
      Object.hasOwn(subjects, key) && Array.isArray(session?.tasks) &&
      session.tasks.length === practiceTopics[key].length && Array.isArray(session.entries) &&
      session.entries.length === session.tasks.length && Number.isFinite(session.end)));
  } catch {
    return {};
  }
}

function saveSessions() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(sessions));
  } catch {
    // The current session still works when the browser blocks local storage.
  }
}

function readPracticeHistory() {
  try {
    const stored = JSON.parse(localStorage.getItem(practiceStorageKey));
    return new Map(Object.entries(stored ?? {}));
  } catch {
    return new Map();
  }
}

const escaped = (value = '') => String(value).replace(/[&<>"']/g, (character) =>
  ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[character]);
const current = () => sessions[subject];

function newEntry(task) {
  const answer = task.kind === 'matching' ? Array(task.codes.length).fill('') : task.keys ? [] : '';
  return { answer, work: '', hint: false, mark: null };
}

function hasAnswer(entry) {
  return Array.isArray(entry.answer) ? entry.answer.some(Boolean) : Boolean(entry.answer.trim());
}

function completed(entry, task) {
  if (task.kind === 'matching') return entry.answer.every(Boolean);
  return hasAnswer(entry);
}

function expire(session) {
  if (!session.finished && Date.now() >= session.end) {
    session.finished = true;
    session.expired = true;
    return true;
  }
  return false;
}

function start(key) {
  const previous = sessions[key];
  const recent = previous ? [previous.tasks.map(taskContentKey), ...(previous.recent ?? [])].slice(0, recentLimit) : [];
  const tasks = makeVariant(key, recent);
  sessions[key] = {
    tasks,
    recent,
    entries: tasks.map(newEntry),
    end: Date.now() + examDuration,
    index: 0,
    finished: false,
  };
  openSubject(key);
}

function openSubject(key) {
  practice = null;
  subject = key;
  review = false;
  expire(current());
  saveSessions();
  renderCurrent(true);
}

function showHome(focus = false) {
  practice = null;
  subject = null;
  review = false;
  for (const session of Object.values(sessions)) expire(session);
  saveSessions();
  app.innerHTML = `
    <div class="wrap home">
      <section class="hero" aria-labelledby="main-heading">
        <p class="eyebrow">Волгатех · Подготовка к поступлению</p>
        <h1 id="main-heading" tabindex="-1">Подготовка<br>к вступительным</h1>
        <p>Решайте полный вариант на время или тренируйте отдельное задание. После проверки вы увидите баллы и разбор.</p>
      </section>
      <div class="subject-heading">
        <h2 class="section-title">Выберите предмет</h2>
      </div>
      <div class="subject-grid">${Object.entries(subjects).map(([key, details]) => {
        const session = sessions[key];
        const action = session ? session.finished ? 'Посмотреть результат' : 'Продолжить' : 'Начать вариант';
        return `<article class="subject-card ${key}">
          <span class="subject-symbol" aria-hidden="true">${details.symbol}</span>
          <h3 class="subject-title">${details.title}</h3>
          <p class="subject-topics">${details.topics}</p>
          <div class="subject-meta"><span>${practiceTopics[key].length} заданий</span><span>60 минут</span></div>
          <div class="subject-actions">
            <button class="button primary" type="button" data-open="${key}" aria-label="${action}. ${details.title}">${action}</button>
            ${session ? '<button class="button tertiary" type="button" data-restart="' + key + '">Новый вариант</button>' : ''}
          </div>
          <button class="button secondary" type="button" data-practice="${key}" aria-label="Тренировка по заданиям. ${details.title}">Тренировка по заданиям</button>
        </article>`;
      }).join('')}</div>
    </div>`;
  if (focus) focusHeading('main-heading');
}

function focusHeading(id) {
  document.getElementById(id)?.focus({ preventScroll: true });
  window.scrollTo({ top: 0, behavior: 'instant' });
}

function practiceHeading(key) {
  return `<div class="session-head practice-heading">
    <div><span class="eyebrow">Тренировка по заданиям</span><h1 id="practice-heading" tabindex="-1">${subjects[key].title}</h1></div>
  </div>`;
}

function showPracticeList(key) {
  subject = null;
  review = false;
  practice = null;
  app.innerHTML = `<div class="wrap session">
    ${practiceHeading(key)}
    <div class="practice-list-head">
      <p>Выберите номер. Решайте новые примеры без таймера.</p>
      <button class="button tertiary" type="button" data-action="home">К предметам</button>
    </div>
    <ol class="practice-grid">${practiceTopics[key].map((topic, index) => `
      <li><button type="button" class="practice-option" data-practice-key="${key}" data-practice-index="${index}"
        aria-label="Задание ${index + 1}. ${escaped(topic)}">
        <span class="practice-number" aria-hidden="true">${index + 1}</span><span>${escaped(topic)}</span>
      </button></li>`).join('')}</ol>
  </div>`;
  focusHeading('practice-heading');
}

function startPractice(key, index) {
  subject = null;
  review = false;
  const historyKey = `${key}:${index}`;
  const recent = practiceHistory.get(historyKey) ?? [];
  const task = makePracticeTask(key, index, recent);
  practiceHistory.set(historyKey, [taskContentKey(task), ...recent].slice(0, recentLimit));
  try {
    localStorage.setItem(practiceStorageKey, JSON.stringify(Object.fromEntries(practiceHistory)));
  } catch {
    // Practice still avoids repeats until the page is closed.
  }
  practice = { key, index, task, entry: newEntry(task), checked: false };
  renderPracticeTask();
  focusHeading('task-heading');
}

function renderPracticeTask() {
  const { key, index, task, entry, checked } = practice;
  const mark = checked ? markTask(key, task, entry) : 0;
  const verdict = mark === task.max ? 'Верно' : mark > 0 ? 'Частично верно' : 'Есть ошибка';
  const feedback = checked ? `<div class="practice-feedback" data-correct="${mark === task.max}">
      <h3 id="practice-feedback" tabindex="-1">${verdict} <span>${mark} из ${task.max}</span></h3>
    </div>${reviewResponse(key, task, entry, false)}` : '';
  app.innerHTML = `<div class="wrap session">
    ${practiceHeading(key)}
    <div class="practice-layout">
      <button class="button tertiary practice-back" type="button" data-practice="${key}">К списку заданий</button>
      <article class="task-card">
        <div class="task-meta"><span>Задание № ${index + 1}</span><span>Без таймера</span></div>
        ${taskContent(task)}
        ${checked ? feedback : answerFields(key, task, entry)}
        ${solutionMarkup(task, checked)}
        <div class="task-controls practice-controls">
          ${checked ? '' : `<button class="button primary" id="practice-check" type="button" data-action="practice-check"${hasAnswer(entry) ? '' : ' disabled'}>Проверить ответ</button>`}
          <button class="button ${checked ? 'primary' : 'secondary'}" type="button" data-practice-key="${key}" data-practice-index="${index}">${checked ? 'Следующий пример' : 'Другой пример'}</button>
        </div>
      </article>
    </div>
  </div>`;
  drawTaskVisual(task);
}

function sessionHeading(isResult = false) {
  const eyebrow = isResult ? 'Результат варианта' : review ? 'Разбор варианта' : 'Тренировочный вариант';
  return `<div class="session-head">
    <div><span class="eyebrow">${eyebrow}</span><h1 id="subject-heading" tabindex="-1">${subjects[subject].title}</h1></div>
    ${!current().finished ? '<div class="timer" id="timer" role="timer"><span>Осталось</span><strong id="clock">60:00</strong></div>' : ''}
  </div>`;
}

function renderCurrent(focus = false) {
  if (current().finished && !review) renderResult();
  else renderTask();
  if (focus) focusHeading(review || !current().finished ? 'task-heading' : 'subject-heading');
}

function navigator(session) {
  const nav = session.tasks.map((task, index) => `
    <button type="button" data-index="${index}" ${index === session.index ? 'aria-current="step"' : ''}>${index + 1}</button>`).join('');
  return `<aside class="panel">
    <h2>Задания</h2>
    <p id="progress-label"></p>
    <progress id="progress" aria-label="Количество заполненных заданий" max="${session.tasks.length}"></progress>
    <nav class="number-grid" aria-label="Номера заданий">${nav}</nav>
    ${review ? '<button class="button secondary" type="button" data-action="result">К результатам</button>'
      : '<button class="button secondary" type="button" data-action="finish">Завершить вариант</button>'}
  </aside>`;
}

function updateProgress() {
  const session = current();
  const count = session.entries.filter((entry, index) => completed(entry, session.tasks[index])).length;
  document.getElementById('progress-label').textContent = `Заполнено ${count} из ${session.tasks.length}`;
  document.getElementById('progress').value = count;
  for (const button of app.querySelectorAll('.number-grid button')) {
    const index = Number(button.dataset.index);
    const filled = completed(session.entries[index], session.tasks[index]);
    button.classList.toggle('answered', filled);
    button.setAttribute('aria-label', `Задание ${index + 1}${filled ? ', заполнено' : ''}`);
  }
}

function renderTask() {
  const session = current();
  const { index } = session;
  const task = session.tasks[index];
  const entry = session.entries[index];
  const maxLabel = subject === 'russian' && task.max === 1 ? '1 балл' : `До ${task.max} баллов`;
  app.innerHTML = `<div class="wrap session">
    ${sessionHeading()}
    <div class="exam-layout">
      ${navigator(session)}
      <article class="task-card">
        <div class="task-meta"><span>Задание ${index + 1} из ${session.tasks.length}</span><span>${maxLabel}</span></div>
        ${taskContent(task)}
        ${review ? reviewResponse(subject, task, entry) : answerFields(subject, task, entry)}
        ${solutionMarkup(task, review, entry.hint)}
        ${review && subject === 'math' && (hasAnswer(entry) || entry.work.trim()) ? rubricField(task, entry) : ''}
        <div class="task-controls">
          <button class="button secondary" type="button" data-index="${index - 1}" ${index === 0 ? 'disabled' : ''}>Назад</button>
          ${index + 1 < session.tasks.length
            ? `<button class="button primary" type="button" data-index="${index + 1}">Дальше</button>`
            : `<button class="button primary" type="button" data-action="${review ? 'result' : 'finish'}">${review ? 'К результатам' : 'Завершить вариант'}</button>`}
        </div>
        ${review ? `<button class="button tertiary" type="button" data-practice-key="${subject}" data-practice-index="${index}">Потренировать задание № ${index + 1}</button>` : ''}
      </article>
    </div>
  </div>`;
  drawTaskVisual(task);
  if (!review) {
    const details = document.getElementById('solution');
    details.addEventListener('toggle', () => {
      if (details.open && !entry.hint) {
        entry.hint = true;
        saveSessions();
      }
    });
  }
  updateProgress();
  updateClock();
}

function taskContent(task) {
  return `<h2 id="task-heading" tabindex="-1">${escaped(task.topic)}</h2>
    ${task.passage ? `<blockquote class="passage">${escaped(task.passage)}</blockquote>` : ''}
    <p class="task-prompt">${escaped(task.prompt)}</p>
    ${task.formula ? mathFormula(task.formula) : ''}
    ${task.code ? `<pre class="code"><code>${escaped(task.code)}</code></pre>` : ''}
    ${task.visual ? renderVisual(task.visual) : ''}
    ${task.options && !task.keys ? `<ol class="option-preview">${task.options.map((option) => `<li>${escaped(option)}</li>`).join('')}</ol>` : ''}`;
}

function solutionMarkup(task, checked, open = false) {
  const solution = Array.isArray(task.solution)
    ? `<ol class="math-steps">${task.solution.map(({ text, formula }) =>
      `<li><p>${escaped(text)}</p>${formula.length ? mathFormula(formula) : ''}</li>`).join('')}</ol>`
    : `<p>${escaped(task.solution)}</p>`;
  return `<details class="solution" id="solution"${checked || open ? ' open' : ''}>
    <summary>${checked ? 'Решение' : 'Подсказка и решение'}</summary>
    ${solution}
    <p class="solution-answer"><strong>Ответ</strong> ${formatAnswer(task.answer, task.max === 10)}</p>
  </details>`;
}

function renderMath(value) {
  if (Array.isArray(value)) return value.map(renderMath).join('');
  switch (value?.kind) {
    case 'fraction':
      return `<span class="math-fraction"><span><span class="sr-only">Числитель </span>${renderMath(value.numerator)}</span><span><span class="sr-only"> знаменатель </span>${renderMath(value.denominator)}</span></span>`;
    case 'power':
      return `<span class="math-script">${renderMath(value.base)}<sup>${renderMath(value.exponent)}</sup></span>`;
    case 'root':
      return `<span class="math-root"><span aria-hidden="true">√</span><span class="sr-only">Корень из </span><span class="math-radicand">${renderMath(value.value)}</span></span>`;
    case 'log':
      return `<span class="math-script">log<sub>${renderMath(value.base)}</sub>(${renderMath(value.value)})</span>`;
    default:
      return escaped(value);
  }
}

function mathFormula(value) {
  return `<div class="math-formula" role="math">${renderMath(value)}</div>`;
}

function formatAnswer(value, isMath) {
  const fraction = isMath && String(value).trim().match(/^([−+-]?\d+)\s*\/\s*(\d+)$/);
  return fraction ? `<span class="math-inline" role="math">${renderMath(mathFraction(fraction[1], fraction[2]))}</span>` : escaped(value);
}

function drawTaskVisual(task) {
  const visual = task.visual;
  if (!visual) return;
  if (visual.type === 'chart') drawChart(visual);
  else if (visual.type === 'grid') drawGrid(visual);
  else drawDiagram(visual);
}

function answerFields(key, task, entry) {
  if (task.kind === 'matching') {
    return `<div class="fields"><fieldset><legend>Соответствия</legend>
      ${task.labels.map((label, index) => `<label class="match-row"><span>${escaped(label)}</span>
        <select data-match="${index}"><option value="">—</option>
          ${task.options.map((_, option) =>
            `<option value="${option + 1}" ${entry.answer[index] === String(option + 1) ? 'selected' : ''}>${option + 1}</option>`).join('')}
        </select>
      </label>`).join('')}
    </fieldset></div>`;
  }
  if (task.keys) {
    const multiple = task.kind === 'multi';
    return `<div class="fields"><fieldset>
      <legend>${multiple ? `Выберите ${task.keys.length} варианта` : 'Выберите один вариант'}</legend>
      <div class="choice-options">${task.options.map((option, index) =>
        `<label class="choice-row"><input data-option="${index}" type="${multiple ? 'checkbox' : 'radio'}" name="choice" ${entry.answer.includes(option) ? 'checked' : ''}><span>${escaped(option)}</span></label>`).join('')}</div>
    </fieldset></div>`;
  }
  const hint = task.kind === 'digits' ? 'Например, 24' : task.kind === 'number' ? 'Число без единиц измерения' : '';
  return `<div class="fields">
    <label class="text-field"><span>Ваш ответ</span><input type="text" data-field="answer" value="${escaped(entry.answer)}" placeholder="${hint}" autocomplete="off" spellcheck="false" maxlength="160"></label>
    ${key === 'math' ? `<label class="text-field"><span>Ход решения</span><textarea data-field="work" rows="4" maxlength="5000" placeholder="Можно записать ход решения для разбора">${escaped(entry.work)}</textarea></label>` : ''}
  </div>`;
}

function reviewResponse(key, task, entry, showStatus = true) {
  const answer = Array.isArray(entry.answer) ? entry.answer.filter(Boolean).join(task.kind === 'matching' ? ' · ' : ', ') : entry.answer;
  const mark = markTask(key, task, entry);
  const message = key === 'math' ?
    (checkedAnswer(task, entry.answer) ? 'Конечный ответ верный' : !answer.trim() ? 'Конечный ответ пустой' : 'Конечный ответ отличается от эталона') :
    `Начислено ${mark} из ${task.max}`;
  const response = task.kind === 'matching'
    ? `<ul class="review-match">${task.labels.map((label, i) => `<li>${label.slice(0, 1)} — ${escaped(entry.answer[i] || '—')}</li>`).join('')}</ul>`
    : `<p class="review-text">${formatAnswer(answer.trim() || 'Без ответа', key === 'math')}</p>`;
  return `<p><strong>Ваш ответ</strong>${showStatus ? ` <span class="small">· ${message}</span>` : ''}</p>
    ${response}
    ${entry.work.trim() ? `<p><strong>Ваше решение</strong></p><p class="review-text">${escaped(entry.work)}</p>` : ''}`;
}

function rubricField(task, entry) {
  const automaticMark = markTask('math', task, { answer: entry.answer });
  const options = Object.entries(mathRubric).sort(([a], [b]) => b - a)
    .map(([mark, name]) => `<option value="${mark}" ${entry.mark === Number(mark) ? 'selected' : ''}>${mark} · ${name}</option>`).join('');
  return `<label class="rubric"><span>Уточнить балл по критериям</span><small class="small">Итог уже рассчитан. При желании укажите балл за ход решения после сравнения с разбором.</small>
    <select id="rubric"><option value="">Автоматический балл · ${automaticMark} из ${task.max}</option>${options}</select>
  </label>`;
}

function renderResult() {
  const session = current();
  const marks = session.tasks.map((task, i) => markTask(subject, task, session.entries[i]));
  const primary = marks.reduce((total, mark) => total + mark, 0);
  const hinted = session.entries.filter((entry) => entry.hint).length;
  const manualMarks = session.entries.filter((entry) => Object.hasOwn(mathRubric, entry.mark)).length;
  const mathCorrect = session.tasks.filter((task, i) => checkedAnswer(task, session.entries[i].answer)).length;
  const score = subject === 'russian' ? toRussianScore(primary - marks.at(-1), marks.at(-1)) : primary;
  const scoreInfo = {
    math: `Верных конечных ответов ${mathCorrect} из 10.${manualMarks ? ` Баллы по критериям учтены в заданиях: ${manualMarks}.` : ' Балл рассчитан автоматически.'}`,
    russian: `Первичные баллы ${primary} из 30. За задание 26 начислено ${marks.at(-1)} из 5.`,
    informatics: `Полностью верных заданий ${marks.filter((mark) => mark === 5).length} из 20.`,
  }[subject];
  const note = {
    math: 'Автоматическая проверка начисляет 10 баллов за верный конечный ответ и 0 за ошибку или пропуск. По программе ход решения оценивается в 0, 1, 3, 5, 7, 8, 9 или 10 баллов. В разборе можно уточнить баллы по этим критериям, и итог пересчитается.',
    russian: 'Задания 1–25 дают по 1 первичному баллу, задание 26 даёт до 5. В PDF указан максимум 30 первичных баллов, а таблица перевода заканчивается на 26. В тренажёре пять баллов за задание 26 при переводе соответствуют одному полному шагу таблицы. Частичный балл даёт соответствующую долю шага. Итог округляется до целого.',
    informatics: 'В программе предусмотрено до 5 баллов за задание. Тренажёр начисляет 5 за полностью верный ответ, в том числе за все верные соответствия или варианты выбора, и 0 в остальных случаях.',
  }[subject];
  app.innerHTML = `<div class="wrap session">
    ${sessionHeading(true)}
    <div class="result-layout">
      <section class="result-card result-overview">
        <h2>Итоговый балл</h2>
        <p class="result-score">${score} <span>из 100</span></p>
        <p>${scoreInfo}</p>
        <p class="small">${session.expired ? 'Время выполнения истекло. ' : ''}Подсказки открыты в ${hinted} из ${session.tasks.length} заданий.</p>
      </section>
      <details class="score-method"><summary>Как начисляются баллы</summary><p>${note}</p></details>
      <div class="result-actions">
        <button class="button secondary" type="button" data-action="home">Выбрать предмет</button>
        <button class="button primary" type="button" data-restart="${subject}">Новый вариант</button>
      </div>
      <section class="result-card result-details">
        <h2>Разбор заданий</h2>
        <div class="result-list">${session.tasks.map((task, index) =>
          `<button class="result-row" type="button" data-review="${index}"><span>${index + 1}. ${escaped(task.topic)}</span>
            <strong>${marks[index]} / ${task.max}</strong></button>`).join('')}</div>
      </section>
    </div>
  </div>`;
}

function renderVisual(visual) {
  if (visual.type === 'chart') {
    const data = visual.values.map((value, index) =>
      visual.labels ? `${visual.labels[index]}:00 — ${value}` : `День ${index + 1}: ${value}`).join('. ');
    return `<div class="visual"><div class="chart-wrap"><canvas class="chart" id="chart" role="img" aria-label="${escaped(visual.units.replace(/\.$/, '') + '. ' + data)}" width="550" height="235">${escaped(data)}</canvas></div></div>`;
  }
  if (visual.type === 'grid') {
    const label = `Клетчатый рисунок. Нижнее основание фигуры занимает ${visual.base} клеток. Нижняя и верхняя точки отличаются по вертикали на ${visual.height} клеток.`;
    return `<div class="visual"><canvas class="grid-drawing" id="grid" role="img" aria-label="${escaped(label)}" width="312" height="192">${escaped(label)}</canvas></div>`;
  }
  if (visual.type === 'table') {
    const rowCell = visual.rowHeaders === false ? 'td' : 'th';
    const scope = rowCell === 'th' ? ' scope="row"' : '';
    return `<div class="visual table-wrap"><table aria-label="${escaped(visual.label ?? 'Фрагмент электронной таблицы')}"><thead><tr>
      ${visual.columns.map((cell) => `<th scope="col">${escaped(cell)}</th>`).join('')}</tr></thead><tbody>
      ${visual.rows.map(([row, ...cells]) => `<tr><${rowCell}${scope}>${escaped(row)}</${rowCell}>${cells.map((cell) => `<td>${escaped(cell)}</td>`).join('')}</tr>`).join('')}
      </tbody></table></div>`;
  }
  return diagramMarkup(visual);
}

function drawChart(visual) {
  const canvas = document.getElementById('chart');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const left = 42;
  const right = 534;
  const bottom = 195;
  const maxValue = visual.maxValue ?? 20;
  const scale = 152 / maxValue;
  const step = (right - left) / visual.values.length;
  const points = visual.values.map((value, index) => [left + (index + 0.5) * step, bottom - value * scale]);
  ctx.fillStyle = '#f3f7f3';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  diagramText(ctx, visual.units, 8, 16, { align: 'left' });
  for (const value of range(11).map((i) => i * maxValue / 10)) {
    const y = bottom - value * scale;
    diagramText(ctx, value, 29, y, { align: 'right', size: 14, weight: 500 });
    diagramPath(ctx, [[left, y], [right, y]], { stroke: diagramLine, width: 1 });
  }
  diagramPath(ctx, [[left, 39], [left, bottom], [right, bottom]], { width: 1.8 });
  if (visual.mode === 'line') {
    diagramPath(ctx, points, { stroke: diagramBlue, width: 3 });
    points.forEach(([x, y]) => diagramCircle(ctx, x, y, 4.3, diagramBlue, '#fff'));
  } else {
    ctx.fillStyle = diagramGreen;
    points.forEach(([x, y]) => ctx.fillRect(x - step * 0.29, y, step * 0.58, bottom - y));
  }
  points.forEach(([x], index) => {
    diagramText(ctx, visual.labels?.[index] ?? index + 1, x, bottom + 14, { size: 14, weight: 500 });
  });
  diagramText(ctx, visual.xLabel ?? 'День', right, 225, { align: 'right', size: 14 });
}

function drawGrid(visual) {
  const ctx = document.getElementById('grid').getContext('2d');
  if (!ctx) return;
  const cell = 24;
  ctx.fillStyle = '#f3f7f3';
  ctx.fillRect(0, 0, 312, 192);
  ctx.strokeStyle = '#cfddd5';
  ctx.lineWidth = 1;
  for (const x of range(14)) {
    ctx.beginPath();
    ctx.moveTo(x * cell, 0);
    ctx.lineTo(x * cell, 192);
    ctx.stroke();
  }
  for (const y of range(9)) {
    ctx.beginPath();
    ctx.moveTo(0, y * cell);
    ctx.lineTo(312, y * cell);
    ctx.stroke();
  }
  const left = 2;
  const floor = 7;
  const top = floor - visual.height;
  const start = left + visual.offset;
  ctx.beginPath();
  ctx.moveTo(left * cell, floor * cell);
  ctx.lineTo((left + visual.base) * cell, floor * cell);
  if (!visual.triangle) ctx.lineTo((start + visual.base) * cell, top * cell);
  ctx.lineTo(start * cell, top * cell);
  ctx.closePath();
  ctx.fillStyle = '#70ad97aa';
  ctx.strokeStyle = '#175948';
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();
}

function updateClock() {
  const session = current();
  if (!session || session.finished) return;
  if (expire(session)) {
    saveSessions();
    document.querySelector('.confirm')?.close();
    renderCurrent(true);
    return;
  }
  const seconds = Math.ceil((session.end - Date.now()) / 1000);
  const clock = document.getElementById('clock');
  clock.textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  document.getElementById('timer').dataset.low = String(seconds < 300);
}

function confirmAction(title, message, buttonText, onConfirm) {
  const dialog = document.createElement('dialog');
  dialog.className = 'confirm';
  dialog.setAttribute('aria-labelledby', 'confirm-title');
  dialog.innerHTML = `<h2 id="confirm-title">${escaped(title)}</h2><p>${escaped(message)}</p>
    <form method="dialog">
      <button type="submit" value="cancel" class="button secondary" autofocus>Отмена</button>
      <button type="submit" value="confirm" class="button primary">${escaped(buttonText)}</button>
    </form>`;
  document.body.append(dialog);
  dialog.addEventListener('close', () => {
    dialog.remove();
    if (dialog.returnValue === 'confirm') onConfirm();
  }, { once: true });
  dialog.showModal();
}

function submit() {
  const session = current();
  const missing = session.tasks.filter((task, i) => !completed(session.entries[i], task)).length;
  const finish = () => {
    session.finished = true;
    saveSessions();
    renderCurrent(true);
  };
  if (!missing) {
    finish();
    return;
  }
  confirmAction('Завершить вариант?', `Осталось заданий без полного ответа: ${missing}. После завершения откроются результаты и решения.`, 'Завершить', finish);
}

app.addEventListener('click', (event) => {
  const button = event.target.closest('button');
  if (!button || button.disabled) return;
  const { open, restart, index, review: reviewIndex, action } = button.dataset;
  if (button.dataset.practice) {
    showPracticeList(button.dataset.practice);
  } else if (button.dataset.practiceIndex != null) {
    startPractice(button.dataset.practiceKey, Number(button.dataset.practiceIndex));
  } else if (action === 'practice-check') {
    practice.checked = true;
    renderPracticeTask();
    document.getElementById('practice-feedback').focus();
  } else if (open) {
    if (sessions[open]) openSubject(open);
    else start(open);
  } else if (restart) {
    if (!sessions[restart].finished) {
      confirmAction('Начать новый вариант?', 'Ответы текущего варианта этого предмета будут удалены.', 'Начать заново', () => start(restart));
    } else start(restart);
  } else if (index != null || reviewIndex != null) {
    if (reviewIndex != null) review = true;
    current().index = Number(reviewIndex ?? index);
    saveSessions();
    renderCurrent(true);
  } else if (action === 'finish') submit();
  else if (action === 'home') showHome(true);
  else if (action === 'result') {
    review = false;
    renderCurrent(true);
  }
});

app.addEventListener('input', ({ target }) => {
  if (practice) {
    if (!practice.checked && updateEntry(practice.task, practice.entry, target)) {
      document.getElementById('practice-check').disabled = !hasAnswer(practice.entry);
    }
    return;
  }
  if (!current()) return;
  const { index, tasks, entries, finished } = current();
  const task = tasks[index];
  const entry = entries[index];
  if (finished) {
    if (target.id === 'rubric') {
      entry.mark = target.value === '' ? null : Number(target.value);
      saveSessions();
    }
    return;
  }
  if (updateEntry(task, entry, target)) {
    saveSessions();
    updateProgress();
  }
});

function updateEntry(task, entry, target) {
  const { field, option, match } = target.dataset;
  if (field) entry[field] = target.value;
  else if (option != null) {
    entry.answer = task.kind === 'choice' ? [task.options[Number(option)]] :
      [...app.querySelectorAll('[data-option]:checked')].map((control) => task.options[Number(control.dataset.option)]);
  } else if (match != null) {
    entry.answer[Number(match)] = target.value;
  } else return false;
  return true;
}

app.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && practice && event.target.dataset.field === 'answer') {
    document.getElementById('practice-check')?.click();
  }
});

document.getElementById('home-link').addEventListener('click', () => showHome(true));
setInterval(updateClock, 500);
showHome();
