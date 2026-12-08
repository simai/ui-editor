// The application's part. sf-editor keeps nothing: every change is a change
// event with the whole Document. This "application" keeps the last Document
// in memory, shows whether there is something to save in a badge of its own
// in the editor's bar, and "saves" on its own button.
const text = (value, marks) => (marks ? {type: 'text', value, marks} : {type: 'text', value});
const heading = (id, level, value) => ({id, type: 'content.heading', data: {level, content: [text(value)]}});
const paragraph = (id, ...content) => ({id, type: 'content.paragraph', data: {content: content.map((part) => (typeof part === 'string' ? text(part) : part))}});
const area = (id, blocks) => ({id, type: 'layout.area', slots: {default: blocks}});
const section = (id, props, blocks) => ({id, type: 'layout.section', props, slots: {default: blocks}});
const region = (id, name, landmark, blocks) => ({id, type: 'layout.region', props: {name, landmark}, slots: {default: blocks}});

const page = {
  schema: 'simai.composition.document',
  schema_version: 1,
  id: 'course',
  profile: 'ui-layout',
  locale: 'ru',
  root: {
    id: 'regions',
    type: 'layout.regions',
    slots: {
      regions: [
        region('header', 'header', 'banner', [paragraph('brand', text('Гончарная студия «Глина и огонь»', ['strong']))]),
        region('main', 'main', 'main', [
          section('intro', {width: 'normal'}, [
            area('intro-text', [
              heading('title', 1, 'Курс гончарного дела для начинающих'),
              paragraph('lead', 'Восемь занятий по два часа: от первой чашки на круге до глазури и обжига. В группе шесть человек, у каждого свой круг.'),
              paragraph('start', 'Ближайшая группа стартует ', text('14 января', ['strong']), ', занятия по вторникам и четвергам в 19:00.'),
            ]),
          ]),
          section('programme', {width: 'normal'}, [
            {
              id: 'columns',
              type: 'layout.columns',
              props: {columns: {xs: 1, md: 2}},
              slots: {
                columns: [
                  area('left', [
                    heading('left-title', 2, 'Что вы сделаете'),
                    paragraph('works', 'Чашку и блюдце на гончарном круге, вазу ручной лепкой и набор тарелок с росписью.'),
                  ]),
                  area('right', [
                    heading('right-title', 2, 'Что входит в цену'),
                    paragraph('price', 'Глина, глазури, два обжига и фартук. Готовые работы забираете через две недели.'),
                  ]),
                ],
              },
            },
          ]),
        ]),
        region('footer', 'footer', 'contentinfo', [paragraph('address', 'Тверь, ул. Советская, 12 · ежедневно с 10:00 до 21:00')]),
      ],
    },
  },
};

const count = (node) => 1 + Object.values(node.slots ?? {}).flat().reduce((sum, child) => sum + count(child), 0);

// The application's own controls are found before the editor starts: it
// takes them into its bar when it connects.
const editor = document.querySelector('#host-editor');
const state = document.querySelector('#host-state');
const save = document.querySelector('#host-save');
const log = document.querySelector('#host-log');

customElements.whenDefined('sf-editor').then(() => {
  let draft = null;
  let revision = 1;

  editor.theme = {name: 'default', label: 'Тема сайта', defaults: {}};
  editor.rights = {layout: true, template: false, builder: false};
  editor.document = page;

  editor.addEventListener('change', (event) => {
    draft = event.detail.document;
    state.setAttribute('text', 'Есть изменения');
    state.setAttribute('scheme', 'warning');
    save.removeAttribute('disabled');
  });
  editor.addEventListener('sf-editor-select', (event) => {
    const [id] = event.detail.ids;
    if (id) log.textContent = `Выбран блок «${id}».`;
  });
  save.addEventListener('click', () => {
    if (!draft) return;
    revision += 1;
    // A real application sends the Document to its server here.
    log.textContent = `Сохранена версия ${revision}: блоков на странице ${count(draft.root) - 1}.`;
    draft = null;
    state.setAttribute('text', 'Сохранено');
    state.setAttribute('scheme', 'success');
    save.setAttribute('disabled', '');
  });
});
