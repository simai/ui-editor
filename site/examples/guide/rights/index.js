// An author who may only write: the application gives rights with layout,
// template and builder off. The author types inside the text areas; the rest
// is dimmed and locked, and the lock says why in the application's own words.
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

customElements.whenDefined('sf-editor').then(() => {
  const editor = document.querySelector('#rights-editor');
  editor.theme = {name: 'default', label: 'Тема сайта', defaults: {}};
  editor.rights = {
    layout: false,
    template: false,
    builder: false,
    reasons: {layout: 'Раскладку страницы меняет редактор сайта.', template: 'Шапку и подвал меняет администратор.'},
  };
  editor.document = page;
});
