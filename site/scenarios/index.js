// The index of the stand: one link per scenario and what to try there.
import {scenarios} from './list.js';
import {stand} from './stand.js';

const common = ' Всё работает только в этом браузере: ничего никуда не отправляется. В каждом сценарии сверху есть переключатели «Телефон 390» и «Тёмная тема», внизу — что получает хост.';
const intro = document.getElementById('intro');
intro.textContent = (stand.next
  ? `Новая сборка набора editor (${stand.label}), ещё не выпущенная: три решения владельца от 10.12 — чужие блоки областью с замком, отказ хранилища показывает блок, публикация и история через хранилище. Пара SIMAI Framework ui-8c775096829b. `
  : 'Выпущенный набор editor 1.7.1 (editor-5bce32ecc2bf) на паре SIMAI Framework ui-8c775096829b — той, на которой он выпущен и проверен. ') + common;
const other = document.createElement('a');
other.href = stand.next ? '../scenarios/' : '../scenarios-next/';
other.textContent = stand.next ? 'Те же сценарии на выпуске 1.7.1' : 'Те же сценарии на новой сборке (не выпущена)';
intro.after(other);

const theme = new URLSearchParams(location.search).get('theme') === 'dark' ? '&theme=dark' : '';
document.getElementById('list').append(...scenarios.map((entry) => {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `play.html?s=${entry.id}${theme}`;
  link.textContent = entry.title;
  const what = document.createElement('span');
  what.className = 'color-on-surface-variant';
  what.textContent = ` — ${entry.what}`;
  if (entry.next && !stand.next) what.textContent += ' Смотрите на новой сборке.';
  item.append(link, what);
  return item;
}));
