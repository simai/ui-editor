// The three editors of the review page. Nothing is saved anywhere.
import {documents, sources} from './documents.js';

const text = (value) => ({type: 'text', value});

// A host's own block with a list inside, as a mail block has: the editor
// manifest can describe its title, and has no field kind for the list.
const stepsType = {
  schema: 'simai.composition.type-manifest',
  schema_version: 1,
  type: 'demo.steps',
  version: '1.0.0',
  category: 'content',
  mode: 'leaf',
  profiles: ['structured-content', 'ui-layout'],
  data_schema: {
    type: 'object',
    required: ['heading', 'items'],
    additionalProperties: false,
    properties: {
      heading: {type: 'string', minLength: 1, maxLength: 120},
      items: {type: 'array', maxItems: 12, items: {type: 'object', required: ['title'], additionalProperties: false, properties: {title: {type: 'string', maxLength: 120}, text: {type: 'string', maxLength: 400}}}},
    },
  },
  props_schema: {type: 'object', additionalProperties: false, properties: {}},
  presentation: {views: ['default'], presets: [], modifiers: []},
  slots: {},
  renderer: {kind: 'registered', name: 'demo.steps'},
  assets: [],
  capabilities: ['html'],
  catalogue: {group: 'text', label_key: 'demo.steps.name', keywords: {en: ['steps'], ru: ['шаги']}},
};

const stepsEditor = {
  schema: 'simai.composition.editor-manifest',
  schema_version: 1,
  type: 'demo.steps',
  type_version: '1.0.0',
  fields: [{
    key: 'heading', plane: 'data', target: 'heading', property: {type: 'string', version: 2}, constraints: {min_length: 1, max_length: 120},
    group: 'basic', visibility: 'visible', label_key: 'demo.steps.title', help_key: 'demo.steps.title_help',
    capability_hints: ['composition.data.heading'], permission_hints: ['composition.node.update'], owner: 'demo/steps',
  }],
};

const words = {
  ru: {'demo.steps.name': 'Шаги', 'demo.steps.title': 'Заголовок', 'demo.steps.title_help': 'Строка над списком шагов'},
  en: {'demo.steps.name': 'Steps', 'demo.steps.title': 'Title', 'demo.steps.title_help': 'The line above the steps'},
};

const escapeHtml = (value) => String(value ?? '').replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;');
const drawSteps = ({node}) => `<div data-sf-composition-id="${escapeHtml(node.id)}" class="flex flex-col gap-1 p-2 radius-1 bg-surface-container"><strong>${escapeHtml(node.data?.heading)}</strong><ol class="m-0">${(node.data?.items ?? []).map((item) => `<li><b>${escapeHtml(item.title)}</b>${item.text ? ` — ${escapeHtml(item.text)}` : ''}</li>`).join('')}</ol></div>`;

const letter = {
  schema: 'simai.composition.document',
  schema_version: 1,
  id: 'letter',
  profile: 'ui-layout',
  locale: 'ru',
  root: {id: 'root', type: 'layout.page', slots: {default: [
    {id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [
      {id: 'a1', type: 'layout.area', slots: {default: [
        {id: 'h1', type: 'content.heading', data: {level: 1, content: [text('Как начать')]}},
        {id: 'p1', type: 'content.paragraph', data: {content: [text('Этот абзац — блок Framework: щёлкните и печатайте.')]}},
        {id: 'steps', type: 'demo.steps', data: {heading: 'Три шага', items: [
          {title: 'Зарегистрируйтесь', text: 'по ссылке из письма'},
          {title: 'Заполните профиль', text: 'имя и телефон'},
          {title: 'Запишитесь на занятие', text: 'в расписании'},
        ]}},
      ]}},
    ]}},
  ]}},
};

await customElements.whenDefined('sf-editor');
const failed = (editor, error) => { editor.insertAdjacentHTML('afterend', `<p class="m-0 color-error">Редактор не открыл страницу: ${escapeHtml(error?.message ?? error)}</p>`); };

const list = document.querySelector('#editor-list');
try {
  list.types = [stepsType];
  list.renderers = {'demo.steps': drawSteps};
  list.editorManifests = [stepsEditor];
  list.words = words;
  list.rights = {layout: true, template: false, builder: false};
  list.document = letter;
} catch (error) { failed(list, error); }

for (const [id, key] of [['#editor-docara', 'docara'], ['#editor-table', 'table']]) {
  const editor = document.querySelector(id);
  try {
    editor.rights = {layout: true, template: false, builder: false};
    editor.document = documents[key];
  } catch (error) { failed(editor, error); }
}
document.querySelector('#source-docara').textContent = sources.docara;
