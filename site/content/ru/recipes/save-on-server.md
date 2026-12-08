---
description: Как сохранить страницу из SIMAI Editor на сервере — по событию change со своей кнопкой или через порт хранилища simai.document-port с автосохранением черновика.
profile: how_to
---

# Сохранить страницу на сервере

Редактор отдаёт изменённый документ, а сохраняет его приложение. Есть два
способа; выберите один.

## Перед началом

Нужен редактор на странице ([Быстрый старт](/ru/guide/quick-start/)) и адрес
на сервере, который принимает документ страницы.

## Шаги

1. **Способ первый: своя кнопка.** Запоминайте документ из события `change`
   и отправляйте его по кнопке «Сохранить»:

   ```js
   let draft = null;
   editor.addEventListener('change', (event) => {
     if (event.detail.scope === 'template') return; // шаблон сайта сохраняется отдельно
     draft = event.detail.document;
   });
   saveButton.addEventListener('click', async () => {
     await fetch('/admin/pages/home', {
       method: 'PUT',
       headers: {'Content-Type': 'application/json'},
       body: JSON.stringify({document: draft, revision}),
     });
   });
   ```

2. **Способ второй: порт хранилища.** Отдайте редактору порт — он сам
   загрузит страницу и будет сохранять черновик после каждой правки:

   ```js
   editor.connectPort({
     id: 'simai.document-port',
     capabilities: [],
     send: (intent, payload) => fetch('/admin/storage/home', {
       method: 'POST',
       headers: {'Content-Type': 'application/json'},
       body: JSON.stringify({intent, payload}),
     }).then((response) => response.json()),
   });
   ```

3. На сервере сверяйте версию: если страницу успели изменить, отвечайте
   отказом, а не записывайте поверх. Для порта это ответ `stale-revision`.

## Результат

В примере работает первый способ: измените страницу — метка приложения в
строке редактора скажет «Есть изменения», кнопка «Сохранить» станет
доступной, а строка под редактором назовёт сохранённую версию.

:::example {id="guide/host" viewport=desktop label="Сохранение по кнопке приложения"}
:::

## См. также

- [Хранилище страницы](/ru/guide/concepts/storage/)
- [Связь с сервером](/ru/guide/server/)
