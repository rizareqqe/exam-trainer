const mathTopics = [
  'Текстовые задачи', 'Графики и диаграммы', 'Клетки и координаты', 'Теория вероятностей',
  'Планиметрия', 'Производная', 'Вычисления и преобразования', 'Стереометрия', 'Уравнения', 'Неравенства',
];

const mathStep = (text, ...formula) => ({ text, formula });
const mathFraction = (numerator, denominator) => ({ kind: 'fraction', numerator, denominator });
const mathPower = (base, exponent) => ({ kind: 'power', base, exponent });
const mathRoot = (value) => ({ kind: 'root', value });
const mathLog = (base, value) => ({ kind: 'log', base, value });

function mathVariant() {
  const generators = [
    [discountTask, distanceTask, mixtureTask],
    [chartTask, trendTask],
    [gridTask, coordinateTask],
    [probabilityTask, diceTask, spinnerTask],
    [triangleTask, circleTask, trapezoidTask],
    [motionTask, extremumTask, tangentTask, tangentGraphTask],
    [expressionTask, logarithmTask, progressionTask],
    [vesselTask, prismTask, cubeTask],
    [trigTask, logEquationTask, radicalEquationTask],
    [exponentialInequalityTask, rationalInequalityTask, logInequalityTask],
  ];
  return generators.map((group, index) => ({
    topic: mathTopics[index], kind: 'number', max: 10, ...pick(group)(),
  }));
}

function discountTask() {
  const product = pick(['тетрадь', 'линейка', 'карандаш', 'блокнот', 'мелки']);
  const price = pick([20, 40, 60, 80, 100]);
  const rate = pick([10, 20, 25, 50]);
  const paid = price * (100 - rate) / 100;
  const money = Math.ceil((paid + 5) / 10) * 10;
  return {
    prompt: `Товар «${product}» стоил ${price} руб. Его цену снизили на ${rate}%. Покупатель протянул кассиру ${money} руб. Сколько рублей сдачи он получит?`,
    answer: money - paid,
    solution: [
      mathStep('Сначала найдём, на сколько рублей снизилась цена. Берём указанную долю от первоначальной цены.',
        `${price} · `, mathFraction(rate, 100), ` = ${price - paid} руб.`),
      mathStep('Вычитаем скидку из первоначальной цены.', `${price} − ${price - paid} = ${paid} руб.`),
      mathStep('Чтобы найти сдачу, вычитаем новую цену из суммы, которую дал покупатель.',
        `${money} − ${paid} = ${money - paid} руб.`),
    ],
  };
}

function distanceTask() {
  const speed = randomInt(3, 5);
  const gap = randomInt(1, 2);
  const hours = randomInt(1, 3);
  const total = (2 * speed + gap) * hours;
  return {
    prompt: `Два туриста одновременно вышли навстречу друг другу из посёлков, расстояние между которыми ${total} км. Второй идёт на ${gap} км/ч быстрее первого. Они встретились через ${hours} ч. Найдите скорость первого туриста в км/ч.`,
    answer: speed,
    solution: [
      mathStep('Туристы идут навстречу, поэтому за час расстояние между ними уменьшается на сумму их скоростей.',
        mathFraction(total, hours), ` = ${2 * speed + gap} км/ч`),
      mathStep(`Пусть скорость первого туриста равна x. Тогда скорость второго равна x + ${gap}. Складываем скорости.`,
        `x + (x + ${gap}) = ${2 * speed + gap}`),
      mathStep(`Собираем слагаемые с x, вычитаем ${gap} и делим обе части на 2.`,
        `2x = ${2 * speed + gap} − ${gap} = ${2 * speed},   x = ${speed}`),
    ],
  };
}

function mixtureTask() {
  const mass = pick([20, 30, 40, 50, 60]);
  const percent = pick([10, 20, 30, 40]);
  return {
    prompt: `Было ${mass} г раствора, содержавшего ${percent}% сахара. В раствор добавили ещё ${mass} г чистой воды. Какой стала концентрация сахара в процентах?`,
    answer: percent / 2,
    solution: [
      mathStep('Концентрация — доля сахара в общей массе раствора. Найдём массу сахара в начале.',
        `${mass} · `, mathFraction(percent, 100), ` = ${mass * percent / 100} г`),
      mathStep('Добавили чистую воду. Масса сахара осталась прежней, а общая масса раствора удвоилась.',
        `${mass} + ${mass} = ${2 * mass} г`),
      mathStep('Доля сахара уменьшилась вдвое. Делим исходный процент на 2.',
        mathFraction(`${percent}%`, 2), ` = ${percent / 2}%`),
    ],
  };
}

function chartTask() {
  const values = range(7).map(() => randomInt(1, 10));
  const threshold = randomInt(3, 8);
  const context = pick([
    ['количество осадков за неделю', 'Осадки, мм', 'осадков выпало', 'мм'],
    ['число посетителей выставки за неделю', 'Посетители, чел.', 'посетителей пришло', 'человек'],
    ['число выполненных заявок за неделю', 'Выполнено заявок', 'заявок выполнили', ''],
  ]);
  const days = values.flatMap((value, index) => value >= threshold ? [index + 1] : []);
  return {
    prompt: `На диаграмме показано ${context[0]}. Определите, в скольких из этих дней ${context[2]} не меньше ${threshold}${context[3] ? ' ' + context[3] : ''}.`,
    answer: days.length,
    solution: [
      mathStep(`На вертикальной оси находим отметку ${threshold}. Сравниваем с ней верхнюю границу каждого столбца.`),
      mathStep(`Слова «не меньше» означают, что столбец может быть выше отметки или ровно на её уровне.`),
      mathStep(days.length ? `Подходят дни ${days.join(', ')}. Количество таких дней — ${days.length}.` : 'Ни один столбец не доходит до отметки. Получается 0 дней.'),
    ],
    visual: { type: 'chart', values, units: context[1], maxValue: 10 },
  };
}

function trendTask() {
  const hours = range(7, 8);
  const values = hours.map(() => randomInt(1, 10));
  const start = randomInt(0, 3);
  const end = randomInt(start + 2, hours.length - 1);
  const period = values.slice(start, end + 1);
  const max = Math.max(...period);
  const min = Math.min(...period);
  const compareRange = pick([true, false]);
  const answer = compareRange ? max - min : values[end] - values[start];
  return {
    prompt: compareRange
      ? `На графике показана температура воздуха. На сколько градусов различаются наибольшая и наименьшая температуры с ${hours[start]}:00 до ${hours[end]}:00 включительно?`
      : `График показывает температуру воздуха. Найдите разность температур в ${hours[end]}:00 и ${hours[start]}:00. Из более позднего показания вычтите раннее.`,
    answer,
    solution: compareRange ? [
      mathStep(`Смотрим на точки между отметками ${hours[start]}:00 и ${hours[end]}:00 включительно. По вертикальной оси считываем их значения.`,
        period.map((temperature) => `${temperature} °C`).join(', ')),
      mathStep(`Самая высокая точка даёт ${max} °C, самая низкая — ${min} °C. Из максимума вычитаем минимум.`,
        `${max} − ${min} = ${answer} °C`),
    ] : [
      mathStep(`Находим на горизонтальной оси ${hours[start]}:00 и ${hours[end]}:00. Поднимаемся до точек графика и читаем их высоту по вертикальной оси.`),
      mathStep(`Раннее показание равно ${values[start]} °C, позднее — ${values[end]} °C. Из позднего вычитаем раннее.`,
        `${values[end]} − ${values[start]} = ${answer} °C`),
    ],
    visual: { type: 'chart', mode: 'line', values, units: 'Температура, °C', xLabel: 'Часы', labels: hours, maxValue: 10 },
  };
}

function gridTask() {
  const base = randomInt(2, 6);
  const offset = randomInt(1, 2);
  const triangle = pick([true, false]);
  const height = triangle ? pick([2, 4]) : randomInt(2, 4);
  const shape = triangle ? 'треугольника' : 'параллелограмма';
  const answer = base * height / (triangle ? 2 : 1);
  return {
    prompt: `Найдите площадь ${shape} на рисунке. Сторона клетки равна 1 см. Ответ дайте в квадратных сантиметрах.`,
    answer,
    solution: [
      mathStep(`Считаем клетки вдоль нижнего основания. Его длина равна ${base} см.`),
      mathStep(`Высоту считаем вертикально от основания до верхней точки. Она равна ${height} см.`),
      mathStep(triangle ? 'Площадь треугольника равна половине произведения основания на высоту.' : 'Площадь параллелограмма равна произведению основания на высоту.',
        'S = ', triangle ? mathFraction(`${base} · ${height}`, 2) : `${base} · ${height}`, ` = ${answer} см²`),
    ],
    visual: { type: 'grid', base, height, offset, triangle },
  };
}

function coordinateTask() {
  const x = randomInt(-4, -1);
  const y = randomInt(-4, -1);
  const k = randomInt(1, 2);
  const [dx, dy] = pick([[3 * k, 4 * k], [4 * k, 3 * k]]);
  const points = [['A', x, y], ['B', x + dx, y + dy]];
  return {
    prompt: 'На координатной плоскости изображён отрезок AB. Найдите его длину. Шаг сетки соответствует одной единице.',
    answer: 5 * k,
    solution: [
      mathStep('Считываем координаты обеих точек по клеткам.', `A(${x}; ${y}),   B(${x + dx}; ${y + dy})`),
      mathStep(`По горизонтали между точками ${dx} клеток, по вертикали — ${dy}. Это катеты прямоугольного треугольника, а AB — его гипотенуза.`),
      mathStep('По теореме Пифагора складываем квадраты катетов и извлекаем корень.',
        'AB = ', mathRoot([mathPower(dx, 2), ' + ', mathPower(dy, 2)]), ' = ', mathRoot(25 * k * k), ` = ${5 * k}`),
    ],
    visual: { type: 'coordinate', points, description: `A(${x}; ${y}), B(${x + dx}; ${y + dy}).` },
  };
}

function probabilityTask() {
  const [numerator, denominator] = pick([[1, 2], [1, 3], [1, 4], [2, 3], [3, 4], [2, 5], [3, 5], [1, 6]]);
  const total = 2 * denominator;
  const blue = 2 * numerator;
  const red = randomInt(1, total - blue - 1);
  const green = total - blue - red;
  return {
    prompt: `В коробке ${blue} синих, ${red} красных и ${green} зелёных карандашей. Из коробки наугад берут один карандаш. Найдите вероятность того, что он окажется синим. Можно записать дробь.`,
    answer: `${numerator}/${denominator}`,
    solution: [
      mathStep('Складываем количество карандашей всех цветов.', `${blue} + ${red} + ${green} = ${total}`),
      mathStep(`Любой карандаш можно вытянуть с одинаковой вероятностью. Благоприятных исходов ${blue}, потому что синих карандашей именно столько.`),
      mathStep('Делим число благоприятных исходов на общее число исходов. Сокращаем дробь на 2.',
        'P = ', mathFraction(blue, total), ' = ', mathFraction(numerator, denominator)),
    ],
  };
}

function diceTask() {
  const divisibility = pick([true, false]);
  const number = divisibility ? randomInt(2, 4) : randomInt(2, 6);
  const outcomes = range(6, 1).filter((face) => divisibility ? face % number === 0 : face >= number);
  const condition = divisibility ? `кратным ${number}` : `не меньше ${number}`;
  return {
    prompt: `Бросили обычный игральный кубик. Найдите вероятность того, что выпавшее число окажется ${condition}. Запишите дробь.`,
    answer: `${outcomes.length}/6`,
    solution: [
      mathStep('У обычного кубика шесть граней. Каждое из чисел от 1 до 6 равновероятно.'),
      mathStep(`Проверяем числа по условию. Подходящие значения: ${outcomes.join(', ')}.`),
      mathStep('Делим количество подходящих значений на количество граней.', 'P = ', mathFraction(outcomes.length, 6)),
    ],
  };
}

function spinnerTask() {
  const total = pick([4, 6, 8]);
  const count = randomInt(1, total - 1);
  const sectors = shuffle(range(total).map((index) => index < count ? 'А' : pick(['Б', 'В'])));
  return {
    prompt: 'Стрелка с равной вероятностью останавливается в любом из секторов круга. Найдите вероятность того, что она укажет на сектор с буквой А. Запишите число или дробь.',
    answer: `${count}/${sectors.length}`,
    solution: [
      mathStep(`Считаем все секторы на рисунке. Их ${total}, и вероятность попадания в каждый одинакова.`),
      mathStep(`Теперь считаем только секторы с буквой А. Их ${count}.`),
      mathStep('Вероятность равна доле подходящих секторов среди всех секторов.', 'P = ', mathFraction(count, total)),
    ],
    visual: { type: 'spinner', sectors, description: 'Секторы по часовой стрелке: ' + sectors.join(', ') + '.' },
  };
}

function triangleTask() {
  const k = randomInt(1, 3);
  return {
    prompt: `Катеты прямоугольного треугольника равны ${3 * k} и ${4 * k} см. Найдите радиус вписанной окружности в сантиметрах.`,
    answer: k,
    solution: [
      mathStep('Находим гипотенузу по теореме Пифагора.', 'c = ', mathRoot([mathPower(3 * k, 2), ' + ', mathPower(4 * k, 2)]), ` = ${5 * k} см`),
      mathStep('Площадь треугольника равна произведению радиуса окружности на полупериметр. Для прямоугольного треугольника площадь также равна половине произведения катетов.',
        'r = ', mathFraction('ab', 'a + b + c'), ' = ', mathFraction('a + b − c', 2)),
      mathStep('Подставляем длины сторон и вычисляем радиус.', 'r = ', mathFraction(`${3 * k} + ${4 * k} − ${5 * k}`, 2), ` = ${k} см`),
    ],
    visual: { type: 'geometry', shape: 'triangle', base: 4 * k, height: 3 * k, description: 'Прямоугольный треугольник с вписанной окружностью.' },
  };
}

function circleTask() {
  const angle = pick([15, 20, 25, 30, 35, 40, 45, 60]);
  return {
    prompt: `Вписанный угол ABC опирается на дугу AC, не содержащую B. Эта дуга равна ${angle * 2}°. Найдите величину угла ABC в градусах.`,
    answer: angle,
    solution: [
      mathStep('Вершина B лежит на окружности, поэтому угол ABC — вписанный. Он опирается на отмеченную дугу от A до C, которая не содержит B.'),
      mathStep('Вписанный угол равен половине градусной меры этой дуги.',
        '∠ABC = ', mathFraction(`${angle * 2}°`, 2), ` = ${angle}°`),
    ],
    visual: { type: 'geometry', shape: 'circle', arc: 2 * angle, description: 'Вершина B лежит на окружности. Выделена дуга AC без точки B.' },
  };
}

function trapezoidTask() {
  const a = randomInt(2, 6);
  const b = a + 2 * randomInt(1, 3);
  const h = randomInt(2, 5);
  const area = (a + b) * h / 2;
  return {
    prompt: `Основания трапеции равны ${a} и ${b} см, высота равна ${h} см. Найдите площадь трапеции в квадратных сантиметрах.`,
    answer: area,
    solution: [
      mathStep('Чтобы найти площадь трапеции, возьмём среднее арифметическое длин двух параллельных оснований.',
        mathFraction(`${a} + ${b}`, 2), ` = ${(a + b) / 2} см`),
      mathStep(`Умножаем полученную полусумму на высоту ${h} см.`,
        `S = ${(a + b) / 2} · ${h} = ${area} см²`),
    ],
    visual: { type: 'geometry', shape: 'trapezoid', upper: a, base: b, height: h, description: 'Трапеция с горизонтальными основаниями и отмеченной высотой.' },
  };
}

function motionTask() {
  const a = randomInt(1, 2);
  const b = pick([2, 4, 6]);
  const c = randomInt(1, 5);
  const t = randomInt(1, 4);
  const target = 2 * a * t + b;
  return {
    prompt: `Координата тела s(t) задана в метрах, время t — в секундах. Через сколько секунд скорость станет равна ${target} м/с?`,
    formula: ['s(t) = ', a === 1 ? '' : a, mathPower('t', 2), ` + ${b}t + ${c}`],
    answer: t,
    solution: [
      mathStep('Скорость — производная координаты по времени. Квадрат даёт слагаемое с t, линейное слагаемое даёт константу, а производная постоянного числа равна нулю.',
        `v(t) = s′(t) = ${2 * a}t + ${b}`),
      mathStep(`Приравниваем скорость к ${target}. Вычитаем ${b} из обеих частей.`,
        `${2 * a}t = ${target} − ${b} = ${target - b}`),
      mathStep('Делим на коэффициент при t и получаем время в секундах.',
        't = ', mathFraction(target - b, 2 * a), ` = ${t}`),
    ],
  };
}

function extremumTask() {
  const h = randomInt(1, 4);
  const k = pick([-4, -3, -2, -1, 1, 2, 3, 4, 5]);
  const a = randomInt(1, 2);
  const end = h + randomInt(1, 3);
  return {
    prompt: `Найдите наименьшее значение функции на отрезке [0; ${end}].`,
    formula: ['f(x) = ', a === 1 ? '' : a, mathPower(`(x − ${h})`, 2), ` ${k < 0 ? '−' : '+'} ${Math.abs(k)}`],
    answer: k,
    solution: [
      mathStep('Находим производную. Она равна нулю, когда скобка равна нулю.',
        `f′(x) = ${2 * a}(x − ${h}),   x = ${h}`),
      mathStep(`Слева от ${h} производная отрицательна, поэтому функция убывает. Справа она положительна, и функция возрастает. Точка x = ${h} находится внутри отрезка [0; ${end}].`),
      mathStep('Подставляем эту точку в исходную функцию. Квадрат становится нулём, остаётся постоянная часть.',
        `f(${h}) = ${k}`),
    ],
  };
}

function tangentTask() {
  const a = randomInt(1, 2);
  const b = randomInt(1, 4);
  const x = randomInt(-2, 2);
  const answer = 2 * a * x + b;
  return {
    prompt: `Найдите угловой коэффициент касательной к графику функции в точке x = ${x}.`,
    formula: ['f(x) = ', a === 1 ? '' : a, mathPower('x', 2), b === 1 ? ' + x' : ` + ${b}x`],
    answer,
    solution: [
      mathStep('Угловой коэффициент касательной равен значению производной в точке касания. Находим производную каждого слагаемого.',
        `f′(x) = ${2 * a}x + ${b}`),
      mathStep(`В производную подставляем x = ${x}.`,
        `f′(${x}) = ${2 * a} · (${x}) + ${b} = ${answer}`),
    ],
  };
}

function tangentGraphTask() {
  const x = randomInt(-2, 2);
  const y = randomInt(-1, 1);
  const slope = pick([-2, -1, 1, 2]);
  const bend = pick([-0.5, 0.5]);
  const points = [['A', x, y], ['B', x + 2, y + 2 * slope]];
  return {
    prompt: 'На рисунке показаны график функции и касательная к нему в точке A. Найдите значение производной в этой точке. Касательная проходит через A и B.',
    answer: slope,
    solution: [
      mathStep('Производная в точке A равна наклону касательной. Для расчёта используем две отмеченные точки на этой прямой.',
        `A(${x}; ${y}),   B(${x + 2}; ${y + 2 * slope})`),
      mathStep(`При переходе от A к B координата x увеличивается на 2. Изменение y равно ${2 * slope}.`),
      mathStep('Делим изменение y на изменение x. Знак показывает, поднимается касательная вправо или опускается.',
        `f′(${x}) = `, mathFraction(2 * slope, 2), ` = ${slope}`),
    ],
    visual: { type: 'coordinate', points, tangent: { x, y, slope, bend },
      description: `Касательная проходит через A(${x}; ${y}) и B(${x + 2}; ${y + 2 * slope}).` },
  };
}

function expressionTask() {
  const a = randomInt(2, 4);
  const x = a + randomInt(1, 4);
  return {
    prompt: `Вычислите значение выражения при x = ${x}.`,
    formula: mathFraction([mathPower('x', 2), ` − ${a * a}`], `x − ${a}`),
    answer: x + a,
    solution: [
      mathStep(`Числитель — разность квадратов, потому что ${a * a} получается при возведении ${a} в квадрат.`,
        mathPower('x', 2), ' − ', mathPower(a, 2), ` = (x − ${a})(x + ${a})`),
      mathStep(`При x = ${x} знаменатель отличен от нуля. Сокращаем общий множитель.`,
        mathFraction(`(x − ${a})(x + ${a})`, `x − ${a}`), ` = x + ${a}`),
      mathStep('Теперь подставляем значение x.', `${x} + ${a} = ${x + a}`),
    ],
  };
}

function logarithmTask() {
  const base = pick([2, 3, 4]);
  const a = randomInt(2, base === 4 ? 2 : 3);
  const b = randomInt(1, 2);
  return {
    prompt: 'Вычислите сумму логарифмов.',
    formula: [mathLog(base, base ** a), ' + ', mathLog(base, base ** b)],
    answer: a + b,
    solution: [
      mathStep(`Логарифм показывает, в какую степень нужно возвести основание ${base}, чтобы получить число под знаком логарифма.`),
      mathStep('Представим оба числа как степени основания.', mathPower(base, a), ` = ${base ** a},   `, mathPower(base, b), ` = ${base ** b}`),
      mathStep('Логарифмы равны найденным показателям степеней. Складываем их.', `${a} + ${b} = ${a + b}`),
    ],
  };
}

function progressionTask() {
  const first = randomInt(1, 6);
  const delta = randomInt(1, 3);
  const n = randomInt(3, 5);
  const last = first + (n - 1) * delta;
  const sum = n * (first + last) / 2;
  const terms = range(n).map((index) => first + index * delta);
  const ordinal = { 3: 'трёх', 4: 'четырёх', 5: 'пяти' }[n];
  return {
    prompt: `Первый член арифметической прогрессии равен ${first}, её разность — ${delta}. Найдите сумму первых ${ordinal} членов.`,
    answer: sum,
    solution: [
      mathStep(`Чтобы получить следующий член, каждый раз прибавляем ${delta}. Выписываем нужные члены.`, terms.join(', ')),
      mathStep('Сумма равна числу членов, умноженному на среднее арифметическое первого и последнего.',
        `S = ${n} · `, mathFraction(`${first} + ${last}`, 2), ` = ${sum}`),
    ],
  };
}

function vesselTask() {
  const k = randomInt(2, 3);
  const height = randomInt(1, 4);
  return {
    prompt: `В прямоугольном сосуде с квадратным основанием вода поднялась на ${height * k * k} см. Всю воду перелили в сосуд, сторона квадратного основания которого в ${k} раза больше. На какой высоте окажется вода? Ответ дайте в сантиметрах.`,
    answer: height,
    solution: [
      mathStep(`Основание — квадрат. Если его сторону увеличить в ${k} раза, обе стороны в формуле площади умножаются на ${k}.`,
        mathPower(k, 2), ` = ${k * k}`),
      mathStep('Объём воды равен площади основания, умноженной на высоту. После переливания объём прежний, поэтому при большей площади высота уменьшается во столько же раз.'),
      mathStep('Делим прежнюю высоту на коэффициент увеличения площади.',
        mathFraction(height * k * k, k * k), ` = ${height} см`),
    ],
    visual: { type: 'solid', variant: 'vessels', dimensions: [height * k * k, k], description: 'Два сосуда с квадратными основаниями. Во втором сторона основания больше.' },
  };
}

function prismTask() {
  const a = randomInt(2, 4);
  const b = randomInt(2, 5);
  const h = randomInt(2, 4);
  const volume = a * b * h;
  return {
    prompt: `Объём прямоугольного параллелепипеда равен ${volume} см³. Стороны его основания равны ${a} и ${b} см. Найдите высоту параллелепипеда в сантиметрах.`,
    answer: h,
    solution: [
      mathStep('Основание — прямоугольник. Его площадь равна произведению двух сторон.',
        `S = ${a} · ${b} = ${a * b} см²`),
      mathStep('Объём равен площади основания, умноженной на высоту. Выражаем высоту и подставляем числа.',
        'h = ', mathFraction('V', 'S'), ' = ', mathFraction(volume, a * b), ` = ${h} см`),
    ],
    visual: { type: 'solid', variant: 'prism', dimensions: [a, b], description: 'Параллелепипед с двумя подписанными рёбрами основания и неизвестной высотой.' },
  };
}

function cubeTask() {
  const a = randomInt(2, 5);
  const k = randomInt(2, 3);
  return {
    prompt: `Ребро первого куба равно ${a} см. Ребро второго куба в ${k} раза больше. Во сколько раз площадь полной поверхности второго куба больше площади поверхности первого?`,
    answer: k * k,
    solution: [
      mathStep(`Сторона каждой грани первого куба равна ${a} см, а второго — ${a * k} см. Площадь каждой квадратной грани равна квадрату стороны.`),
      mathStep('У обоих кубов по шесть граней, поэтому в отношении площадей множитель 6 сокращается.',
        mathFraction([6, ' · ', mathPower(a * k, 2)], [6, ' · ', mathPower(a, 2)]),
        ' = ', mathPower(k, 2), ` = ${k * k}`),
    ],
    visual: { type: 'solid', variant: 'cubes', dimensions: [a, k], description: 'Два куба. Ребро второго больше ребра первого.' },
  };
}

function trigTask() {
  const shift = pick([0, 15, 30, 45]);
  const left = -shift;
  const right = 180 - shift;
  const [factor, rhs, target, a, b] = pick([
    [4, 1, 1, 30, 150],
    [2, 1, mathRoot(2), 45, 135],
    [4, 3, mathRoot(3), 60, 120],
  ]);
  const angle = shift ? `(x + ${shift}°)` : 'x';
  const argument = shift ? 't' : 'x';
  return {
    prompt: `Решите уравнение на отрезке [${left}°; ${right}°]. Запишите корни в градусах через точку с запятой.`,
    formula: [`${factor} · `, mathPower('sin', 2), ` ${angle} = ${rhs}`],
    answer: `${a - shift}; ${b - shift}`,
    accept: [`${b - shift}; ${a - shift}`, `${a - shift}°; ${b - shift}°`, `${b - shift}°; ${a - shift}°`],
    kind: 'text',
    solution: [
      mathStep(shift
        ? `Обозначим x + ${shift}° за t. При x из заданного отрезка t меняется от 0° до 180°. На этом отрезке синус неотрицателен.`
        : 'На отрезке от 0° до 180° синус неотрицателен. Это позволит выбрать знак при извлечении корня.'),
      mathStep(`Делим обе части на ${factor} и извлекаем корень. Берём положительное значение синуса.`,
        mathPower('sin', 2), ` ${argument} = `, mathFraction(rhs, factor),
        `,   sin ${argument} = `, mathFraction(target, 2)),
      mathStep(`По таблице значений синуса первый угол равен ${a}°. Дополнительный до 180° угол имеет такой же синус.`,
        `${argument} = ${a}° или ${argument} = 180° − ${a}° = ${b}°`),
      ...(shift ? [mathStep(`Возвращаемся к переменной x. Из найденных углов вычитаем ${shift}°.`,
        `x = ${a - shift}° или x = ${b - shift}°`)] : []),
    ],
  };
}

function logEquationTask() {
  const base = randomInt(2, 3);
  const h = randomInt(1, 3);
  const gap = randomInt(1, 3);
  const a = h + gap;
  const root = randomInt(1, 3);
  const product = root * (root + gap);
  return {
    prompt: 'Решите уравнение. Запишите корень.',
    formula: [mathLog(base, `x − ${a}`), ' + ', mathLog(base, `x − ${h}`), ' = ', mathLog(base, product)],
    answer: a + root,
    solution: [
      mathStep('Под знаком каждого логарифма должно быть положительное число. Выбираем более строгое из двух ограничений.',
        `x > ${a} и x > ${h}, значит x > ${a}`),
      mathStep('Сумма логарифмов с одинаковым основанием равна логарифму произведения. У равных логарифмов с этим основанием равны аргументы.',
        `(x − ${a})(x − ${h}) = ${product}`),
      mathStep(`Положим t = x − ${a}. Тогда t > 0, а второе выражение x − ${h} равно t + ${gap}.`,
        `t(t + ${gap}) = ${product},   (t − ${root})(t + ${root + gap}) = 0`),
      mathStep(`Из двух корней подходит положительный t = ${root}. Возвращаемся к x и проверяем ограничение.`,
        `x = ${a} + ${root} = ${a + root} > ${a}`),
    ],
  };
}

function radicalEquationTask() {
  const offset = randomInt(1, 4);
  const root = randomInt(2, 5);
  const coefficient = root - 1;
  const answer = offset + root;
  return {
    prompt: 'Решите уравнение с квадратным корнем. Запишите корень уравнения.',
    formula: [mathRoot(coefficient === 1 ? `x − ${offset} + ${root}` : `${coefficient}(x − ${offset}) + ${root}`), ` = x − ${offset}`],
    answer,
    solution: [
      mathStep(`Пусть t = x − ${offset}. Значение квадратного корня неотрицательно, поэтому правая часть t должна быть не меньше нуля.`,
        mathRoot(`${coefficient === 1 ? '' : coefficient}t + ${root}`), ' = t,   t ≥ 0'),
      mathStep('Возводим обе части в квадрат, переносим всё в одну сторону и раскладываем многочлен на множители.',
        mathPower('t', 2), ` − ${coefficient === 1 ? '' : coefficient}t − ${root} = 0,   (t − ${root})(t + 1) = 0`),
      mathStep(`Корень t = −1 отбрасываем. При t = ${root} подстановка в исходное уравнение даёт ${root} с обеих сторон.`,
        `x = ${offset} + ${root} = ${answer}`),
    ],
  };
}

function intervalAnswer(a, b, left = '[', right = ']') {
  const lower = a === '-∞' ? ['-∞', '-inf', '-бесконечность'] : [a];
  const upper = b === '+∞' ? ['+∞', '∞', '+inf', 'inf', '+бесконечность'] : [b];
  return {
    kind: 'text', answer: `${left}${a}; ${b}${right}`,
    accept: lower.flatMap((start) => upper.flatMap((end) => [';', ','].map((separator) =>
      `${left}${start}${separator}${end}${right}`))),
  };
}

function exponentialInequalityTask() {
  const base = randomInt(2, 3);
  const first = randomInt(0, 1);
  const last = randomInt(first + 1, base === 2 ? 3 : 2);
  const a = base ** first;
  const b = base ** last;
  return {
    prompt: 'Решите показательное неравенство. Запишите промежуток в формате [a; b].',
    formula: [mathPower(base, '2x'), ` − ${a + b} · `, mathPower(base, 'x'), ` + ${a * b} ≤ 0`],
    ...intervalAnswer(first, last),
    solution: [
      mathStep('Степень с показателем 2x — это квадрат степени с показателем x. Заменяем эту степень на положительную переменную t.',
        't = ', mathPower(base, 'x'), ' > 0,   ', mathPower('t', 2), ` − ${a + b}t + ${a * b} ≤ 0`),
      mathStep(`Числа ${a} и ${b} дают нужные сумму и произведение. Раскладываем многочлен на множители. Между корнями множители разных знаков, а в самих корнях произведение равно нулю.`,
        `(t − ${a})(t − ${b}) ≤ 0,   ${a} ≤ t ≤ ${b}`),
      mathStep(`Возвращаемся к x. Основание ${base} больше 1, поэтому функция возрастает. Сравниваем показатели степеней.`,
        mathPower(base, first), ' ≤ ', mathPower(base, 'x'), ' ≤ ', mathPower(base, last), `,   ${first} ≤ x ≤ ${last}`),
    ],
  };
}

function rationalInequalityTask() {
  const a = randomInt(1, 4);
  const b = a + randomInt(1, 4);
  return {
    prompt: 'Решите неравенство. Запишите промежуток в формате [a; b).',
    formula: [mathFraction(`x − ${a}`, `x − ${b}`), ' ≤ 0'],
    ...intervalAnswer(a, b, '[', ')'),
    solution: [
      mathStep(`Отмечаем две точки. При x = ${a} числитель равен нулю. При x = ${b} знаменатель равен нулю, поэтому это значение исключаем.`),
      mathStep(`Слева от ${a} оба выражения отрицательны. Между ${a} и ${b} числитель положителен, знаменатель отрицателен. Правее ${b} оба выражения положительны. Значит, дробь отрицательна только между отмеченными точками.`),
      mathStep(`Знак ≤ разрешает нуль числителя. Берём левый конец ${a} и исключаем правый конец ${b}.`,
        `x ∈ [${a}; ${b})`),
    ],
  };
}

function logInequalityTask() {
  const base = randomInt(2, 3);
  const a = randomInt(1, 4);
  const exponent = randomInt(1, 2);
  const b = a + base ** exponent;
  return {
    prompt: 'Решите логарифмическое неравенство. Запишите промежуток в формате [a; +∞).',
    formula: [mathLog(base, `x − ${a}`), ` ≥ ${exponent}`],
    ...intervalAnswer(b, '+∞', '[', ')'),
    solution: [
      mathStep('Сначала находим область допустимых значений. Под знаком логарифма должно быть положительное число.',
        `x − ${a} > 0,   x > ${a}`),
      mathStep(`Основание ${base} больше 1, поэтому логарифм возрастает. Сравниваем аргументы, сохраняя направление неравенства.`,
        `x − ${a} ≥ `, mathPower(base, exponent), ` = ${b - a}`),
      mathStep(`Прибавляем ${a} к обеим частям. Все полученные значения удовлетворяют условию x > ${a}.`,
        `x ≥ ${b},   x ∈ [${b}; +∞)`),
    ],
  };
}
