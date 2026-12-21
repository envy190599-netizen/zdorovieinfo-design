// Both archives use the same search, sort, view switch and history behavior.
export function mountArchive({ tabs, scope, placeholder, submitLabel, compactLabels, read, write, render }) {
  const form = document.querySelector('.tv-filters');
  const grid = document.querySelector('[data-tv-grid]');
  const count = document.querySelector('[data-tv-count]');
  const empty = document.querySelector('[data-tv-empty]');
  form.innerHTML = `
    <fieldset class="program-filter"><legend class="sr-only"></legend></fieldset>
    <div class="tv-search-row">
      <div class="tv-search-form">
        <label for="tv-query" class="sr-only">Ключевые слова</label>
        <div class="tv-search">
          <input id="tv-query" name="q" type="search" maxlength="160" autocomplete="off" aria-controls="tv-results-grid" />
          <button class="tv-search-clear" type="button" data-tv-clear hidden>Очистить</button>
          <button class="tv-search-submit" type="submit"><span class="tv-search-icon" aria-hidden="true"></span></button>
        </div>
      </div>
        <fieldset class="view-switch">
          <legend class="sr-only">Вид материалов</legend>
          <div class="tv-view-options">
            <label title="Плитка"><input type="radio" name="view" value="grid" aria-label="Плитка" aria-controls="tv-results-grid" checked><span><i class="tv-view-icon tv-view-icon--grid" aria-hidden="true"></i></span></label>
            <label title="Список"><input type="radio" name="view" value="list" aria-label="Список" aria-controls="tv-results-grid"><span><i class="tv-view-icon tv-view-icon--list" aria-hidden="true"></i></span></label>
          </div>
        </fieldset>
      </div>
      <div class="tv-filter-row">
        <label class="select"><span class="sr-only" data-filter-label></span><select></select></label>
        <label class="select"><span class="sr-only">Порядок</span><select name="order"><option value="newest">Сначала новые</option><option value="oldest">Сначала старые</option></select></label>
      </div>`;
  const group = form.querySelector('.program-filter');
  group.querySelector('legend').textContent = tabs.label;
  for (const [value, text] of Object.entries(tabs.options)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const span = document.createElement('span');
    Object.assign(radio, { type: 'radio', name: tabs.name, value, checked: value === 'all' });
    span.textContent = text;
    label.append(radio, span);
    group.append(label);
  }

  const select = form.querySelector('select');
  select.name = scope.name;
  select.id = 'tv-' + scope.name;
  form.querySelector('[data-filter-label]').textContent = scope.label;
  select.add(new Option(scope.all, 'all'));
  for (const [label, options] of Object.entries(scope.groups)) {
    const parent = label ? document.createElement('optgroup') : select;
    if (label) {
      parent.label = label;
      select.append(parent);
    }
    for (const [value, text] of options) parent.append(new Option(text, value));
  }
  const query = form.elements.q;
  const clear = form.querySelector('[data-tv-clear]');
  query.placeholder = placeholder;
  form.querySelector('.tv-search-submit').setAttribute('aria-label', submitLabel);
  let searchTimer;

  // Keep the full label in the native option list and for screen readers.
  const captions = new Map();
  if (compactLabels) {
    for (const field of [select, form.elements.order]) {
      const caption = document.createElement('span');
      caption.className = 'compact-value';
      caption.setAttribute('aria-hidden', 'true');
      field.after(caption);
      captions.set(field, caption);
    }
  }

  function revealSelection() {
    if (group.scrollWidth <= group.clientWidth) return;
    const active = group.querySelector('input:checked').parentElement.getBoundingClientRect();
    const bounds = group.getBoundingClientRect();
    const inset = parseFloat(getComputedStyle(group).paddingLeft);
    const left = active.left - bounds.left - inset;
    const right = active.right - bounds.right + inset;
    if (left < 0 || right > 0) group.scrollLeft += left < 0 ? left : right;
  }
  new ResizeObserver(revealSelection).observe(group);
  document.fonts.ready.then(revealSelection);

  let wideCards = [];
  function syncView(view) {
    for (const card of wideCards) card.classList.toggle('wide-material-card', view === 'grid');
    grid.dataset.view = view;
    form.elements.view.value = view;
    for (const card of grid.children) {
      card.classList.toggle('tv-list-card', view === 'list');
      card.classList.toggle('tv-tile-card', view === 'grid');
    }
  }

  function update(typing = false) {
    clearTimeout(searchTimer);
    const params = new URLSearchParams(location.search);
    const filters = read(params);
    form.elements[tabs.name].value = filters[tabs.name];
    select.value = filters[scope.name];
    form.elements.order.value = filters.order;
    for (const [field, caption] of captions) {
      caption.textContent = compactLabels[field.value] || field.selectedOptions[0].textContent;
    }
    if (!typing) revealSelection();
    if (!typing) query.value = filters.q;
    clear.hidden = !query.value;
    const cards = render(filters);
    wideCards = cards.filter(card => card.classList.contains('wide-material-card'));
    grid.replaceChildren(...cards);
    syncView(params.get('view') === 'list' ? 'list' : 'grid');
    count.textContent = 'Найдено: ' + cards.length;
    empty.hidden = cards.length > 0;
  }

  function commit(typing = false, viewOnly = false) {
    const url = new URL(location.href);
    const data = new FormData(form);
    const params = url.searchParams;
    if (!viewOnly) {
      for (const key of [tabs.name, scope.name, 'order', 'q']) {
        const value = data.get(key)?.trim().replace(/\s+/g, ' ');
        if (!value || (key !== 'q' && (value === 'all' || value === 'newest'))) params.delete(key);
        else params.set(key, value);
      }
      write?.(params);
    }
    if (data.get('view') === 'list') params.set('view', 'list');
    else params.delete('view');
    if (url.href !== location.href) history[typing ? 'replaceState' : 'pushState'](null, '', url);
    if (viewOnly) syncView(data.get('view'));
    else update(typing);
  }

  form.addEventListener('submit', event => { event.preventDefault(); commit(); });
  form.addEventListener('change', event => {
    if (event.target !== query) commit(false, event.target.name === 'view');
  });
  query.addEventListener('input', () => {
    clearTimeout(searchTimer);
    clear.hidden = !query.value;
    searchTimer = setTimeout(() => commit(true), 200);
  });
  clear.addEventListener('click', () => {
    query.value = '';
    commit();
    query.focus({ preventScroll: true });
  });
  document.querySelector('[data-tv-reset]').addEventListener('click', () => {
    form.elements[tabs.name].value = 'all';
    select.value = 'all';
    form.elements.order.value = 'newest';
    query.value = '';
    commit();
    group.querySelector('input:checked').focus({ preventScroll: true });
  });
  window.addEventListener('popstate', () => update());
  update();
}
