# Здоровье инфо

[Сайт](https://prototype-mobile-tau.vercel.app/) · [Макеты и компоненты в Figma](https://www.figma.com/design/vMQvJr6wdwZi8tHPxZBa4q/ZI-DEV)

## Спецпроекты

[`special-project.html`](prototype-mobile/special-project.html) — общий шаблон тематической страницы со слайдером и подборками материалов. Данные берутся из [`special-project-data.js`](prototype-mobile/special-project-data.js).

| Страница | Параметр |
|---|---|
| [Клиника боли](https://prototype-mobile-tau.vercel.app/special-project.html) | По умолчанию |
| [Заботься о печени](https://prototype-mobile-tau.vercel.app/special-project.html?project=liver) | `?project=liver` |

## Что изменилось

- До 767 px текст слайда расположен под фото, стрелки и счётчик — справа от кнопки. От 768 px текст наложен на фото, под ним идёт лента превью.
- «Смотреть все» открывает [общий каталог](https://prototype-mobile-tau.vercel.app/articles.html?project=pain&material=article) с выбранными проектом и типом материала. Каталог и ТВ используют общую форму фильтров.
- «Главное за неделю» осталось на главной. В конце каждого материала добавлена подборка «Специально для вас». Обновлены карусели и мобильный футер.

## Файлы проекта

- `prototype-mobile/` — код всех экранов сайта: desktop, tablet и mobile. `components.html` — библиотека компонентов.
- [Правила дизайна](docs/DESIGN.md) — типографика, адаптив, состояния и ограничения компонентов.
- [Исходники](docs/ASSETS.md) — иконки, шрифты, изображения и ссылки на оригиналы; дополнительные ресурсы в `design-assets/`.

Имена компонентов в Figma совпадают с их CSS-классами: `material-card`, `week-digest`, `view-switch` и остальные. Варианты обозначают состояния и размеры одного компонента.
