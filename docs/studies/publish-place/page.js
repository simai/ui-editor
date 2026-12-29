// The page around the live demo: which place, which situation, which screen.
const params = new URLSearchParams(location.search);
const state = {v: params.get('v') ?? '1', s: params.get('s') ?? 'changed', w: params.get('w') === '390' ? '390' : '1440', theme: params.get('theme') === 'dark' ? 'dark' : ''};
const SIZES = {1440: [1440, 800], 390: [390, 760]};
const VARIANTS = {
  1: ['1. Верхняя строка', 'Вариант 1. Кнопка, состояние и история стоят в верхней строке редактора справа. Причина отказа показана полосой над страницей.'],
  2: ['2. Панель настроек', 'Вариант 2. Кнопка стоит вверху панели настроек, какой бы блок ни был выбран. На телефоне выберите блок и откройте его параметры в нижней строке.'],
  3: ['3. Шапка продукта', 'Вариант 3. Кнопка стоит в шапке страницы, которую рисует продукт над редактором. Редактор сообщает ей о состоянии, это видно в списке ниже.'],
  0: ['Как сейчас', 'Так редактор работает сегодня: допишите слово в абзаце и попробуйте опубликовать.'],
};
const SITUATIONS = {changed: 'Есть изменения', first: 'Ещё не публиковали', same: 'Всё опубликовано', refused: 'Сайт откажет', denied: 'Нет права публиковать', offline: 'Нет связи'};
const $ = (id) => document.getElementById(id);
const groups = Object.fromEntries([...document.querySelectorAll('.buttons')].map((group) => [group.dataset.key, group]));

if (!VARIANTS[state.v]) state.v = '1';
if (!SITUATIONS[state.s]) state.s = 'changed';

const log = $('log');
window.demoLog = (line) => {
  const item = document.createElement('li');
  item.textContent = line;
  log.append(item);
  while (log.children.length > 100) log.firstElementChild.remove();
  log.scrollTop = log.scrollHeight;
};

function choice(key, value, text) {
  const button = document.createElement('sf-button');
  button.setAttribute('size', '1/2');
  button.setAttribute('scheme', 'on-surface');
  button.setAttribute('text', text);
  button.addEventListener('click', () => { state[key] = value; show(); });
  groups[key].append(button);
  return () => {
    const on = state[key] === value;
    button.setAttribute('appearance', on ? 'tonal' : 'outline');
    button.toggleAttribute('pressed', on);
  };
}

const marks = [
  ...['1', '2', '3', '0'].map((value) => choice('v', value, VARIANTS[value][0])),
  ...Object.entries(SITUATIONS).map(([value, text]) => choice('s', value, text)),
  choice('w', '1440', 'Компьютер 1440'),
  choice('w', '390', 'Телефон 390'),
];
const theme = document.createElement('sf-button');
for (const [name, value] of [['size', '1/2'], ['scheme', 'on-surface'], ['appearance', 'outline'], ['text', state.theme ? 'Светлая тема' : 'Тёмная тема']]) theme.setAttribute(name, value);
theme.addEventListener('click', () => { location.search = new URLSearchParams({...state, theme: state.theme ? '' : 'dark'}).toString(); });
groups.w.append(theme);

/** The frame is a real 1440 or 390 wide window; a narrower page sees it smaller. */
function fit() {
  const [width, height] = SIZES[state.w];
  const view = $('view');
  const scale = Math.min(1, view.parentElement.clientWidth / width);
  const frame = $('frame');
  frame.width = width;
  frame.height = height;
  frame.style.transform = `scale(${scale})`;
  view.style.inlineSize = `${width * scale}px`;
  view.style.blockSize = `${height * scale}px`;
}

function show() {
  marks.forEach((mark) => mark());
  $('what').textContent = VARIANTS[state.v][1];
  log.replaceChildren();
  fit();
  $('frame').src = `demo.html?${new URLSearchParams({v: state.v, s: state.s, theme: state.theme})}`;
  history.replaceState(null, '', `?${new URLSearchParams(state)}`);
}

addEventListener('resize', fit);
show();
