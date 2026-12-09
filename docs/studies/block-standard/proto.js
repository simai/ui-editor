// A behaviour prototype for the owner's study S1 (2026-12-10): option B of the
// universal block standard. It is not sf-editor and not a component: one
// generic layer reads a block's declaration (which data is text, which is a
// list of items, which is a table) and the marks its renderer leaves in the
// HTML (data-sf-field, data-sf-item, data-sf-table), and from those two alone
// makes any block editable in place. The two blocks below are written as a
// third party would write them: a declaration and a render function, nothing
// about editing.

// ------------------------------------------------------------ the blocks

/** The mail "Steps" block: a heading and a list of steps, each a title and a text. */
const steps = {
  type: 'mail.steps',
  fields: {
    heading: {kind: 'text', label: 'Заголовок', placeholder: 'Заголовок шагов'},
    items: {kind: 'list', label: 'Шаги', min: 1, max: 12, item: {
      title: {kind: 'text', label: 'Шаг', placeholder: 'Что сделать'},
      text: {kind: 'text', label: 'Пояснение', placeholder: 'Пояснение (необязательно)', optional: true},
    }, blank: {title: '', text: ''}},
  },
  render: (data, esc) => `
    <div class="flex flex-col gap-1 p-2 radius-1 bg-surface-container">
      <strong class="text-1" data-sf-field="heading">${esc(data.heading)}</strong>
      <ol class="m-0 flex flex-col gap-1/2" style="padding-inline-start: 1.5rem">
        ${data.items.map((item, i) => `
          <li data-sf-item="items.${i}">
            <b data-sf-field="items.${i}.title">${esc(item.title)}</b>
            <span class="color-on-surface-variant" data-sf-field="items.${i}.text">${esc(item.text)}</span>
          </li>`).join('')}
      </ol>
    </div>`,
};

/** A table: a caption and rows of cells; the first row is the header. */
const table = {
  type: 'content.table',
  fields: {
    caption: {kind: 'text', label: 'Подпись', placeholder: 'Подпись таблицы'},
    rows: {kind: 'table', label: 'Таблица', header: 'first-row', max_rows: 50, max_columns: 8},
  },
  render: (data, esc) => `
    <figure class="m-0 flex flex-col gap-1/2">
      <div style="overflow-x: auto">
        <table data-sf-table="rows" class="proto-table">
          ${data.rows.map((row, r) => `<tr>${row.map((cell, c) => r === 0
            ? `<th data-sf-field="rows.${r}.${c}">${esc(cell)}</th>`
            : `<td data-sf-field="rows.${r}.${c}">${esc(cell)}</td>`).join('')}</tr>`).join('')}
        </table>
      </div>
      <figcaption class="text-1/2 color-on-surface-variant" data-sf-field="caption">${esc(data.caption)}</figcaption>
    </figure>`,
};

const page = [
  {id: 'b1', block: steps, data: {heading: 'Три шага, чтобы начать', items: [
    {title: 'Подтвердите адрес', text: 'по ссылке из письма'},
    {title: 'Заполните профиль', text: 'имя и телефон'},
    {title: 'Запишитесь на занятие', text: 'в расписании'},
  ]}},
  {id: 'b2', block: table, data: {caption: 'Тарифы', rows: [['Тариф', 'Цена', 'Места'], ['Базовый', '990 ₽', '1'], ['Команда', '4 900 ₽', '10']]}},
];

// ------------------------------------------------------------ the generic layer

const esc = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const get = (data, path) => path.split('.').reduce((at, key) => at?.[key], data);
const set = (data, path, value) => {
  const keys = path.split('.');
  const last = keys.pop();
  keys.reduce((at, key) => at[key], data)[last] = value;
};
const log = document.getElementById('log');
const json = document.getElementById('json');
const say = (line) => {
  const item = document.createElement('li');
  item.textContent = line;
  log.prepend(item);
};

/** The declaration of a path: items.2.title -> fields.items.item.title. */
function declared(block, path) {
  let at = {fields: block.fields};
  for (const key of path.split('.')) {
    if (/^\d+$/u.test(key)) continue;
    const field = at.fields?.[key] ?? at.item?.[key];
    if (!field) return null;
    at = field.kind === 'list' ? {...field, fields: field.item} : field;
  }
  return at;
}

function draw(entry, focus) {
  const box = document.querySelector(`[data-block="${entry.id}"]`);
  // The tools may stand inside the block being redrawn: keep them.
  if (box.contains(tools)) document.getElementById('stage').append(tools);
  box.innerHTML = entry.block.render(entry.data, esc);
  for (const element of box.querySelectorAll('[data-sf-field]')) {
    const field = declared(entry.block, element.dataset.sfField) ?? {};
    element.contentEditable = 'plaintext-only';
    element.spellcheck = false;
    element.dataset.placeholder = field.placeholder ?? '';
    element.classList.add('proto-field');
  }
  for (const element of box.querySelectorAll('[data-sf-item]')) element.classList.add('proto-item');
  json.textContent = JSON.stringify(page.map(({id, block, data}) => ({id, type: block.type, data})), null, 2);
  if (focus) {
    const target = box.querySelector(`[data-sf-field="${focus.path}"]`);
    if (target) {
      target.focus();
      const range = document.createRange();
      range.selectNodeContents(target);
      range.collapse(focus.at !== 'start');
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  }
  placeTools();
}

const entryOf = (element) => page.find((entry) => entry.id === element.closest('[data-block]')?.dataset.block);

// Typing: the text goes to the data at its path; the drawn element is the field.
document.addEventListener('input', (event) => {
  const element = event.target.closest?.('[data-sf-field]');
  const entry = element && entryOf(element);
  if (!entry) return;
  set(entry.data, element.dataset.sfField, element.textContent);
  json.textContent = JSON.stringify(page.map(({id, block, data}) => ({id, type: block.type, data})), null, 2);
});

// The list: Enter at the end of an item's title makes the next item; Backspace
// in an empty item removes it. A table: Tab goes to the next cell, Enter in
// the last row adds one.
document.addEventListener('keydown', (event) => {
  const element = event.target.closest?.('[data-sf-field]');
  const entry = element && entryOf(element);
  if (!entry) return;
  const path = element.dataset.sfField;
  const itemPath = element.closest('[data-sf-item]')?.dataset.sfItem;
  const tablePath = element.closest('[data-sf-table]')?.dataset.sfTable;
  if (event.key === 'Enter' && !event.shiftKey) {
    event.preventDefault();
    if (itemPath) return addItem(entry, itemPath, 1);
    if (tablePath) {
      const [, r] = path.split('.').map(Number);
      const rows = get(entry.data, tablePath);
      if (r === rows.length - 1) return addRow(entry, tablePath, r + 1);
      return draw(entry, {path: `${tablePath}.${r + 1}.${path.split('.')[2]}`});
    }
    element.blur();
  }
  if (event.key === 'Backspace' && itemPath && !element.textContent && path.endsWith('.title')) {
    const item = get(entry.data, itemPath);
    if (!item.text) {
      event.preventDefault();
      removeItem(entry, itemPath);
    }
  }
  if (event.key === 'Tab' && tablePath) {
    event.preventDefault();
    const cells = [...element.closest('[data-sf-table]').querySelectorAll('[data-sf-field]')];
    const next = cells[cells.indexOf(element) + (event.shiftKey ? -1 : 1)];
    next?.focus();
  }
});

function listOf(entry, itemPath) {
  const keys = itemPath.split('.');
  const index = Number(keys.pop());
  return {list: get(entry.data, keys.join('.')), listPath: keys.join('.'), index, field: declared(entry.block, keys.join('.'))};
}

function addItem(entry, itemPath, offset) {
  const {list, listPath, index, field} = listOf(entry, itemPath);
  if (list.length >= (field.max ?? Infinity)) return say(`Больше ${field.max} нельзя: так объявил блок`);
  list.splice(index + offset, 0, structuredClone(field.blank));
  say(`${entry.block.type}: новый пункт ${index + offset + 1}`);
  draw(entry, {path: `${listPath}.${index + offset}.title`});
}

function removeItem(entry, itemPath) {
  const {list, listPath, index, field} = listOf(entry, itemPath);
  if (list.length <= (field.min ?? 0)) return say(`Меньше ${field.min} нельзя: так объявил блок`);
  list.splice(index, 1);
  say(`${entry.block.type}: пункт ${index + 1} удалён`);
  draw(entry, {path: `${listPath}.${Math.max(0, index - 1)}.title`});
}

function moveItem(entry, itemPath, delta) {
  const {list, listPath, index} = listOf(entry, itemPath);
  const to = index + delta;
  if (to < 0 || to >= list.length) return;
  list.splice(to, 0, ...list.splice(index, 1));
  say(`${entry.block.type}: пункт ${index + 1} → ${to + 1}`);
  draw(entry, {path: `${listPath}.${to}.title`});
}

function addRow(entry, tablePath, at) {
  const rows = get(entry.data, tablePath);
  const field = declared(entry.block, tablePath);
  if (rows.length >= field.max_rows) return say('Строк больше нельзя');
  rows.splice(at, 0, rows[0].map(() => ''));
  say(`${entry.block.type}: строка ${at + 1} добавлена`);
  draw(entry, {path: `${tablePath}.${at}.0`});
}

function addColumn(entry, tablePath) {
  const rows = get(entry.data, tablePath);
  const field = declared(entry.block, tablePath);
  if (rows[0].length >= field.max_columns) return say('Столбцов больше нельзя');
  for (const row of rows) row.push('');
  say(`${entry.block.type}: столбец ${rows[0].length} добавлен`);
  draw(entry, {path: `${tablePath}.0.${rows[0].length - 1}`});
}

function removeAt(entry, tablePath, kind, index) {
  const rows = get(entry.data, tablePath);
  if (kind === 'row' && rows.length > 2) rows.splice(index, 1);
  else if (kind === 'column' && rows[0].length > 1) for (const row of rows) row.splice(index, 1);
  else return say('Последнюю строку или столбец не убрать');
  say(`${entry.block.type}: ${kind === 'row' ? 'строка' : 'столбец'} ${index + 1} удалён(а)`);
  draw(entry);
}

// ------------------------------------------------------------ tools beside the item in focus

const tools = document.getElementById('tools');
let current = null;

function button(icon, label, run) {
  const element = document.createElement('sf-button-icon');
  element.setAttribute('icon', icon);
  element.setAttribute('label', label);
  element.setAttribute('size', '1/2');
  element.setAttribute('appearance', 'ghost');
  element.addEventListener('mousedown', (event) => event.preventDefault());
  element.addEventListener('click', run);
  return element;
}

function textButton(text, run) {
  const element = document.createElement('sf-button');
  element.setAttribute('text', text);
  element.setAttribute('size', '1/2');
  element.setAttribute('appearance', 'ghost');
  element.setAttribute('scheme', 'on-surface');
  element.addEventListener('mousedown', (event) => event.preventDefault());
  element.addEventListener('click', run);
  return element;
}

function placeTools() {
  tools.replaceChildren();
  tools.hidden = true;
  const element = current && document.querySelector(`[data-block="${current.entry.id}"] [data-sf-field="${current.path}"]`);
  if (!element) return;
  const item = element.closest('[data-sf-item]');
  const table = element.closest('[data-sf-table]');
  const {entry} = current;
  if (item) {
    const path = item.dataset.sfItem;
    tools.append(
      button('arrow_upward', 'Выше', () => moveItem(entry, path, -1)),
      button('arrow_downward', 'Ниже', () => moveItem(entry, path, 1)),
      button('add', 'Пункт после', () => addItem(entry, path, 1)),
      button('delete', 'Удалить пункт', () => removeItem(entry, path)),
    );
  } else if (table) {
    const [, r, c] = current.path.split('.').map(Number);
    const tablePath = table.dataset.sfTable;
    tools.append(
      textButton('+ строка', () => addRow(entry, tablePath, r + 1)),
      textButton('+ столбец', () => addColumn(entry, tablePath)),
      textButton('− строка', () => removeAt(entry, tablePath, 'row', r)),
      textButton('− столбец', () => removeAt(entry, tablePath, 'column', c)),
    );
  } else return;
  // Beside what is being edited: at the end of the item, under the table.
  if (item) item.append(tools);
  else table.parentElement.after(tools);
  tools.hidden = false;
}

document.addEventListener('focusin', (event) => {
  const element = event.target.closest?.('[data-sf-field]');
  current = element ? {entry: entryOf(element), path: element.dataset.sfField} : current;
  placeTools();
});
document.addEventListener('focusout', (event) => {
  if (!event.relatedTarget?.closest?.('#tools')) setTimeout(() => {
    if (!document.activeElement?.closest?.('[data-sf-field], #tools')) {
      current = null;
      placeTools();
    }
  }, 150);
});

for (const entry of page) draw(entry);
document.getElementById('reset').addEventListener('click', () => location.reload());
