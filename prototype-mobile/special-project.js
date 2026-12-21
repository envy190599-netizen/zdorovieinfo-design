(() => {
  const { createSliderArrow, mountRailNavigation, slideInterval, createCompactCard, createRelatedMaterials, createTextAction, createWeekDigest } = window.ZI_COMPONENTS;
  const params = new URLSearchParams(location.search);
  const liver = params.get("project") === "liver";
  const projectId = liver ? "liver" : "pain";
  const project = window.ZI_SPECIAL_PROJECTS[projectId];
  const { featured, articles, videos, slideshows, tests, infographics } = project;

  const previewCount = 4;
  const projectName = project.name;
  const collections = [
    { id: "television", material: "television", title: "Телевидение", label: "телесюжеты", items: videos, rail: true },
    { id: "articles", material: "article", title: "Статьи", preview: "Статьи по теме", items: articles, list: true },
    { id: "slideshows", material: "slideshow", title: "Слайдшоу", preview: "Слайдшоу по теме", items: slideshows, rail: true },
    { id: "tests", material: "test", title: "Тесты", preview: "Тесты по теме", items: tests },
    { id: "project-infographics", material: "infographic", title: "Инфографика", label: "инфографики", items: infographics, wide: true }
  ].filter(group => group.items?.length);
  const selected = collections.find(group => group.id === params.get("section"));
  const catalogUrl = group => "./articles.html?" + new URLSearchParams({ project: projectId, material: group.material });
  if (selected) {
    // Preserve bookmarks to the former project-only lists.
    location.replace(catalogUrl(selected));
    return;
  }
  const sections = document.querySelector(".project-sections");
  const crumbs = document.querySelector(".zi-breadcrumbs ol");
  const current = document.createElement("li");
  current.setAttribute("aria-current", "page");
  current.textContent = projectName;
  crumbs.append(current);

  document.title = projectName + " — Здоровье Инфо";
  document.querySelector("main").setAttribute("aria-label", projectName);
  if (liver) {
    document.querySelector("#project-title").textContent = projectName;
    document.querySelector('meta[name="description"]').content =
      "Спецпроект Здоровье Инфо о здоровье печени. Статьи, видео, слайдшоу и инфографика.";
  }

  function mountSlider() {
    const slider = document.querySelector(".project-slider");
    const controls = slider.querySelector(".project-slider__controls");
    const counter = slider.querySelector(".project-slider__counter");
    const slides = slider.querySelector(".project-slider__slides");
    const previews = slider.querySelector(".project-previews");
    const cards = featured.map(({ title, image, href, preview }, index) => {
      const link = document.createElement("a");
      link.className = "project-slide";
      link.href = href;
      link.inert = index !== 0;
      link.innerHTML = '<img alt="" draggable="false"><h2></h2><p></p><span class="primary-button">Узнать больше</span>';
      link.querySelector("img").src = image;
      slides.append(link);

      const button = document.createElement("button");
      button.type = "button";
      button.className = "hero-preview";
      button.innerHTML = '<img alt="" draggable="false"><span></span>';
      button.querySelector("img").src = image;
      button.querySelector("span").textContent = preview || title;
      button.setAttribute("aria-label", (preview || title) + ", слайд " + (index + 1) + " из " + featured.length);
      previews.append(button);
      return link;
    });
    const mobileView = matchMedia("(max-width: 767px)");
    const updateCaptions = () => {
      cards.forEach((card, index) => {
        const item = featured[index];
        const copy = mobileView.matches && item.mobile ? item.mobile : item;
        card.querySelector("h2").textContent = copy.slideTitle || copy.title;
        card.querySelector("p").textContent = copy.description;
      });
    };
    updateCaptions();
    mobileView.addEventListener("change", updateCaptions);
    slider.hidden = !cards.length;
    if (cards.length > 1) {
      controls.hidden = previews.parentElement.hidden = false;
      controls.append(createSliderArrow(-1, "Предыдущий слайд", true), createSliderArrow(1, "Следующий слайд", true));
      const reduced = matchMedia("(prefers-reduced-motion: reduce)");
      let active = 0;
      let timer;
      let inView = false;
      let touching = false;
      const schedule = () => {
        clearTimeout(timer);
        const paused = !inView || document.hidden || reduced.matches || touching ||
          slides.contains(document.activeElement) || slider.querySelector(":focus-visible") ||
          (document.documentElement.hasAttribute("data-hover-enabled") && slider.matches(":hover"));
        slides.setAttribute("aria-live", paused ? "polite" : "off");
        if (!paused) timer = setTimeout(() => move(1), slideInterval);
      };
      const move = step => {
        const transferFocus = cards[active] === document.activeElement;
        const previewFocused = previews.querySelector(":focus-visible");
        cards[active].inert = true;
        previews.children[active].removeAttribute("aria-current");
        active = (active + step + cards.length) % cards.length;
        cards[active].inert = false;
        previews.children[active].setAttribute("aria-current", "true");
        counter.textContent = (active + 1) + " / " + cards.length;
        if (transferFocus) cards[active].focus({ preventScroll: true });
        revealPreview(previews.children[active]);
        if (previewFocused) previews.children[active].focus({ preventScroll: true });
        schedule();
      };
      const revealPreview = mountRailNavigation(previews, true);
      move(0);
      new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
        schedule();
      }).observe(slider);
      document.addEventListener("visibilitychange", schedule);
      reduced.addEventListener("change", schedule);
      for (const type of ["pointerenter", "pointerleave", "focusin"]) {
        slider.addEventListener(type, schedule);
      }
      slider.addEventListener("focusout", () => queueMicrotask(schedule));
      for (const type of ["touchstart", "touchend", "touchcancel"]) {
        slider.addEventListener(type, event => {
          touching = event.touches.length > 0;
          schedule();
        }, { passive: true });
      }
      Array.from(previews.children).forEach((button, index) => {
        button.addEventListener("click", () => move(index - active));
      });
      controls.addEventListener("click", event => {
        const button = event.target.closest("[data-step]");
        if (button) move(Number(button.dataset.step));
      });
      slider.addEventListener("keydown", event => {
        if (event.target.closest(".rail-arrow")) return;
        if (!["ArrowLeft", "ArrowRight"].includes(event.key)) return;
        event.preventDefault();
        const step = event.key === "ArrowLeft" ? -1 : 1;
        move(step);
      });
      let start;
      slides.addEventListener("touchstart", event => {
        start = event.touches.length === 1 ? event.touches[0] : null;
      }, { passive: true });
      slides.addEventListener("touchcancel", () => { start = null; });
      slides.addEventListener("touchend", event => {
        if (!start) return;
        const end = event.changedTouches[0];
        const dx = end.clientX - start.clientX;
        const dy = end.clientY - start.clientY;
        start = null;
        if (Math.abs(dx) < 40 || Math.abs(dx) <= Math.abs(dy)) return;
        if (event.cancelable) event.preventDefault();
        move(dx < 0 ? 1 : -1);
      }, { passive: false });
    }
  }

  function addViewAll(panel, group) {
    const link = createTextAction("Смотреть все", catalogUrl(group), "project-view-all");
    link.setAttribute("aria-label", "Смотреть все " + (group.label || group.title.toLowerCase()));
    const heading = panel.querySelector("h2");
    let header = heading.parentElement;
    if (header === panel) {
      header = document.createElement("div");
      heading.before(header);
      header.append(heading);
    }
    header.classList.add("project-section__header");
    header.append(link);
  }

  function createGrid(id, title, items, wide) {
    const section = document.createElement("section");
    section.className = "related-materials project-section";
    const heading = document.createElement("h2");
    heading.textContent = title;
    heading.id = id + "-title";
    section.setAttribute("aria-labelledby", heading.id);
    const grid = document.createElement("div");
    grid.className = "project-section__grid";
    grid.id = id + "-list";
    items.forEach(item => {
      const card = createCompactCard(item);
      if (wide) card.classList.add("compact-card--wide");
      grid.append(card);
    });
    section.append(heading, grid);
    return section;
  }

  function renderCollection(group) {
    const title = group.preview || group.title;
    const items = group.rail || group.wide ? group.items : group.items.slice(0, previewCount);
    let panel;
    if (group.list) {
      panel = createWeekDigest(items, { title, showMore: false });
      panel.classList.add("week-digest");
    } else if (group.rail) {
      panel = createRelatedMaterials(items, { title });
    } else {
      panel = createGrid(group.id, title, items, group.wide);
    }
    panel.id = group.id;
    addViewAll(panel, group);
    sections.append(panel);
  }

  // Retry a failed cover once, spacing out requests when several cards appear together.
  sections.addEventListener("error", event => {
    const cover = event.target;
    if (!(cover instanceof HTMLImageElement)) return;
    const retry = new URL(cover.src);
    if (retry.searchParams.has("retry")) return;
    retry.searchParams.set("retry", "1");
    const index = Array.from(sections.querySelectorAll("img")).indexOf(cover);
    setTimeout(() => { cover.src = retry.href; }, 300 + index * 90);
  }, true);

  mountSlider();
  collections.forEach(renderCollection);
})();
