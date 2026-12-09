// The index of the stand: one link per scenario and what to try there.
import {scenarios} from './list.js';

const theme = new URLSearchParams(location.search).get('theme') === 'dark' ? '&theme=dark' : '';
document.getElementById('list').append(...scenarios.map((entry) => {
  const item = document.createElement('li');
  const link = document.createElement('a');
  link.href = `play.html?s=${entry.id}${theme}`;
  link.textContent = entry.title;
  const what = document.createElement('span');
  what.className = 'color-on-surface-variant';
  what.textContent = ` — ${entry.what}`;
  item.append(link, what);
  return item;
}));
