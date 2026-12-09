// The bar around one scenario: its name, what to try, the phone width and
// dark theme switches, the scenario's own choice, and what the host receives.
// The editor runs in a frame, so «Телефон 390» is a real 390 px viewport.
import {scenarios} from './list.js';
import {sources} from './documents.js';

const params = new URLSearchParams(location.search);
const entry = scenarios.find((item) => item.id === params.get('s')) ?? scenarios[0];
const state = {s: entry.id, w: params.get('w') === '390' ? '390' : '', theme: params.get('theme') === 'dark' ? 'dark' : '', opt: params.get('opt') ?? entry.choice?.[0]?.[0] ?? ''};
const address = (page, values) => `${page}?${new URLSearchParams(Object.entries(values).filter(([, value]) => value)).toString()}`;
const go = (change) => { location.href = address('play.html', {...state, ...change}); };
const $ = (id) => document.getElementById(id);

document.title = `${entry.title} — сценарий редактора`;
$('title').textContent = `${scenarios.indexOf(entry) + 1}. ${entry.title}`;
$('what').textContent = entry.what;

const log = $('log');
window.standLog = (line) => {
  const item = document.createElement('li');
  item.textContent = `${new Date().toLocaleTimeString('ru-RU')} · ${line}`;
  log.append(item);
  while (log.children.length > 200) log.firstElementChild.remove();
  log.scrollTop = log.scrollHeight;
};

const frame = $('frame');
if (state.w) { frame.style.inlineSize = '390px'; $('width').setAttribute('text', 'Во всю ширину'); $('width').setAttribute('icon-start', 'computer'); }
if (state.theme) { $('theme').setAttribute('text', 'Светлая тема'); $('theme').setAttribute('icon-start', 'light_mode'); }
frame.src = address('frame.html', {s: state.s, theme: state.theme, opt: state.opt});

$('back').addEventListener('click', () => { location.href = address('index.html', {theme: state.theme}); });
$('width').addEventListener('click', () => go({w: state.w ? '' : '390'}));
$('theme').addEventListener('click', () => go({theme: state.theme ? '' : 'dark'}));
$('clear').addEventListener('click', () => log.replaceChildren());
if (entry.reset) {
  $('reset').hidden = false;
  $('reset').addEventListener('click', () => { localStorage.removeItem(`sf-editor-stand:${entry.id}`); window.standLog('сохранённая страница сброшена'); frame.contentWindow.location.reload(); });
}
if (entry.source) { $('source-box').hidden = false; $('source').textContent = sources[entry.source]; }
if (entry.choice) {
  $('choice-row').hidden = false;
  // Made only where a scenario has a choice: a hidden one would stay an unloaded tag.
  const choice = Object.assign(document.createElement('sf-dropdown'), {id: 'choice'});
  choice.setAttribute('label', 'Вариант сценария');
  choice.style.minInlineSize = '22rem';
  $('choice-row').append(choice);
  await customElements.whenDefined('sf-dropdown');
  choice.options = entry.choice.map(([value, text]) => ({value: value || 'none', text}));
  choice.value = state.opt || 'none';
  choice.addEventListener('change', (event) => {
    const picked = event.detail?.value ?? choice.value;
    const value = String(Array.isArray(picked) ? picked[0] ?? '' : picked);
    if ((value === 'none' ? '' : value) !== state.opt) go({opt: value === 'none' ? '' : value});
  });
}
