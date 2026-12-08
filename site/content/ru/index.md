---
description: SIMAI Editor — редактор страниц для SIMAI Framework: раскладка и текст в одном документе, подключается одной строкой; живые примеры, руководство и справочник.
profile: landing
---

:::hero {layout=split padding=2xl media=none effect=data-flow}
# SIMAI Editor

Редактор страниц для SIMAI Framework: раскладка и текст — один документ и один редактор. Приложение отдаёт страницу, блоки и права, а редактор возвращает изменённый документ.

[Начать](/ru/guide/)

[Компоненты](/ru/components/)
:::

## Редактор в работе

Это живой редактор, а не картинка. Во вкладках — одна и та же страница
студии в разных условиях: с полными правами, глазами автора, которому
приложение разрешило только текст, без правки и совсем пустая. Щёлкните по
тексту, чтобы печатать, или рядом с ним, чтобы выбрать блок; Esc поднимает
на уровень выше, Enter опускает ниже. Изменения хранит «приложение» из
нескольких строк JavaScript — настоящая страница сохраняет их на своём
сервере.

:::example {id="home/showcase" label="Живые примеры" fullscreen=false wrap=false}
:::

[Код этих примеров с разбором](/ru/recipes/showcase/) · [Редактор на весь экран](/stand/)

## Подключение

Набор подключается одной строкой рядом с SIMAI Framework — Loader сам
загрузит редактор и всё, что ему нужно:

<!-- release:cdn -->
```html
<script src="https://cdn.jsdelivr.net/npm/@simai-studio/ui@5.20261204.638/distr/core/js/core.min.js" data-sf-sets="editor"></script>
```
<!-- /release:cdn -->

Другие способы, версии и лицензия — в разделе [Подключение](/ru/guide/connection/).

## Почему SIMAI Editor

:::features
- :icon[bolt]{size=2 container=square variant=tonal scheme=primary} **Одна строка.** `data-sf-sets="editor"` рядом с SIMAI Framework — и редактор готов на странице.
- :icon[layers]{size=2 container=square variant=tonal scheme=primary} **Один редактор.** Раскладка и текст — один документ: режимов нет, есть глубина, от страницы до буквы.
- :icon[dns]{size=2 container=square variant=tonal scheme=primary} **Страница остаётся у вас.** Редактор ничего не хранит: он отдаёт изменённый документ, сохраняет и публикует приложение.
- :icon[lock]{size=2 container=square variant=tonal scheme=primary} **Права решает приложение.** Автору — только текст, редактору — раскладка, шаблон сайта меняется явно.
- :icon[devices]{size=2 container=square variant=tonal scheme=primary} **Любой экран.** Три колонки на компьютере, выдвижные панели на планшете, нижние листы на телефоне.
- :icon[accessibility_new]{size=2 container=square variant=tonal scheme=primary} **Клавиатура и диктор.** Одна история отмены для текста и структуры, клавиши для всех действий, доступные имена.
:::

:::::surface {width=full tone=muted padding=lg}
<!-- release:footer -->
::::grid {columns=3 gap=4}
:::card {variant=plain}
### Версия
SIMAI Editor 1.7.0 от 5 декабря 2026 года. [Обновление версий](/ru/guide/upgrading/)
:::
:::card {variant=plain}
### Совместимость
Собран и проверен над выпуском SIMAI Framework `ui-1528362d8563`; работает с Core `core.runtime` 1.43.0 или новее. [Подключение](/ru/guide/connection/)
:::
:::card {variant=plain}
### Лицензия
Бесплатно для малого бизнеса и некоммерческого использования, остальным — коммерческая лицензия SIMAI. [Условия лицензии](/ru/guide/connection/#лицензия)
:::
::::

[Руководство](/ru/guide/) · [Компоненты](/ru/components/) · [Рецепты](/ru/recipes/) · [Стенд редактора](/stand/) · [npm](https://www.npmjs.com/package/@simai-studio/editor) · [SIMAI Framework](https://ui.simai.io/)
<!-- /release:footer -->
:::::
