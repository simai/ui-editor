// Behaviour prototype of option B of study S2: an operation log on the
// client, addressed by block id. Not the editor: one page, three text
// blocks, a pretend server. What it shows:
// - every edit is one operation {op, id, ...}; the log is kept in the
//   browser (here localStorage; IndexedDB in the real thing) until the
//   server confirms it, so a reload or a crash loses nothing;
// - autosave sends the unconfirmed operations after a pause, against the
//   revision they were made on; the indicator says where they are;
// - typing in one block within a few seconds is one history step;
// - when another author saved first, operations are replayed on the new
//   version by block id: different blocks merge, the same block is a
//   conflict shown on that block (the later writer wins, nothing is lost:
//   the other text stays in the history);
// - the history list rolls the page back to any step, as a new step.

const KEY = 'sf-study-s2';
const PAUSE = 1200;          // autosave after this quiet time
const STEP = 4000;           // typing in one block within this is one step
const START = {
  revision: 1,
  blocks: [
    {id: 'h1', text: 'Летний интенсив'},
    {id: 'p1', text: 'Три недели занятий в малых группах.'},
    {id: 'p2', text: 'Запись открыта до конца месяца.'},
  ],
};

const clone = (value) => JSON.parse(JSON.stringify(value));
const time = (at) => new Date(at).toLocaleTimeString('ru-RU', {hour: '2-digit', minute: '2-digit', second: '2-digit'});
const names = {h1: 'Заголовок', p1: 'Абзац 1', p2: 'Абзац 2'};

// ---- the pretend server: one document, revisions, its own history ----
const server = load('server') ?? {doc: clone(START), history: [{revision: 1, at: Date.now(), by: 'сервер', summary: 'Страница создана'}], offline: false};

function serverSave({base, ops, key}) {
  if (server.offline) return {answer: 'failed', reason: 'offline'};
  if (server.seen?.includes(key)) return {answer: 'applied', revision: server.doc.revision, repeat: true};
  if (base !== server.doc.revision) {
    // What changed since the client's version, as operations (the data
    // standard's changes_since).
    return {answer: 'conflict', revision: server.doc.revision, changes_since: server.history.filter((h) => h.revision > base).flatMap((h) => h.ops ?? [])};
  }
  for (const op of ops) apply(server.doc, op);
  server.doc.revision += 1;
  server.seen = [...(server.seen ?? []).slice(-20), key];
  server.history.unshift({revision: server.doc.revision, at: Date.now(), by: 'вы', summary: summary(ops), ops});
  keep('server', server);
  return {answer: 'applied', revision: server.doc.revision};
}

// ---- the client: the page, the log, the steps ----
const state = load('client') ?? {base: 1, doc: clone(START), log: [], steps: []};

function apply(doc, op) {
  const at = doc.blocks.findIndex((b) => b.id === op.id);
  if (op.op === 'text' && at >= 0) doc.blocks[at].text = op.value;
  if (op.op === 'restore') doc.blocks = clone(op.blocks);
  return at >= 0 || op.op === 'restore';
}

function summary(ops) {
  const ids = [...new Set(ops.filter((o) => o.op === 'text').map((o) => o.id))];
  if (ops.some((o) => o.op === 'restore')) return 'Возврат к шагу';
  return ids.length ? `Текст: ${ids.map((id) => names[id] ?? id).join(', ')}` : 'Правка';
}

function edit(id, value) {
  const before = state.doc.blocks.find((b) => b.id === id)?.text;
  const op = {op: 'text', id, value, before, at: Date.now()};
  apply(state.doc, op);
  // Typing in the same block shortly after: the same operation and step.
  const last = state.log.at(-1);
  if (last && last.op === 'text' && last.id === id && op.at - last.at < STEP) {
    last.value = value; last.at = op.at;
  } else state.log.push(op);
  const step = state.steps[0];
  if (step && step.id === id && op.at - step.at < STEP && !step.saved) {
    step.after = value; step.at = op.at;
  } else state.steps.unshift({id, before, after: value, at: op.at, doc: null});
  state.steps[0].doc = clone(state.doc.blocks);
  state.steps = state.steps.slice(0, 50);
  status('changed');
  keep('client', state);
  schedule();
  drawSide();
}

let timer = null;
let saving = false;
function schedule(after = PAUSE) {
  clearTimeout(timer);
  timer = setTimeout(save, after);
}

async function save() {
  if (saving || !state.log.length) return;
  saving = true;
  status('saving');
  await new Promise((r) => setTimeout(r, 500));
  const ops = clone(state.log);
  const key = state.key ?? (state.key = crypto.randomUUID());
  keep('client', state);
  const answer = serverSave({base: state.base, ops, key});
  saving = false;
  if (answer.answer === 'applied') {
    state.base = answer.revision;
    state.log = state.log.slice(ops.length);
    state.key = null;
    for (const step of state.steps) step.saved = true;
    say(answer.repeat ? 'Повтор того же сохранения: сервер узнал ключ, второй раз не записал' : `Сохранено: версия ${answer.revision}`);
    status(state.log.length ? 'changed' : 'saved');
    if (state.log.length) schedule();
  } else if (answer.answer === 'conflict') {
    rebase(answer);
  } else {
    status('offline');
    say('Нет связи: правки остались в браузере, повтор через несколько секунд');
    schedule(4000);
  }
  keep('client', state);
  drawSide();
}

// Another author saved first: take the server version and replay ours on
// it by block id.
function rebase(answer) {
  const theirs = new Set(answer.changes_since.map((o) => o.id));
  const fresh = clone(server.doc);
  const clashes = [];
  for (const op of state.log) {
    if (op.op === 'text' && theirs.has(op.id)) clashes.push(op.id);
    apply(fresh, op);
  }
  state.doc = {...fresh, revision: undefined};
  state.base = answer.revision;
  state.key = null;
  conflicts = new Set(clashes);
  say(clashes.length
    ? `Другой автор успел раньше. Ваши правки наложены на его версию; в блоке «${clashes.map((id) => names[id]).join('», «')}» правили оба — оставлен ваш текст, его текст есть в истории сервера`
    : 'Другой автор успел раньше, но правил другие блоки: правки слиты без потерь');
  drawPage();
  schedule(300);
}

let conflicts = new Set();

function rollback(index) {
  const step = state.steps[index];
  const target = index + 1 < state.steps.length ? state.steps[index + 1].doc : START.blocks;
  // The page as it was before this step, written as a new step.
  const blocks = clone(step === undefined ? START.blocks : target ?? START.blocks);
  const op = {op: 'restore', blocks, at: Date.now()};
  apply(state.doc, op);
  state.log.push(op);
  state.steps.unshift({id: null, restore: true, at: op.at, doc: clone(blocks)});
  say('Страница возвращена к состоянию до выбранного шага; это тоже шаг — его можно отменить');
  status('changed');
  keep('client', state);
  drawPage();
  schedule();
}

// ---- drawing ----
const $ = (id) => document.getElementById(id);

function status(kind) {
  const words = {changed: 'Изменено, сохраню через секунду', saving: 'Сохраняется…', saved: 'Сохранено', offline: 'Нет связи — правки в браузере'};
  const icons = {changed: 'edit', saving: 'sync', saved: 'cloud_done', offline: 'cloud_off'};
  $('status').dataset.state = kind;
  $('status-text').textContent = words[kind];
  $('status-icon').setAttribute('icon', icons[kind]);
}

function drawPage() {
  const page = $('page');
  page.replaceChildren(...state.doc.blocks.map((block) => {
    const element = document.createElement(block.id === 'h1' ? 'h3' : 'p');
    element.className = 'm-0 study-block';
    element.contentEditable = 'plaintext-only';
    element.dataset.id = block.id;
    element.textContent = block.text;
    if (conflicts.has(block.id)) element.dataset.conflict = '';
    element.addEventListener('input', () => { conflicts.delete(block.id); delete element.dataset.conflict; edit(block.id, element.textContent); });
    return element;
  }));
  drawSide();
}

function drawSide() {
  $('revision').textContent = `Версия на сервере: ${server.doc.revision} · ваша основа: ${state.base} · не отправлено операций: ${state.log.length}`;
  $('ops').textContent = state.log.length ? JSON.stringify(state.log.map(({before, ...op}) => op.op === 'restore' ? {op: 'restore', blocks: op.blocks.length} : op), null, 1) : '— всё отправлено —';
  const list = $('steps');
  list.replaceChildren(...state.steps.slice(0, 12).map((step, index) => {
    const row = document.createElement('li');
    row.className = 'flex items-cross-center gap-1';
    const text = document.createElement('span');
    text.style.flex = '1 1 auto';
    text.textContent = step.restore ? `${time(step.at)} · возврат` : `${time(step.at)} · ${names[step.id]}: «${(step.after ?? '').slice(0, 28)}${(step.after ?? '').length > 28 ? '…' : ''}»${step.saved ? '' : ' · не сохранено'}`;
    const back = document.createElement('sf-button');
    back.setAttribute('text', 'Вернуть до этого');
    back.setAttribute('size', '1/2');
    back.setAttribute('appearance', 'ghost');
    back.addEventListener('click', () => rollback(index));
    row.append(text, back);
    return row;
  }));
  if (!state.steps.length) list.innerHTML = '<li class="color-on-surface-variant">Пока нет шагов: поправьте текст слева</li>';
  $('server-history').replaceChildren(...server.history.slice(0, 8).map((h) => {
    const row = document.createElement('li');
    row.textContent = `версия ${h.revision} · ${time(h.at)} · ${h.by} · ${h.summary}`;
    return row;
  }));
}

function say(text) {
  const row = document.createElement('li');
  row.textContent = `${time(Date.now())} ${text}`;
  $('log').prepend(row);
}

function keep(name, value) { localStorage.setItem(`${KEY}-${name}`, JSON.stringify(value)); }
function load(name) { try { return JSON.parse(localStorage.getItem(`${KEY}-${name}`)); } catch { return null; } }

// ---- the stand's buttons ----
$('offline').addEventListener('click', () => {
  server.offline = !server.offline;
  keep('server', server);
  $('offline').setAttribute('text', server.offline ? 'Вернуть связь' : 'Отключить связь');
  say(server.offline ? 'Связь отключена' : 'Связь вернулась');
  if (!server.offline && state.log.length) schedule(200);
});
$('other').addEventListener('click', () => {
  // Another author edits the second paragraph and saves.
  const op = {op: 'text', id: 'p2', value: 'Запись открыта до 30-го числа. Мест: 12.'};
  apply(server.doc, op);
  server.doc.revision += 1;
  server.history.unshift({revision: server.doc.revision, at: Date.now(), by: 'другой автор', summary: 'Текст: Абзац 2', ops: [op]});
  keep('server', server);
  say('Другой автор поправил «Абзац 2» и сохранил');
  drawSide();
});
$('reload').addEventListener('click', () => location.reload());
$('reset').addEventListener('click', () => {
  localStorage.removeItem(`${KEY}-client`);
  localStorage.removeItem(`${KEY}-server`);
  location.reload();
});

$('offline').setAttribute('text', server.offline ? 'Вернуть связь' : 'Отключить связь');
drawPage();
if (state.log.length) {
  say(`После перезагрузки: ${state.log.length} неотправленных операций найдено в браузере, отправляю`);
  status('changed');
  schedule(600);
} else status('saved');
