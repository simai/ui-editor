// A storage for the demo: simai.document-port with publish and history, one
// page kept in this tab's memory (a reload starts again). Nothing is sent.
const copy = (value) => JSON.parse(JSON.stringify(value));
const wait = (ms) => new Promise((resolve) => { setTimeout(resolve, ms); });
const text = (value) => [{type: 'text', value}];

const paragraph = (id, value) => ({id, type: 'content.paragraph', data: {content: text(value)}});
export const page = () => ({
  schema: 'simai.composition.document', schema_version: 1, profile: 'ui-layout', locale: 'ru', id: 'delivery',
  root: {id: 'root', type: 'layout.page', slots: {default: [{id: 's1', type: 'layout.section', props: {width: 'normal'}, slots: {default: [{id: 'a1', type: 'layout.area', slots: {default: [
    {id: 'h1', type: 'content.heading', data: {level: 1, content: text('Как вернуть товар')}},
    paragraph('p1', 'Вернуть товар можно в течение четырнадцати дней после покупки.'),
    paragraph('p2', 'Измените этот абзац и опубликуйте страницу.'),
    {id: 'h2', type: 'content.heading', data: {level: 2, content: text('Что понадобится')}},
    paragraph('p3', 'Чек или номер заказа. Коробка не обязательна.'),
  ]}}]}}]}},
});

/** The situations of the demo: where the page stands when it opens, and what the storage answers. */
export const situations = {
  changed: {published: '1'},
  first: {published: null},
  same: {published: '2'},
  refused: {published: '1', refuse: 'missing-translation'},
  denied: {published: '1', publish: false},
  offline: {published: '1', offline: true},
};

export function storage(name, say) {
  const situation = situations[name] ?? situations.changed;
  const ago = (minutes) => new Date(Date.now() - minutes * 60000).toISOString();
  const old = {1: {ru: page()}, 2: {ru: page()}};
  old[1].ru.root.slots.default[0].slots.default[0].slots.default.pop();
  let revision = '2';
  let drafts = [{revision: '2', at: ago(20), languages: ['ru'], author: 'Вы'}, {revision: '1', at: ago(1500), languages: ['ru'], author: 'Вы'}];
  let publications = situation.published ? [{id: 'p1', revision: situation.published, state: 'published', at: ago(situation.published === '2' ? 15 : 1440), languages: ['ru'], author: 'Вы'}] : [];
  const live = () => publications.find((entry) => entry.state === 'published') ?? null;
  const current = () => ({revision, languages: ['ru'], values: copy(old[revision])});
  const draft = (values, extra = {}) => {
    revision = String(Number(revision) + 1);
    old[revision] = copy(values);
    drafts = [{revision, at: new Date().toISOString(), languages: ['ru'], author: 'Вы', ...extra}, ...drafts];
  };
  const publish = (from, extra = {}) => {
    const publication = {id: `p${publications.length + 1}`, revision: from, state: 'published', at: new Date().toISOString(), languages: ['ru'], author: 'Вы', ...extra};
    publications = [publication, ...publications.map((entry) => ({...entry, state: 'superseded'}))];
    return publication;
  };
  const refused = (intent, reason) => { say(`Хранилище отказало: ${intent}, ${reason}`); return {answer: 'refused', reason}; };
  const conflict = (reason) => ({answer: 'conflict', reason, current_revision: revision, current: current()});
  const rights = {save: true, publish: situation.publish !== false};

  return {
    id: 'simai.document-port', capabilities: ['publish', 'history'],
    async send(intent, payload = {}) {
      if (intent === 'document.load') return {answer: 'applied', data: {target: {level: 'page', ref: 'demo:return'}, ...current(), rights, limits: {max_nodes: 2000, max_bytes: 1048576}, published: live()}};
      if (intent === 'history.list') return {answer: 'applied', data: {drafts: copy(drafts).slice(0, payload.limit ?? 20), publications: copy(publications), more: {drafts: false, publications: false}}};
      if (intent === 'document.save') {
        await wait(400);
        if (situation.offline) { say('Нет связи: черновик не сохранён'); return {answer: 'unavailable', reason: 'storage-unavailable', retry_after: 30}; }
        if (payload.expected_revision !== revision) return conflict('stale-revision');
        draft({...old[revision], ...copy(payload.values)});
        say(`Сохранён черновик, версия ${revision}`);
        return {answer: 'applied', data: {revision}};
      }
      if (intent === 'document.restore') {
        if (payload.expected_revision !== revision) return conflict('stale-revision');
        if (!old[payload.revision]) return refused(intent, 'not-found');
        draft(old[payload.revision], {restored_from: payload.revision});
        say(`Возвращён черновик ${payload.revision}, теперь версия ${revision}`);
        return {answer: 'applied', data: {revision, values: copy(old[revision])}};
      }
      if (intent === 'document.publish' || intent === 'document.rollback') {
        await wait(1200);
        if (!rights.publish) return refused(intent, 'access-denied');
        if (situation.refuse) return refused(intent, situation.refuse);
        if ((live()?.id ?? null) !== payload.expected_published) return conflict('environment-changed');
        if (intent === 'document.publish' && payload.revision !== revision) return conflict('stale-revision');
        const earlier = intent === 'document.rollback' ? publications.find((entry) => entry.id === payload.publication) : null;
        if (intent === 'document.rollback' && !earlier) return refused(intent, 'not-found');
        const publication = publish(earlier?.revision ?? payload.revision, earlier ? {from: earlier.id} : {});
        say(`Опубликована версия ${publication.revision}`);
        return {answer: 'applied', data: {publication}};
      }
      return refused(intent, 'unknown-intent');
    },
  };
}
