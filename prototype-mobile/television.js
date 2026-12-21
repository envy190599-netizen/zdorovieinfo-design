import { tvCardData, tvTitle } from './television-model.js?v=20260921-component-names';
import { TV_ARCHIVE } from './television-data.js?v=20260921-component-names';
import { archiveYears, normalizeArchiveFilters, selectArchive } from './television-filters.js?v=20260921-component-names';

import { mountArchive } from './archive-controls.js?v=catalog-1';

mountArchive({
  tabs: {
    name: 'program', label: 'Программа',
    options: { all: 'Все программы', 'live-healthy': 'Жить здорово!', health: 'Здоровье' },
  },
  scope: {
    name: 'year', label: 'Год эфира', all: 'Все годы',
    groups: { '': archiveYears(TV_ARCHIVE).map(year => [year, year]) },
  },
  placeholder: 'Тема, название или участник',
  submitLabel: 'Найти в телеархиве',
  read: params => normalizeArchiveFilters(params, TV_ARCHIVE),
  render: filters => selectArchive(TV_ARCHIVE, filters).map(item => {
    const card = window.ZI_COMPONENTS.createMaterialCard(tvCardData(item));
    card.dataset.program = item.program;
    card.dataset.date = item.date;
    card.setAttribute('aria-label', tvTitle(item));
    return card;
  }),
});
