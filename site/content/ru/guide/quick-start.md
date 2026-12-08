---
description: Редактор страницы на своей странице за пять минут — подключить SIMAI Framework и набор editor, поставить sf-editor, отдать документ и принять изменения.
profile: tutorial
---

# Быстрый старт

Пять минут — и на странице стоит редактор с короткой страницей, а
приложение получает её изменения.

## Перед началом

Нужна страница, которую отдаёт веб-сервер, и место по высоте: редактор
занимает всю высоту, которую ему дал родитель.

## Шаги

1. Подключите стили Core, SIMAI Framework и назовите набор `editor`. Для
   русского интерфейса перед Core стоит строка с русским языком Framework:

   <!-- release:css -->
   ```html
   <link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/css/core.min.css">
   ```
   <!-- /release:css -->

   <!-- release:cdn-ru -->
   ```html
   <script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/lang/ru.js"></script>
   <script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/js/core.min.js" data-sf-sets="editor"></script>
   ```
   <!-- /release:cdn-ru -->

2. Поставьте редактор в блок с высотой. Название страницы и подпись под ним
   редактор показывает в начале своей верхней строки:

   ```html
   <div class="flex flex-col" style="block-size: calc(var(--sf-space-7) * 16)">
     <sf-editor id="editor" class="grow min-h-0" heading="Новая страница" caption="Черновик"></sf-editor>
   </div>
   ```

3. Отдайте редактору документ и слушайте изменения:

   ```js
   await customElements.whenDefined('sf-editor');
   const editor = document.querySelector('#editor');
   editor.document = page;                       // документ страницы
   editor.addEventListener('change', (event) => {
     save(event.detail.document);                // сохраняет приложение
   });
   ```

## Результат

Ниже этот же редактор. Страница — заголовок, два абзаца и две колонки.
Измените текст или добавьте блок: строка под редактором считает блоки в
документе, который пришёл с событием `change`.

:::example {id="guide/quick-start" label="Короткая страница"}
:::

## См. также

- [Документ страницы](/ru/guide/concepts/document/) — из чего состоит `page`.
- [Что делает приложение](/ru/guide/concepts/host/) — что ещё отдать редактору.
- [Сохранить страницу на сервере](/ru/recipes/save-on-server/) — рецепт по шагам.
