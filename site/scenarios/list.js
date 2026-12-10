// The scenarios of the stand: one entry per link of the index page.
// `choice` is a list the stand's bar offers for the scenario (the frame gets
// the chosen value as ?opt=).
export const REASONS = [
  ['', 'сохранять как обычно'],
  ['invalid', 'refused · invalid'], ['too-large', 'refused · too-large'], ['structure-mismatch', 'refused · structure-mismatch'],
  ['area-locked', 'refused · area-locked'], ['would-lose', 'refused · would-lose'], ['unknown-language', 'refused · unknown-language'],
  ['missing-translation', 'refused · missing-translation'], ['not-found', 'refused · not-found'], ['access-denied', 'refused · access-denied'],
  ['session-expired', 'refused · session-expired'], ['capability-not-provided', 'refused · capability-not-provided'], ['unknown-intent', 'refused · unknown-intent'],
  ['storage-unavailable', 'unavailable · storage-unavailable'], ['stale-revision', 'conflict · stale-revision'], ['idempotency-conflict', 'conflict · idempotency-conflict'],
  ['host-own-code', 'refused · свой код хоста, которого нет в контракте'],
];

export const scenarios = [
  {id: 'empty', title: 'Пустая страница', what: 'Соберите страницу с нуля: «+» на холсте или кнопка каталога слева вверху, затем текст и колонки.'},
  {id: 'long', title: 'Готовая длинная страница', what: 'Правьте текст, двигайте блоки ручкой и ⌥ со стрелками, удаляйте, возвращайте отменой и повтором.'},
  {id: 'save', title: 'Сохранение и перезагрузка', what: 'Измените страницу, дождитесь «Сохранено» внизу и обновите страницу браузера: правки на месте. «Сбросить сохранённое» возвращает исходную.', reset: true},
  {id: 'starter', title: 'Пустая страница: добавить сверху', what: 'Хранилище отдаёт новую страницу без содержимого. Поставьте курсор в пустую строку, нажмите «+» над ней и добавьте заголовок, абзац или картинку, дождитесь «Сохранено» и обновите страницу. Под редактором строка «сохранено:» перечисляет блоки: новая сборка не сохраняет пустую стартовую строку (p1), выпуск 1.7.2 сохраняет её под добавленным.', reset: true, next: true},
  {id: 'refuse', title: 'Отказ в сохранении', what: 'Выберите ответ хоста в списке, измените текст и смотрите строку внизу редактора: что он говорит человеку. Новая сборка ещё и обводит блок, на который указал хост (здесь — первый абзац).', choice: REASONS, reset: true},
  {id: 'rights', title: 'Права', what: 'Выберите режим: без права на раскладку секции закрыты, текст правится; «только просмотр» не даёт менять ничего.', choice: [['layout-off', 'раскладка запрещена: rights = {layout: false}'], ['readonly', 'только просмотр: readonly'], ['port-reader', 'только просмотр: хранилище не даёт права save']]},
  {id: 'markdown', title: 'Статья из Markdown (как в Docara)', what: 'Статья пришла из Markdown. Три блока Docara, сноска и заметка видны как есть. Результат — в меню «⋮» редактора, Markdown.', source: 'docara'},
  {id: 'mail', title: 'Документ как письмо', what: 'Страница с блоком приложения «Шаги» (свой тип хоста и свой отрисовщик). Отдельного холста письма в 1.7.1 нет — это обычный холст.'},
  {id: 'inline', title: 'Правка одного текста на странице', what: 'Это не редактор, а готовая страница и часть Framework sf-editor-inline: дважды щёлкните по заголовку или абзацу, Enter сохраняет, Esc отменяет.'},
  {id: 'foreign', title: 'Чужие и незнакомые блоки', what: 'На странице блок Docara и блок типа, которого редактор не знает. Новая сборка: они видны областью с замком, двигаются и удаляются, не правятся, сохраняются как были. Выпуск 1.7.1: такую страницу не принимает.', reset: true, next: true},
  {id: 'port', title: 'Публикация и история через хранилище', what: 'Новая сборка: щёлкните по пустому месту рядом со страницей (ни один блок не выбран), откройте «Параметры» — «Опубликовать», «История», «Вернуть», «Опубликовать снова» уходят в хранилище, ответ виден в панели. Выпуск 1.7.1 этого не умеет.', reset: true, next: true, choice: [['publisher', 'может публиковать'], ['reader', 'без права публиковать: rights.publish = false']]},
  {id: 'panel', title: 'Панель страницы: «Опубликовать» и «История»', what: 'Пока ни один блок не выбран, нажмите «Параметры» в верхней строке редактора (на телефоне — «Страница» внизу): откроется панель страницы. Нажмите кнопки и измените поля — под редактором видно событие, которое получает хост.'},
];
