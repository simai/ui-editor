---
description: Как подключить SIMAI Editor одной строкой, из npm или из своей копии; русский язык интерфейса, версии, совместимость с SIMAI Framework и лицензия.
profile: article
---

# Подключение

Страница подключает SIMAI Framework и называет наборы, которые использует.
Loader сам находит набор, загружает его правила и подгружает редактор и
компоненты Framework, из которых он собран.

## Одна строка

<!-- release:cdn -->
```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/js/core.min.js" data-sf-sets="editor"></script>
```
<!-- /release:cdn -->

Стили Core страница подключает сама, в `<head>`: Loader загружает стили
компонентов, а переменные темы и системные классы лежат в файле Core. Без
него редактор работает, но рисуется без оформления.

<!-- release:css -->
```html
<link rel="stylesheet" href="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/css/core.min.css">
```
<!-- /release:css -->

Атрибут `data-sf-sets` перечисляет наборы через пробел. Конкретную версию
набора задают через `@`: `data-sf-sets="editor@<версия>"`. Без версии Loader
выбирает по общему индексу совместимости самый новый выпуск набора, который
подходит к подключённому Core.

Набор опубликован в npm как `@simai-studio/editor`; Loader берёт его с
jsDelivr.

<!-- release:compat -->
Версия 1.7.0 (выпуск `editor-dd821b37ecdb`) собрана над выпуском SIMAI Framework `ui-1528362d8563` (npm `@simai-studio/ui@5.20261204.638`) и работает с `core.runtime` 1.43.0 или новее.
<!-- /release:compat -->

Ссылка на выпуск закрепляет Core и набор вместе:

<!-- release:cdn-pinned -->
```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/js/core.min.js" data-sf-sets="editor@1.7.0"></script>
```
<!-- /release:cdn-pinned -->

## Русский язык интерфейса

Свои слова редактор несёт в сборке на русском и английском. Названия типов
блоков, разделов библиотеки и параметров он берёт у SIMAI Framework, а
Framework держит русский отдельным файлом. Страница с русским интерфейсом
подключает его одной строкой перед Core:

<!-- release:cdn-ru -->
```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/lang/ru.js"></script>
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/js/core.min.js" data-sf-sets="editor"></script>
```
<!-- /release:cdn-ru -->

Без этой строки Core сам запросит нужные русские части; если сервер их не
раздаёт, эти слова будут английскими.

## Из npm

<!-- release:npm -->
```bash
npm install @simai-studio/editor@1.7.0 @simai-studio/ui@5.20261204.638
```
<!-- /release:npm -->

В пакете набора лежит готовая сборка: папка `dist/smart/` с `rule.js` и
папкой компонента.

## Из своей копии

Если страница раздаёт сборку набора сама — со своего сервера или из своей
сборки сайта, — она указывает адрес до запуска Core:

<!-- release:boot -->
```html
<script>
  window.SF_BOOT_CONFIG = {
    packages: {
      editor: {base: '/assets/ui-editor/smart', version: '1.7.0'}
    }
  };
</script>
<script src="/assets/ui/distr/core/js/core.min.js"></script>
```
<!-- /release:boot -->

`base` — папка `smart/` сборки набора. Этот сайт подключает набор именно
так, из своей сборки.

## Что показывает сайт (printedTypes)

С версии 1.8.2. Если сайт показывает не все типы блоков, скажите редактору,
какие показывает, — тогда автор не добавит блок, которого посетитель не
увидит:

```js
editor.printedTypes = ['content.heading', 'content.paragraph', 'content.list', 'content.figure'];
editor.printedTypes = ['content.*', 'layout.columns'];   // все типы content и колонки
editor.printedTypes = null;                              // фильтра нет — как раньше
```

- Каталог, меню «/», ярлыки Markdown (`# `, `- `, `> `), копия блока и
  колонки предлагают и делают только эти типы. На попытку сделать другой
  редактор отвечает «Сайт не показывает такие блоки».
- Каркас страницы (страница, области шаблона, секция, область, абзац) и
  блоки сайта из конструктора есть всегда, их перечислять не нужно.
- Блок, который уже стоит на странице, а его тип сайт не показывает, не
  пропадает: он сохраняется как есть, правится, двигается и удаляется, а на
  холсте и в панели помечен «Не на сайте».
- Без свойства (или если это не массив) редактор ведёт себя как раньше.

## Версии и совместимость

Каждый выпуск набора собран и проверен над одним выпуском SIMAI Framework и
называет наименьшую версию `core.runtime`, с которой работает. Что менялось
от версии к версии — в разделе [Обновление версий](/ru/guide/upgrading/).

## Лицензия

SIMAI Editor распространяется по лицензии SIMAI Pro: бесплатно для малого
бизнеса (PolyForm Small Business 1.0.0) и некоммерческого использования
(PolyForm Noncommercial 1.0.0); остальным нужна коммерческая лицензия
SIMAI. Код набора открыт и опубликован в npm; условия использования задаёт
лицензия.

## См. также

- [Быстрый старт](/ru/guide/quick-start/)
- [Наборы компонентов SIMAI Framework](https://ui.simai.io/)
