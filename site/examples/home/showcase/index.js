// The states of the page editor, one per tab: the whole page with every
// right, the same page for an author who may only write, the page opened
// without editing, and an empty page. The "application" here keeps the page
// in memory: sf-editor stores nothing, after every change it sends `change`
// with the new document, and a real page saves it on its server.
const text = (value, marks) => (marks ? {type: 'text', value, marks} : {type: 'text', value});
const heading = (id, level, value) => ({id, type: 'content.heading', data: {level, content: [text(value)]}});
const paragraph = (id, ...content) => ({id, type: 'content.paragraph', data: {content: content.map((part) => (typeof part === 'string' ? text(part) : part))}});
const area = (id, blocks) => ({id, type: 'layout.area', slots: {default: blocks}});
const section = (id, props, blocks) => ({id, type: 'layout.section', props, slots: {default: blocks}});
const region = (id, name, landmark, blocks) => ({id, type: 'layout.region', props: {name, landmark}, slots: {default: blocks}});

// A page of a pottery studio's site: the template's header and footer and
// three sections of the page itself.
const page = () => ({
  schema: 'simai.composition.document',
  schema_version: 1,
  id: 'studio',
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
                    {
                      id: 'works',
                      type: 'content.list',
                      props: {ordered: false},
                      slots: {
                        items: [
                          {id: 'work-1', type: 'content.list-item', data: {content: [text('Чашку и блюдце на гончарном круге')]}},
                          {id: 'work-2', type: 'content.list-item', data: {content: [text('Вазу ручной лепкой из пластов')]}},
                          {id: 'work-3', type: 'content.list-item', data: {content: [text('Набор тарелок с росписью ангобами')]}},
                        ],
                      },
                    },
                  ]),
                  area('right', [
                    heading('right-title', 2, 'Что входит в цену'),
                    paragraph('price', 'Глина, глазури, два обжига и фартук. Готовые работы забираете через две недели после последнего занятия.'),
                    {
                      id: 'note',
                      type: 'content.alert',
                      props: {status: 'info', appearance: 'flat'},
                      slots: {default: [paragraph('note-text', 'При оплате до 25 декабря — скидка 10 %.')]},
                    },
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
});

const empty = () => ({
  schema: 'simai.composition.document',
  schema_version: 1,
  id: 'new-page',
  profile: 'ui-layout',
  locale: 'ru',
  root: {id: 'root', type: 'layout.page', slots: {default: []}},
});

const theme = {name: 'default', label: 'Тема сайта', defaults: {}};
const SCREENS = {
  page: {document: page, heading: 'Курс для начинающих', caption: 'Страница сайта · черновик'},
  author: {document: page, heading: 'Курс для начинающих', caption: 'Вы пишете текст', rights: {layout: false, template: false, builder: false}},
  readonly: {document: page, heading: 'Курс для начинающих', caption: 'Опубликовано', readonly: true},
  empty: {document: empty, heading: 'Новая страница', caption: 'Страница сайта · черновик'},
};

// An editor starts the first time its tab is shown.
const start = (panel) => {
  const place = panel.querySelector('[data-editor]');
  if (!place || place.firstElementChild) return;
  const screen = SCREENS[panel.dataset.demo];
  const editor = document.createElement('sf-editor');
  editor.setAttribute('heading', screen.heading);
  editor.setAttribute('caption', screen.caption);
  if (screen.readonly) editor.setAttribute('readonly', '');
  place.append(editor);
  customElements.whenDefined('sf-editor').then(() => {
    editor.theme = theme;
    if (screen.rights) editor.rights = screen.rights;
    editor.document = screen.document();
    // The application's part: keep what the editor sends.
    editor.addEventListener('change', (event) => { screen.saved = event.detail.document; });
  });
};
const seen = new IntersectionObserver((entries) => {
  for (const entry of entries) if (entry.isIntersecting) start(entry.target);
});
for (const panel of document.querySelectorAll('[data-demo]')) seen.observe(panel);
