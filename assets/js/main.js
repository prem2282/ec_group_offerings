document.addEventListener("DOMContentLoaded", () => {
  const toggle = document.querySelector(".nav-toggle");
  const mobilePanel = document.querySelector(".mobile-panel");
  if (toggle && mobilePanel) {
    toggle.addEventListener("click", () => {
      mobilePanel.classList.toggle("hidden");
      mobilePanel.classList.toggle("flex");
    });
  }

  const items = document.querySelectorAll(".offer-item");
  if (items.length && "IntersectionObserver" in window) {
    items.forEach((el) => {
      el.classList.add("opacity-0", "translate-y-3");
    });
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.remove("opacity-0", "translate-y-3");
            entry.target.classList.add("opacity-100", "translate-y-0");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12 }
    );
    items.forEach((el, i) => {
      el.style.transition = `opacity 0.45s ease ${Math.min(i * 0.05, 0.3)}s, transform 0.45s ease ${Math.min(i * 0.05, 0.3)}s`;
      observer.observe(el);
    });
  }

  document.querySelectorAll("[data-explorer]").forEach(initExplorer);
  document.querySelectorAll("[data-case-studies]").forEach(initCaseStudies);
});

function initExplorer(root) {
  const dataEl = root.querySelector(".explorer-data");
  const listEl = root.querySelector(".explorer-list");
  const detailEl = root.querySelector(".explorer-detail");
  if (!dataEl || !listEl || !detailEl) return;

  let topics;
  try {
    topics = JSON.parse(dataEl.textContent);
  } catch (err) {
    console.error("Explorer data parse failed", err);
    return;
  }

  let activeIndex = 0;

  function renderList() {
    listEl.innerHTML = topics
      .map(
        (topic, index) => `
      <button type="button" data-index="${index}"
        class="topic-btn grid w-full grid-cols-[auto_1fr] gap-3 rounded-xl border px-3 py-3 text-left transition ${
          index === activeIndex
            ? "border-teal/30 bg-white shadow-soft"
            : "border-transparent hover:border-ink/10 hover:bg-white/90"
        }">
        <span class="pt-0.5 font-display text-[0.7rem] font-semibold tracking-wide text-teal">${String(index + 1).padStart(2, "0")}</span>
        <span class="text-sm font-semibold leading-snug text-ink">${escapeHtml(topic.title)}</span>
      </button>`
      )
      .join("");

    listEl.querySelectorAll(".topic-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeIndex = Number(btn.dataset.index);
        renderList();
        renderDetail();
      });
    });
  }

  function renderDetail() {
    const topic = topics[activeIndex];
    if (!topic) {
      detailEl.innerHTML = '<p class="text-sm text-ink-soft/70">Select a topic.</p>';
      return;
    }

    let body = `<p class="max-w-[54ch] text-base leading-relaxed text-ink-soft">${escapeHtml(topic.summary)}</p>`;

    if (topic.sections && topic.sections.length) {
      body += `<div class="mt-5 grid gap-3 md:grid-cols-2">${topic.sections
        .map(
          (section) => `
        <div class="rounded-xl border border-ink/10 bg-mist/60 p-4">
          <h4 class="font-display text-sm font-semibold text-teal-deep">${escapeHtml(section.heading)}</h4>
          <ul class="mt-3 list-disc space-y-2 pl-4 text-sm leading-relaxed text-ink-soft">
            ${(section.bullets || [])
              .map((b) => `<li>${escapeHtml(b)}</li>`)
              .join("")}
          </ul>
        </div>`
        )
        .join("")}</div>`;
    } else {
      body += `<div class="mt-5 grid gap-3 sm:grid-cols-2">${(topic.bullets || [])
        .map(
          (b) => `
      <div class="rounded-xl border border-ink/10 bg-mist/60 p-4">
        <h4 class="font-display text-xs font-semibold text-teal-deep">${escapeHtml(b.label)}</h4>
        <p class="mt-2 text-sm leading-relaxed text-ink-soft">${escapeHtml(b.text)}</p>
      </div>`
        )
        .join("")}</div>`;
    }

    detailEl.innerHTML = body;
  }

  renderList();
  renderDetail();
}

function initCaseStudies(root) {
  const dataEl = root.querySelector(".case-data");
  const stackEl = root.querySelector(".case-stack");
  const filters = document.querySelectorAll(".case-filter");
  if (!dataEl || !stackEl) return;

  let cases;
  try {
    cases = JSON.parse(dataEl.textContent);
  } catch (err) {
    console.error("Case studies parse failed", err);
    return;
  }

  let filter = "all";
  const params = new URLSearchParams(window.location.search);
  if (params.get("o") && cases.some((c) => c.offering_num === params.get("o"))) {
    filter = params.get("o");
  }

  function visible() {
    return filter === "all" ? cases : cases.filter((c) => c.offering_num === filter);
  }

  function setFilterStyles() {
    filters.forEach((btn) => {
      const on = btn.dataset.filter === filter;
      const inHero = btn.closest("#case-filters");
      if (inHero) {
        btn.className = on
          ? "case-filter rounded-full bg-sand px-3.5 py-1.5 text-xs font-semibold text-sand-ink"
          : "case-filter rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-white/85 transition hover:bg-white/20";
      } else {
        btn.className = on
          ? "case-filter rounded-full bg-ink px-3.5 py-1.5 text-xs font-semibold text-paper"
          : "case-filter rounded-full border border-ink/10 bg-white px-3.5 py-1.5 text-xs font-semibold text-ink-soft transition hover:border-teal/40 hover:text-teal-deep";
      }
    });
  }

  function renderStack() {
    const items = visible();
    if (!items.length) {
      stackEl.innerHTML =
        '<p class="rounded-2xl border border-ink/10 bg-white p-6 text-sm text-ink-soft/70">No stories in this filter.</p>';
      return;
    }

    stackEl.innerHTML = items
      .map(
        (c, i) => `
      <article id="${escapeHtml(c.id)}" class="case-story offer-item overflow-hidden rounded-3xl border border-ink/10 bg-white shadow-soft">
        <div class="border-b border-ink/10 bg-gradient-to-br from-[#eef5f6] via-white to-[#f7f3ea] px-6 py-6 md:px-8 md:py-7">
          <div class="flex flex-wrap items-center gap-2">
            <span class="rounded-full bg-teal-faint px-3 py-1 text-[0.65rem] font-bold uppercase tracking-wider text-teal-deep">${escapeHtml(c.offering_num)} · ${escapeHtml(c.offering)}</span>
            <span class="text-xs font-medium text-ink-soft/60">${escapeHtml(c.industry)}</span>
          </div>
          <p class="mt-4 font-display text-[0.7rem] font-bold uppercase tracking-[0.16em] text-teal">Sound familiar?</p>
          <p class="mt-2 max-w-[40ch] font-display text-[clamp(1.25rem,2.4vw,1.55rem)] font-semibold leading-snug tracking-tight text-ink">${escapeHtml(c.title)}</p>
          <p class="mt-4 max-w-[48ch] text-base leading-relaxed text-ink-soft">${escapeHtml(c.hook)}</p>
          <p class="mt-5 inline-flex rounded-full bg-sand/80 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider text-sand-ink">${escapeHtml(c.metric)}</p>
        </div>
        <div class="space-y-7 px-6 py-7 md:px-8 md:py-8">
          <p class="max-w-[48ch] text-sm font-semibold leading-relaxed text-teal-deep">${escapeHtml(c.headline)}</p>
          <div>
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-soft/55">The stuck place</h3>
            <p class="mt-2 max-w-[52ch] text-sm leading-relaxed text-ink-soft">${escapeHtml(c.challenge)}</p>
          </div>
          <div>
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-soft/55">How we unstuck it</h3>
            <ol class="mt-3 space-y-3">
              ${(c.approach || [])
                .map(
                  (b, n) => `
                <li class="grid grid-cols-[auto_1fr] gap-3 text-sm leading-relaxed text-ink-soft">
                  <span class="font-display text-xs font-semibold text-teal">${String(n + 1).padStart(2, "0")}</span>
                  <span>${escapeHtml(b)}</span>
                </li>`
                )
                .join("")}
            </ol>
          </div>
          <div>
            <h3 class="font-display text-xs font-bold uppercase tracking-[0.14em] text-ink-soft/55">What changed</h3>
            <ul class="mt-3 space-y-2">
              ${(c.results || [])
                .map(
                  (b) => `
                <li class="flex gap-3 text-sm leading-relaxed text-ink-soft">
                  <span class="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal"></span>
                  <span>${escapeHtml(b)}</span>
                </li>`
                )
                .join("")}
            </ul>
          </div>
          <div class="flex flex-wrap items-center gap-3 border-t border-ink/10 pt-6">
            <a href="index.html#contact" class="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-paper transition hover:bg-teal-deep">This is my problem →</a>
            <a href="${escapeHtml(c.href)}" class="text-sm font-semibold text-teal-deep hover:text-teal">See ${escapeHtml(c.offering)}</a>
          </div>
        </div>
      </article>`
      )
      .join("");

    // re-trigger intersection observers for new cards
    stackEl.querySelectorAll(".offer-item").forEach((el, i) => {
      el.classList.add("opacity-0", "translate-y-3");
      el.style.transition = `opacity 0.45s ease ${Math.min(i * 0.06, 0.3)}s, transform 0.45s ease ${Math.min(i * 0.06, 0.3)}s`;
      requestAnimationFrame(() => {
        el.classList.remove("opacity-0", "translate-y-3");
        el.classList.add("opacity-100", "translate-y-0");
      });
    });
  }

  filters.forEach((btn) => {
    btn.addEventListener("click", () => {
      filter = btn.dataset.filter;
      setFilterStyles();
      renderStack();
      window.scrollTo({ top: root.offsetTop - 72, behavior: "smooth" });
    });
  });

  setFilterStyles();
  renderStack();
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
