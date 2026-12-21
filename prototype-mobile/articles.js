import { mountArchive } from './archive-controls.js?v=mobile-filters-1';
import { TV_ARCHIVE } from './television-data.js?v=20260921-component-names';
import { tvCardData } from './television-model.js?v=20260921-component-names';
import { buildCatalog, materialTypes, selectMaterials } from './material-catalog.js';

const projects = window.ZI_SPECIAL_PROJECTS;
const categories = window.ZI_CATEGORIES;
const catalog = buildCatalog({
  categories, projects, articles: window.ZI_ARTICLES, illustrated: window.ZI_MATERIAL_CATALOGS,
  episodes: TV_ARCHIVE.map(tvCardData),
});
const crumb = document.querySelector('[data-project-crumb]');
const tabs = { all: 'Все', ...Object.fromEntries(Object.entries(materialTypes).map(([key, type]) => [key, type.label])) };

function syncContext({ scope, material, q }) {
  const project = projects[scope];
  crumb.hidden = !project;
  if (project) {
    const link = crumb.querySelector('a');
    link.textContent = project.name;
    link.href = './special-project.html' + (scope === 'pain' ? '' : '?project=' + scope);
  }
  for (const link of document.querySelectorAll('[data-rubric]')) {
    const current = link.dataset.rubric === scope;
    link.classList.toggle('is-current', current);
    if (current) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  const title = material === 'all' ? 'Все материалы' : tabs[material];
  const topic = project?.name || categories.find(item => item.slug === scope)?.label;
  document.title = [q || title, topic, 'Здоровье Инфо'].filter(Boolean).join(' — ');
  for (const input of document.querySelectorAll('.search-input input[name="q"]')) {
    if (input !== document.activeElement) input.value = q;
  }
}

mountArchive({
  tabs: { name: 'material', label: 'Тип материала', options: tabs },
  scope: {
    name: 'scope', label: 'Тема или спецпроект', all: 'Все темы и спецпроекты',
    groups: {
      'Спецпроекты': Object.entries(projects).map(([key, project]) => [key, project.name]),
      'Темы': categories.map(item => [item.slug, item.label]),
    },
  },
  placeholder: 'Поиск',
  compactLabels: { all: 'Все темы', newest: 'Новые', oldest: 'Старые' },
  submitLabel: 'Найти материалы',
  read(params) {
    const material = params.get('material');
    const project = params.get('project');
    const category = categories.find(item => item.slug === params.get('category'));
    return {
      material: Object.hasOwn(tabs, material) ? material : 'all',
      scope: Object.hasOwn(projects, project) ? project : category?.slug || 'all',
      q: (params.get('q') || '').trim().replace(/\s+/g, ' ').slice(0, 160),
      order: params.get('order') === 'oldest' ? 'oldest' : 'newest',
    };
  },
  write(params) {
    const scope = params.get('scope');
    params.delete('scope');
    params.delete('category');
    params.delete('project');
    if (scope) params.set(Object.hasOwn(projects, scope) ? 'project' : 'category', scope);
  },
  render(filters) {
    syncContext(filters);
    return window.ZI_COMPONENTS.createEditorialCards(selectMaterials(catalog, filters));
  },
});
