const diagramInk = '#173a32';
const diagramGreen = '#237859';
const diagramBlue = '#2563a5';
const diagramLine = '#b8cbc1';

const diagrams = {
  coordinate: { width: 435, height: 270, draw: drawCoordinate },
  geometry: { width: 435, height: 232, draw: drawGeometry },
  solid: { width: 460, height: 237, draw: drawSolid },
  spinner: { width: 320, height: 225, draw: drawSpinner },
  logic: { width: 455, height: 192, draw: drawLogic },
  flow: { width: 455, height: 309, draw: drawFlow },
  network: { width: 430, height: 224, draw: drawNetwork },
};

function diagramMarkup(visual) {
  const diagram = diagrams[visual.type];
  if (!diagram) return '';
  const description = visual.description ?? (visual.type === 'logic'
    ? `A и B идут на вход элемента «${visual.first}». Его выход и C идут в элемент «${visual.second}». Затем сигнал проходит через «НЕ» на выход F.`
    : `Ввод A, B, C. Условие ${visual.condition ?? 'A > B'}. Да: ${visual.yes ?? 'F = A + C'}. Нет: ${visual.no ?? 'F = B − C'}. Вывод F.`);
  return `<div class="visual diagram-frame"><canvas id="task-diagram" class="task-diagram" role="img"
    aria-label="${escaped(description)}" width="${diagram.width}" height="${diagram.height}"
    style="--diagram-width:${diagram.width}px">${escaped(description)}</canvas></div>`;
}

function drawDiagram(visual) {
  const diagram = diagrams[visual.type];
  if (!diagram) return;
  const canvas = document.getElementById('task-diagram');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;
  const ratio = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(diagram.width * ratio);
  canvas.height = Math.round(diagram.height * ratio);
  ctx.scale(canvas.width / diagram.width, canvas.height / diagram.height);
  ctx.fillStyle = '#f3f7f3';
  ctx.fillRect(0, 0, diagram.width, diagram.height);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  diagram.draw(ctx, visual);
}

function diagramText(ctx, value, x, y, options = {}) {
  const { color = diagramInk, align = 'center', size = 16, weight = 650 } = options;
  ctx.fillStyle = color;
  ctx.font = `${weight} ${size}px "Segoe UI", Arial, sans-serif`;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.fillText(value, x, y);
}

function diagramPath(ctx, points, options = {}) {
  const { stroke = diagramInk, fill, width = 2, dashed = false } = options;
  ctx.beginPath();
  points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  if (fill) {
    ctx.closePath();
    ctx.fillStyle = fill;
    ctx.fill();
  }
  ctx.setLineDash(dashed ? [5, 4] : []);
  ctx.lineWidth = width;
  ctx.strokeStyle = stroke;
  ctx.stroke();
  ctx.setLineDash([]);
}

function diagramCircle(ctx, x, y, radius, fill, stroke = diagramInk) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;
  ctx.stroke();
}

function diagramBox(ctx, x, y, width, height, text, rounded = false) {
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, rounded ? height / 2 : 7);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.strokeStyle = diagramGreen;
  ctx.lineWidth = 2;
  ctx.stroke();
  diagramText(ctx, text, x + width / 2, y + height / 2);
}

function diagramArrow(ctx, points, color = diagramInk) {
  diagramPath(ctx, points, { stroke: color });
  const [x, y] = points.at(-1);
  const [previousX, previousY] = points.at(-2);
  const direction = Math.atan2(y - previousY, x - previousX);
  const wings = [-0.52, 0.52].map((arc) =>
    [x - 8 * Math.cos(direction + arc), y - 8 * Math.sin(direction + arc)]);
  diagramPath(ctx, [wings[0], [x, y], wings[1]], { stroke: color });
}

function drawCoordinate(ctx, { points, tangent }) {
  const curve = tangent ? range(61).map((i) => {
    const step = i / 12 - 2.5;
    return [tangent.x + step, tangent.y + tangent.slope * step + tangent.bend * step * step];
  }) : [];
  const domain = [...points.map(([, x, y]) => [x, y]), ...curve, [0, 0]];
  const xMin = Math.floor(Math.min(...domain.map(([x]) => x))) - 1;
  const xMax = Math.ceil(Math.max(...domain.map(([x]) => x))) + 1;
  const yMin = Math.floor(Math.min(...domain.map(([, y]) => y))) - 1;
  const yMax = Math.ceil(Math.max(...domain.map(([, y]) => y))) + 1;
  const horizontal = xMax - xMin;
  const vertical = yMax - yMin;
  const unit = Math.min(29, 355 / horizontal, 206 / vertical);
  const left = (435 - horizontal * unit) / 2;
  const bottom = (270 + vertical * unit) / 2 + 5;
  const px = (x) => left + (x - xMin) * unit;
  const py = (y) => bottom - (y - yMin) * unit;
  for (let x = xMin; x <= xMax; x++) {
    diagramPath(ctx, [[px(x), py(yMin)], [px(x), py(yMax)]], { stroke: diagramLine, width: 0.8 });
    if (x && (unit > 19 || x % 2 === 0)) diagramText(ctx, x, px(x), py(0) + 11, { size: 11, weight: 500 });
  }
  for (let y = yMin; y <= yMax; y++) {
    diagramPath(ctx, [[px(xMin), py(y)], [px(xMax), py(y)]], { stroke: diagramLine, width: 0.8 });
    if (y && (unit > 19 || y % 2 === 0)) diagramText(ctx, y, px(0) - 7, py(y), { align: 'right', size: 11, weight: 500 });
  }
  diagramArrow(ctx, [[px(xMin) - 2, py(0)], [px(xMax) + 8, py(0)]]);
  diagramArrow(ctx, [[px(0), py(yMin) + 2], [px(0), py(yMax) - 8]]);
  diagramText(ctx, 'x', px(xMax) + 18, py(0));
  diagramText(ctx, 'y', px(0) + 12, py(yMax) - 10);
  diagramText(ctx, '0', px(0) - 9, py(0) + 10, { size: 11, weight: 500 });
  if (tangent) {
    diagramPath(ctx, curve.map(([x, y]) => [px(x), py(y)]), { stroke: diagramGreen, width: 3 });
    const tx = (offset) => tangent.x + offset;
    const ty = (offset) => tangent.y + tangent.slope * offset;
    diagramPath(ctx, [-2.45, 2.45].map((step) => [px(tx(step)), py(ty(step))]),
      { stroke: diagramBlue, width: 2.6, dashed: true });
    diagramText(ctx, 'График функции', 12, 12, { align: 'left', size: 14, color: diagramGreen });
    diagramText(ctx, 'Касательная', 423, 12, { align: 'right', size: 14, color: diagramBlue });
  } else {
    diagramPath(ctx, points.map(([, x, y]) => [px(x), py(y)]), { stroke: diagramGreen, width: 3 });
  }
  for (const [name, x, y] of points) {
    diagramCircle(ctx, px(x), py(y), 4, diagramBlue, '#fff');
    diagramText(ctx, name, px(x) + 11, py(y) - 10, { color: diagramBlue });
  }
}

function drawGeometry(ctx, visual) {
  if (visual.shape === 'triangle') {
    diagramPath(ctx, [[110, 191], [302, 191], [110, 47]], { fill: '#ddeee5' });
    diagramCircle(ctx, 158, 143, 48, '#f5fbf7', diagramGreen);
    diagramPath(ctx, [[110, 174], [127, 174], [127, 191]], { width: 1.5 });
    diagramPath(ctx, [[158, 143], [110, 143]], { stroke: diagramBlue, dashed: true });
    diagramText(ctx, `${visual.height} см`, 75, 116);
    diagramText(ctx, `${visual.base} см`, 206, 212);
  } else if (visual.shape === 'trapezoid') {
    const x = (435 - 220 * visual.upper / visual.base) / 2;
    diagramPath(ctx, [[107.5, 179], [327.5, 179], [435 - x, 57], [x, 57]], { fill: '#ddeee5' });
    diagramPath(ctx, [[212, 57], [212, 179]], { stroke: diagramBlue, dashed: true });
    diagramPath(ctx, [[212, 163], [228, 163], [228, 179]], { width: 1.5 });
    diagramText(ctx, `${visual.upper} см`, 217, 36);
    diagramText(ctx, `${visual.base} см`, 217, 200);
    diagramText(ctx, `${visual.height} см`, 238, 119, { align: 'left', color: diagramBlue });
  } else {
    const center = [217, 116];
    const radius = 76;
    const half = visual.arc * Math.PI / 360;
    const angles = [-Math.PI / 2 - half, -Math.PI / 2 + half, Math.PI / 2];
    const point = (angle, distance) => [center[0] + Math.cos(angle) * distance, center[1] + Math.sin(angle) * distance];
    diagramCircle(ctx, ...center, radius, '#f4fbf5');
    const [a, c, b] = angles.map((angle) => point(angle, radius));
    diagramPath(ctx, [a, b, c], { stroke: diagramBlue, width: 2.7 });
    ctx.beginPath();
    ctx.arc(...center, radius, angles[0], angles[1]);
    ctx.strokeStyle = diagramGreen;
    ctx.lineWidth = 5;
    ctx.stroke();
    for (const [i, name] of ['A', 'C', 'B'].entries()) {
      diagramCircle(ctx, ...point(angles[i], radius), 3.4, diagramBlue, '#fff');
      diagramText(ctx, name, ...point(angles[i], radius + 14));
    }
    diagramText(ctx, `${visual.arc}°`, 217, 22, { color: diagramGreen });
  }
}

function boxSketch(ctx, x, y, width, height, depth, filled = false) {
  const rise = depth * 0.68;
  const top = y - height;
  diagramPath(ctx, [[x, top], [x + depth, top - rise], [x + width + depth, top - rise], [x + width, top]],
    { fill: '#ebf7f0' });
  diagramPath(ctx, [[x + width, y], [x + width + depth, y - rise], [x + width + depth, top - rise], [x + width, top]],
    { fill: '#cde8d9' });
  diagramPath(ctx, [[x, y], [x + width, y], [x + width, top], [x, top]], { fill: '#f8fcf8' });
  if (filled) {
    const water = y - height * 0.64;
    diagramPath(ctx, [[x, water], [x + width, water], [x + width, y], [x, y]], { stroke: diagramBlue, fill: '#c1e2f5' });
  }
}

function drawSolid(ctx, { variant, dimensions }) {
  const [a, b] = dimensions;
  if (variant === 'prism') {
    boxSketch(ctx, 117, 178, 144, 107, 59);
    diagramText(ctx, `${a} см`, 189, 199);
    diagramText(ctx, `${b} см`, 307, 179);
    diagramText(ctx, 'h = ?', 371, 107, { color: diagramBlue });
    diagramPath(ctx, [[340, 137], [340, 59]], { stroke: diagramBlue, dashed: true });
  } else if (variant === 'cubes') {
    boxSketch(ctx, 73, 166, 72, 72, 35);
    boxSketch(ctx, 260, 174, 111, 111, 53);
    diagramText(ctx, `${a} см`, 109, 190);
    diagramText(ctx, `в ${b} раза больше`, 316, 200);
  } else {
    boxSketch(ctx, 76, 175, 73, 107, 32, true);
    boxSketch(ctx, 259, 175, 116, 107, 49);
    diagramText(ctx, `${a} см`, 112, 144, { color: diagramBlue });
    diagramText(ctx, 'h = ?', 317, 126, { color: diagramBlue });
    diagramArrow(ctx, [[197, 111], [237, 111]], diagramGreen);
    diagramText(ctx, `сторона в ${b} раза больше`, 317, 201);
  }
}

function drawSpinner(ctx, { sectors }) {
  const center = [160, 109];
  const radius = 91;
  const fills = { А: '#c1ead8', Б: '#d2e5fa', В: '#f6dfba' };
  const size = 2 * Math.PI / sectors.length;
  sectors.forEach((letter, index) => {
    const start = -Math.PI / 2 + index * size;
    const middle = start + size / 2;
    ctx.beginPath();
    ctx.moveTo(...center);
    ctx.arc(...center, radius, start, start + size);
    ctx.closePath();
    ctx.fillStyle = fills[letter];
    ctx.fill();
    ctx.strokeStyle = diagramInk;
    ctx.lineWidth = 1.3;
    ctx.stroke();
    diagramText(ctx, letter, center[0] + 67 * Math.cos(middle), center[1] + 67 * Math.sin(middle));
  });
  diagramCircle(ctx, ...center, 5, diagramInk);
  diagramArrow(ctx, [center, [186, 78]]);
}

function drawLogic(ctx, { first, second }) {
  const input = [['A', 45], ['B', 91], ['C', 153]];
  for (const [label, y] of input) {
    diagramText(ctx, label, 30, y);
    diagramCircle(ctx, 53, y, 4, '#fff');
  }
  diagramBox(ctx, 116, 43, 76, 54, first);
  diagramBox(ctx, 246, 76, 76, 54, second);
  diagramBox(ctx, 355, 84, 59, 42, 'НЕ');
  diagramArrow(ctx, [[58, 45], [80, 45], [80, 57], [116, 57]]);
  diagramArrow(ctx, [[58, 91], [80, 91], [80, 83], [116, 83]]);
  diagramArrow(ctx, [[192, 70], [215, 70], [215, 89], [246, 89]]);
  diagramArrow(ctx, [[58, 153], [218, 153], [218, 116], [246, 116]]);
  diagramArrow(ctx, [[322, 105], [355, 105]]);
  diagramArrow(ctx, [[414, 105], [434, 105]]);
  diagramText(ctx, 'F', 446, 105);
}

function drawFlow(ctx, { condition = 'A > B', yes = 'F = A + C', no = 'F = B − C' }) {
  const center = 227.5;
  diagramBox(ctx, 155.5, 8, 144, 35, 'Ввод A, B, C', true);
  diagramArrow(ctx, [[center, 43], [center, 59]]);
  diagramPath(ctx, [[center, 59], [337.5, 99], [center, 139], [117.5, 99]], { fill: '#e0f1e6', stroke: diagramGreen });
  diagramText(ctx, condition + '?', center, 99);
  diagramArrow(ctx, [[117.5, 99], [106, 99], [106, 164]]);
  diagramArrow(ctx, [[337.5, 99], [349, 99], [349, 164]]);
  diagramText(ctx, 'Да', 83, 127, { size: 15, color: diagramGreen });
  diagramText(ctx, 'Нет', 372, 127, { size: 15, color: diagramBlue });
  diagramBox(ctx, 35, 164, 142, 45, yes);
  diagramBox(ctx, 278, 164, 142, 45, no);
  diagramPath(ctx, [[106, 209], [106, 233], [349, 233], [349, 209]]);
  diagramCircle(ctx, center, 233, 2.5, diagramInk);
  diagramArrow(ctx, [[center, 233], [center, 259]]);
  diagramBox(ctx, 155.5, 259, 144, 36, 'Вывод F', true);
}

function drawNetwork(ctx, { points, edges }) {
  const position = new Map(points.map(([name, x, y]) => [name, [x, y]]));
  for (const [from, to, km] of edges) {
    const a = position.get(from);
    const b = position.get(to);
    diagramPath(ctx, [a, b], { stroke: diagramGreen, width: 2.7 });
    const x = (a[0] + b[0]) / 2;
    const y = (a[1] + b[1]) / 2;
    diagramCircle(ctx, x, y, 14, '#fff', diagramLine);
    diagramText(ctx, km, x, y, { size: 15 });
  }
  for (const [name, x, y] of points) {
    diagramCircle(ctx, x, y, 20, '#dcefe2', diagramGreen);
    diagramText(ctx, name, x, y, { size: 18 });
  }
}
