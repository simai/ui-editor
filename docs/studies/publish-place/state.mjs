// What stands on the site, said from what the document port has answered:
// no store of its own. Pure, so it is checked without a browser.

/**
 * @param {{loaded: boolean, canPublish: boolean, published: ?{revision: string, at?: string}, revision: ?string,
 *   dirty: boolean, busy: boolean, saveFailed: boolean, refusal: string}} facts
 * @returns {{state: string, tone: string, publishable: boolean}}
 */
export function publishState({loaded, canPublish, published, revision, dirty, busy, saveFailed, refusal}) {
  if (!loaded) return {state: 'loading', tone: '', publishable: false};
  if (busy) return {state: 'publishing', tone: '', publishable: false};
  const same = Boolean(published) && !dirty && published.revision === revision;
  if (!canPublish) return {state: same ? 'denied-same' : 'denied', tone: '', publishable: false};
  if (saveFailed) return {state: 'unsaved', tone: 'error', publishable: true};
  if (refusal) return {state: 'refused', tone: 'error', publishable: true};
  if (same) return {state: 'published', tone: '', publishable: false};
  return {state: published ? 'changed' : 'never', tone: '', publishable: true};
}

const LONG = {
  loading: '', publishing: 'Публикуем…', changed: 'Есть неопубликованные изменения', never: 'Ещё не опубликована',
  published: 'Опубликовано {at}', refused: 'Не опубликовано: {reason}', unsaved: 'Не сохранено, публиковать нечего',
  denied: 'Есть неопубликованные изменения. У вас нет права публиковать', 'denied-same': 'Опубликовано {at}. У вас нет права публиковать',
};
const SHORT = {
  loading: '', publishing: 'Публикуем…', changed: 'Есть изменения', never: 'Не опубликована', published: 'Без изменений',
  refused: 'Не опубликовано', unsaved: 'Не сохранено', denied: 'Нет права публиковать', 'denied-same': 'Нет права публиковать',
};

export function stateText(state, {short = false, at = '', reason = ''} = {}) {
  return ((short ? SHORT : LONG)[state] ?? '').replace('{at}', at).replace('{reason}', reason);
}
