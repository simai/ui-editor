// The page editor with everything an application usually gives it: the page
// with the site template, the theme, the rights, the page's own settings and
// a «Сохранить» button of the application in the editor's bar. The
// "application" keeps the page and its settings in memory.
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

// The application's own button is found before the editor starts: it takes
// the button into its bar when it connects.
const editor = document.querySelector('#reference-editor');
const save = document.querySelector('#reference-save');
const log = document.querySelector('#reference-log');

customElements.whenDefined('sf-editor').then(() => {
  const settings = {
    name: 'Курс для начинающих',
    address: '/courses/beginners',
    status: 'черновик · изменения не опубликованы',
    template: {value: 'main', options: [{value: 'main', text: 'Основной: шапка и подвал'}, {value: 'none', text: 'Без шапки и подвала'}]},
    theme: {label: 'Тема сайта'},
    publish: {note: 'Пока страница не опубликована, посетители видят прошлую версию.'},
    history: {count: 12},
  };
  let draft = null;

  editor.theme = {name: 'default', label: 'Тема сайта', defaults: {}};
  editor.rights = {layout: true, template: true, builder: true};
  editor.pageSettings = settings;
  editor.document = page;

  editor.addEventListener('change', (event) => {
    draft = event.detail.document;
    save.removeAttribute('disabled');
    log.textContent = event.detail.scope === 'template' ? 'Изменён шаблон сайта.' : 'Страница изменена, не сохранена.';
  });
  // The editor keeps no page setting: the application saves it and gives
  // the settings back.
  editor.addEventListener('sf-editor-page-change', (event) => {
    const {key, value} = event.detail;
    if (key === 'template') settings.template = {...settings.template, value};
    else settings[key] = value;
    if (key === 'name') editor.setAttribute('heading', value);
    editor.pageSettings = {...settings};
    log.textContent = `Настройка страницы «${key}» изменена.`;
  });
  editor.addEventListener('sf-editor-page-action', (event) => {
    log.textContent = event.detail.action === 'publish' ? 'Нажато «Опубликовать»: публикует приложение.' : 'Нажато «История»: историю открывает приложение.';
  });
  save.addEventListener('click', () => {
    if (!draft) return;
    draft = null;
    save.setAttribute('disabled', '');
    log.textContent = 'Страница сохранена приложением.';
  });
});
