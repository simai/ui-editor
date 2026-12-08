---
description: Как поставить свои кнопки приложения в верхнюю строку SIMAI Editor — места start и actions, размер элементов и метод setSlot.
profile: how_to
---

# Своя кнопка в строке редактора

У редактора одна верхняя строка, и элементы приложения — «Сохранить»,
переключатель языка, список страниц — стоят в ней же, а не во второй строке
над редактором.

## Перед началом

Нужен редактор на странице. Элементы — компоненты SIMAI Framework размера
`1/2`.

## Шаги

1. Поставьте элементы внутрь `sf-editor` и назовите место:

   ```html
   <sf-editor heading="Главная" caption="Страница сайта · черновик">
     <sf-button-icon slot="start" icon="menu" aria-label="Страницы"></sf-button-icon>
     <sf-badge slot="actions" appearance="tonal" size="1/2" text="Без изменений"></sf-badge>
     <sf-button slot="actions" appearance="tonal" size="1/2" icon-start="save" text="Сохранить"></sf-button>
   </sf-editor>
   ```

   `start` — начало строки, перед отменой и повтором; `actions` — конец
   строки, перед справкой, «Результатом» и темой.

2. Элемент, который появился после подключения редактора, ставьте методом:

   ```js
   editor.setSlot('actions', languageSwitch);
   ```

3. Меняйте состояние своих элементов по событиям редактора — например,
   включайте «Сохранить» по `change`.

## Результат

Метка и кнопка «Сохранить» в примере — элементы приложения в месте
`actions`.

:::example {id="guide/host" viewport=desktop label="Элементы приложения в строке редактора"}
:::

## См. также

- [Что делает приложение](/ru/guide/concepts/host/)
- [Внешний вид](/ru/guide/appearance/)
