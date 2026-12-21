export const materialTypes = {
  article: { label: 'Статьи', badge: 'Статья', collection: 'articles' },
  television: { label: 'Телевидение', badge: 'Телесюжет', collection: 'videos' },
  slideshow: { label: 'Слайдшоу', badge: 'Слайдшоу', collection: 'slideshows' },
  test: { label: 'Тесты', badge: 'Тест', collection: 'tests' },
  infographic: { label: 'Инфографика', badge: 'Инфографика', collection: 'infographics' },
};

const normalize = text => text.toLocaleLowerCase('ru').replace(/ё/g, 'е');

export function buildCatalog({ categories, projects, articles, illustrated, episodes }) {
  const byHref = new Map();
  function add(item, material, project) {
    if (!item.href || item.href.startsWith('./articles.html')) return;
    const existing = byHref.get(item.href);
    if (existing) {
      if (project) existing.projects.push(project);
      return;
    }
    const category = item.category || categories.find(c => c.label === item.categoryLabel)?.slug;
    byHref.set(item.href, {
      ...item, category, material, projects: project ? [project] : [],
      type: item.type || materialTypes[material].badge,
    });
  }
  for (const article of articles) {
    add({ ...article, href: './article.html?slug=' + encodeURIComponent(article.slug) }, 'article');
  }
  for (const [material, items] of Object.entries(illustrated)) {
    for (const item of items) add(item, material);
  }
  for (const item of episodes) add({ ...item, showType: true }, 'television');
  for (const [id, project] of Object.entries(projects)) {
    for (const [material, { collection }] of Object.entries(materialTypes)) {
      for (const item of project[collection] || []) add(item, material, id);
    }
  }

  return Array.from(byHref.values(), item => {
    const names = item.projects.map(id => projects[id].name);
    const searchText = normalize([
      item.title, item.displayTitle, item.sourceTitle, item.type, item.categoryLabel,
      item.excerpt, item.description, item.meta, ...names,
      ...(item.topics || []).map(topic => topic.text),
      ...(item.participants || []).map(person => person.name),
    ].join(' '));
    return { ...item, searchText, meta: item.meta || item.categoryLabel || names.join(' · ') };
  });
}

export function selectMaterials(catalog, { material, scope, q, order }) {
  const terms = normalize(q).split(/\s+/).filter(Boolean);
  return catalog.filter(item =>
    (material === 'all' || material === item.material) &&
    (scope === 'all' || item.category === scope || item.projects.includes(scope)) &&
    terms.every(term => item.searchText.includes(term))
  ).sort((a, b) => {
    // Keep undated publications in source order after dated results in either direction.
    if (!a.date || !b.date) return Number(Boolean(b.date)) - Number(Boolean(a.date));
    return (order === 'oldest' ? 1 : -1) * a.date.localeCompare(b.date);
  });
}
