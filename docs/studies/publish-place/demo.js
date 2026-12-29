// Three places for «Опубликовать», each over the released sf-editor 1.17.0.
// A study: it reads the editor's inner session, as a product page must not.
import {page, storage} from './storage.js';
import {publishState, stateText} from './state.mjs';

const params = new URLSearchParams(location.search);
const variant = ['0', '1', '2', '3'].includes(params.get('v')) ? params.get('v') : '1';
const say = (line) => { try { window.parent.demoLog?.(line); } catch { /* opened alone */ } };
const stage = document.querySelector('#stage');
document.body.dataset.variant = variant;

/** The state, History and Publish: the same three parts in every place. */
function place(kind, size) {
  const root = document.createElement('div');
  root.className = `place place-${kind}`;
  root.innerHTML = `<span class="place-text text-1/2 color-on-surface-variant"></span>
    <sf-button-icon size="${size}" appearance="ghost" scheme="on-surface-variant" icon="history" aria-label="История" title="История"></sf-button-icon>
    <sf-button size="${size}" scheme="primary" text="Опубликовать"></sf-button>`;
  const part = {root, text: root.querySelector('.place-text'), button: root.querySelector('sf-button'), short: kind === 'bar'};
  part.button.addEventListener('click', () => publish());
  root.querySelector('sf-button-icon').addEventListener('click', () => openHistory());
  return part;
}

let part = null;
let editor = null;
let busy = false;
let refusal = '';
let refusedAt = '';
let shown = '';

// The host's part is inside before the editor stands on the page: slots are taken once.
editor = Object.assign(document.createElement('sf-editor'), {id: 'editor', className: 'grow min-h-0'});
editor.setAttribute('caption', 'База знаний');
if (variant !== '3') editor.setAttribute('heading', 'Как вернуть товар');

if (variant === '1') {
  part = place('bar', '1/2');
  part.root.slot = 'actions';
  editor.append(part.root);
}
if (variant === '2') part = place('head', '1/2');
if (variant === '3') {
  part = place('host', '1');
  // The host's own header: not the editor's, drawn by the product.
  const header = document.createElement('header');
  header.className = 'flex flex-wrap items-center gap-1 p-1 bg-surface-container';
  header.innerHTML = '<div class="flex flex-col grow min-w-0"><span class="text-1/2 color-on-surface-variant">База знаний / Покупателям</span><strong class="text-1">Как вернуть товар</strong></div>';
  part.root.classList.add('flex-wrap');
  header.append(part.root);
  stage.append(header);
}
stage.append(editor);

await customElements.whenDefined('sf-editor');
editor.rights = {layout: true, template: false, builder: false};
editor.connectPort(storage(params.get('s') ?? 'changed', say));
window.editor = editor;

const session = () => editor.documentSession;
const FAILED = ['refused', 'conflict', 'unavailable', 'failed'];
const facts = () => {
  const from = session();
  return {
    loaded: Boolean(from?.element), canPublish: Boolean(from?.canPublish), published: from?.published ?? null, revision: from?.revision ?? null,
    dirty: Boolean(from?.pending || from?.flight), busy, saveFailed: FAILED.includes(from?.state), refusal,
  };
};

function draw() {
  if (!part) return;
  // A refusal stands until the page changes.
  if (refusal && (session()?.pending || session()?.revision !== refusedAt)) refusal = '';
  const now = publishState(facts());
  const at = editor.portTime(session()?.published?.at);
  const text = stateText(now.state, {short: part.short, at, reason: refusal});
  const key = JSON.stringify([now, text]);
  if (key !== shown) {
    shown = key;
    part.text.textContent = text;
    part.text.title = part.short ? stateText(now.state, {at, reason: refusal}) : '';
    part.text.dataset.tone = now.tone;
    part.button.hidden = now.state.startsWith('denied');
    part.button.style.display = part.button.hidden ? 'none' : '';
    part.button.toggleAttribute('loading', now.state === 'publishing');
    part.button.setAttribute('appearance', now.state === 'published' ? 'tonal' : 'default');
    part.button.setAttribute('text', now.state === 'published' ? 'Опубликовано' : 'Опубликовать');
    // Variant 3 lives on this event: the header would draw itself from it.
    if (variant === '3') say(`Событие странице продукта: ${now.state}`);
  }
  if (variant === '1') strip(now.state === 'refused' ? stateText('refused', {reason: refusal}) : '');
  if (variant === '2') keepInPanel();
}

/** Variant 1: the reason of a refusal in the editor's own strip over the page. */
function strip(text) {
  let line = editor.querySelector('.place-strip');
  if (!text) { line?.remove(); return; }
  if (!line) {
    line = document.createElement('div');
    line.className = 'place-strip sf-editor-conflict sf-editor-refused';
    line.innerHTML = '<sf-icon icon="error" size="1/2" aria-hidden="true"></sf-icon><p class="sf-editor-conflict-text"></p>';
    editor.querySelector('.sf-editor-stage')?.prepend(line);
  }
  const words = line.querySelector('p');
  if (words.textContent !== text) words.textContent = text;
}

/** Variant 2: the head of whatever settings panel is drawn now, docked or in a drawer. */
function keepInPanel() {
  const panel = document.querySelector('.sf-editor-right');
  if (panel && panel.firstElementChild !== part.root) panel.prepend(part.root);
}

const frame = () => new Promise((resolve) => { requestAnimationFrame(() => resolve()); });

async function publish() {
  if (busy) return;
  editor.finishSession();
  await frame();
  await frame();
  if (publishState(facts()).state === 'published') { editor.say('Новых изменений нет'); return; }
  busy = true;
  refusal = '';
  draw();
  // What is typed is saved first, and a save on its way is waited for.
  for (let turn = 0; turn < 100 && !session().settled && !FAILED.includes(session().state); turn += 1) {
    if (session().pending && !session().flight) await session().save();
    else await new Promise((resolve) => { setTimeout(resolve, 100); });
  }
  if (session().settled) {
    const answer = await editor.pageAction('publish');
    if (answer?.answer !== 'applied') {
      refusal = editor.portAnswerText(answer, 'reason-publish-denied').replace(/^Не выполнено: /u, '') || 'хранилище отказало';
      refusedAt = session().revision;
    }
  } else editor.say(editor.saveStatus()?.text ?? '', {tone: 'error'});
  busy = false;
  draw();
}

/** The history stays where it is today, in the page's panel: the button brings the person there. */
function openHistory() {
  editor.choose(null);
  if (editor.layout !== 'wide') editor.openPanel('right');
  else if (editor.closedPanels?.right) editor.togglePanels('right');
  editor.pageAction('history');
}

// A phone's keyboard can push the window up (iOS): the row follows the part that is seen.
if (variant === '1' && window.visualViewport) {
  const follow = () => {
    const top = editor.querySelector('.sf-editor-top');
    if (top) top.style.transform = editor.layout === 'phone' && visualViewport.offsetTop > 0 ? `translateY(${visualViewport.offsetTop}px)` : '';
  };
  for (const name of ['resize', 'scroll']) visualViewport.addEventListener(name, follow);
}

// Presses from the first change to the publication, for the page around.
let presses = 0;
let counting = false;
addEventListener('pointerdown', () => { if (counting) presses += 1; }, true);
addEventListener('keydown', (event) => { if (counting && ['Escape', 'Enter', ' ', 'Tab'].includes(event.key) && !event.target.closest?.('[contenteditable]:not([contenteditable="false"])') || counting && event.key === 'Escape') presses += 1; }, true);
editor.addEventListener('input', () => { presses = 0; counting = true; }, true);
let live = null;
setInterval(() => {
  draw();
  const id = session()?.published?.id ?? null;
  if (live !== null && id !== live && counting) { say(`После последней набранной буквы до публикации: действий ${presses}`); counting = false; }
  if (session()?.element) live = id ?? '';
}, 150);
