(() => {
  "use strict";

  /**
   * Interface strings for the two supported languages.
   * Keep these in sync with the data-i18n attributes in index.html.
   */
  const UI = {
    en: {
      siteTitle: "AI Prompt Library for University Teaching",
      siteSubtitle: "Practical prompts to help university teachers use AI in everyday education tasks.",
      skipLink: "Skip to main content",
      introTitle: "How to use this library",
      step1Title: "Pick a prompt.",
      step1Body: "Browse by category or use the search box to find a prompt that matches your task.",
      step2Title: "Read what it does.",
      step2Body: "Each prompt has a short explanation and a note about what you need to fill in.",
      step3Title: "Copy and personalise.",
      step3Body: "Replace the placeholders in square brackets with your own course, level, and content.",
      step4Title: "Review the output.",
      step4Body: "Always check the AI's output for accuracy, especially for factual and assessment content.",
      noticeTitle: "Responsible use",
      noticeItem1:
        "Do not enter confidential, personal, sensitive, or copyrighted material unless this is allowed by your institution.",
      noticeItem2:
        "Always verify factual, educational, and assessment-related outputs before using them with students.",
      noticeItem3: "AI can support teachers but does not replace professional judgement.",
      noticeItem4:
        "Follow your local institutional policy on AI use and be transparent with students and colleagues.",
      searchLabel: "Search prompts",
      searchPlaceholder: "Search prompts...",
      filterAll: "All",
      emptyState: "No prompts match your search. Try a different word or clear the filter.",
      viewPrompt: "View prompt",
      copyPrompt: "Copy prompt",
      copySuccess: "Copied to clipboard",
      copyFail: "Could not copy. Please copy manually.",
      aboutTitle: "About this prompt",
      fillInTitle: "What you need to fill in",
      promptTitle: "The prompt",
      tipsTitle: "Tips & cautions",
      readmeLink: "README",
      dataLink: "Prompt files",
      footerText:
        "An open, practical prompt library for university teaching. Content is provided as guidance, not as institutional policy.",
      resultsCount: (n) => (n === 1 ? "1 prompt" : `${n} prompts`),
      loadError:
        "Could not load the prompt library. Make sure the prompts/ folder is served and reachable. If you opened index.html directly from disk, start a small local web server instead.",
    },
    nl: {
      siteTitle: "AI-promptbibliotheek voor universitair onderwijs",
      siteSubtitle:
        "Praktische prompts die universitaire docenten helpen om AI in te zetten bij dagelijkse onderwijstaken.",
      skipLink: "Naar de hoofdinhoud",
      introTitle: "Hoe gebruik je deze bibliotheek?",
      step1Title: "Kies een prompt.",
      step1Body:
        "Bladeren per categorie of zoek met het zoekvenster naar een prompt die bij je taak past.",
      step2Title: "Lees wat de prompt doet.",
      step2Body:
        "Bij elke prompt staat een korte uitleg en een notitie over wat je zelf moet invullen.",
      step3Title: "Kopieer en personaliseer.",
      step3Body:
        "Vervang de placeholders tussen vierkante haken door je eigen cursus, niveau en inhoud.",
      step4Title: "Controleer het resultaat.",
      step4Body:
        "Controleer de output van de AI altijd op juistheid, zeker bij feitelijke of toetsinhoud.",
      noticeTitle: "Verantwoord gebruik",
      noticeItem1:
        "Plak geen vertrouwelijke, persoonlijke, gevoelige of auteursrechtelijk beschermde gegevens, tenzij je instelling dat toestaat.",
      noticeItem2:
        "Controleer feitelijke, onderwijskundige en toetsgerelateerde output altijd voordat je deze met studenten gebruikt.",
      noticeItem3:
        "AI kan docenten ondersteunen, maar vervangt geen professioneel oordeel.",
      noticeItem4:
        "Volg het lokale beleid van je instelling over AI-gebruik en wees transparant naar studenten en collega's.",
      searchLabel: "Zoek in prompts",
      searchPlaceholder: "Zoek in prompts...",
      filterAll: "Alle",
      emptyState:
        "Geen prompts gevonden. Probeer een ander woord of wis het filter.",
      viewPrompt: "Bekijk prompt",
      copyPrompt: "Kopieer prompt",
      copySuccess: "Gekopieerd naar klembord",
      copyFail: "Kopiëren is niet gelukt. Kopieer de tekst handmatig.",
      aboutTitle: "Over deze prompt",
      fillInTitle: "Wat moet je invullen",
      promptTitle: "De prompt",
      tipsTitle: "Tips en aandachtspunten",
      readmeLink: "README",
      dataLink: "Prompt-bestanden",
      footerText:
        "Een open, praktische promptbibliotheek voor universitair onderwijs. De inhoud is een handreiking en geen officieel instellingsbeleid.",
      resultsCount: (n) => (n === 1 ? "1 prompt" : `${n} prompts`),
      loadError:
        "De promptbibliotheek kon niet geladen worden. Controleer of de map prompts/ bereikbaar is. Open index.html niet rechtstreeks vanaf je schijf, maar start een kleine lokale webserver.",
    },
  };

  /** Application state */
  const state = {
    lang: "en",
    category: "all",
    query: "",
    data: null,
    activePromptId: null,
    lastFocusedElement: null,
  };

  /** DOM references */
  const el = {
    htmlRoot: document.documentElement,
    langButtons: document.querySelectorAll("[data-lang-set]"),
    searchInput: document.getElementById("searchInput"),
    filters: document.querySelector(".filters"),
    grid: document.getElementById("promptGrid"),
    emptyState: document.getElementById("emptyState"),
    resultsSummary: document.getElementById("resultsSummary"),
    modal: document.getElementById("modal"),
    modalTitle: document.getElementById("modalTitle"),
    modalCategory: document.getElementById("modalCategory"),
    modalExplanation: document.getElementById("modalExplanation"),
    modalFillIn: document.getElementById("modalFillIn"),
    modalPromptText: document.getElementById("modalPromptText"),
    modalCopyBtn: document.getElementById("modalCopyBtn"),
    modalCopyFeedback: document.getElementById("modalCopyFeedback"),
    modalTips: document.getElementById("modalTips"),
    modalTipsSection: document.getElementById("modalTipsSection"),
  };

  /** Determine starting language from URL/localStorage/browser. */
  function detectInitialLanguage() {
    const params = new URLSearchParams(window.location.search);
    const fromUrl = params.get("lang");
    if (fromUrl === "nl" || fromUrl === "en") return fromUrl;
    try {
      const stored = localStorage.getItem("promptLibraryLang");
      if (stored === "nl" || stored === "en") return stored;
    } catch (_) {}
    const browser = (navigator.language || "en").toLowerCase();
    return browser.startsWith("nl") ? "nl" : "en";
  }

  function setLanguage(lang) {
    if (!UI[lang]) return;
    state.lang = lang;
    el.htmlRoot.setAttribute("data-lang", lang);
    el.htmlRoot.setAttribute("lang", lang);
    try {
      localStorage.setItem("promptLibraryLang", lang);
    } catch (_) {}

    el.langButtons.forEach((btn) => {
      const isActive = btn.dataset.langSet === lang;
      btn.classList.toggle("is-active", isActive);
      btn.setAttribute("aria-pressed", isActive ? "true" : "false");
    });

    applyTranslations();
    renderFilters();
    render();
    if (state.activePromptId) {
      const p = state.data.prompts.find((x) => x.id === state.activePromptId);
      if (p) populateModal(p);
    }
  }

  function applyTranslations() {
    const dict = UI[state.lang];
    document.querySelectorAll("[data-i18n]").forEach((node) => {
      const key = node.getAttribute("data-i18n");
      if (dict[key]) node.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-placeholder]").forEach((node) => {
      const key = node.getAttribute("data-i18n-placeholder");
      if (dict[key]) node.setAttribute("placeholder", dict[key]);
    });
    document.title = dict.siteTitle;
  }

  /** Build the category filter buttons (besides the "All" button). */
  function renderFilters() {
    if (!state.data) return;
    const t = UI[state.lang];
    const existing = el.filters.querySelectorAll("[data-filter]:not([data-filter='all'])");
    existing.forEach((b) => b.remove());

    const allBtn = el.filters.querySelector('[data-filter="all"]');
    if (allBtn) allBtn.textContent = t.filterAll;

    Object.entries(state.data.categories).forEach(([key, labels]) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-btn";
      btn.dataset.filter = key;
      btn.textContent = labels[state.lang] || labels.en;
      if (state.category === key) btn.classList.add("is-active");
      el.filters.appendChild(btn);
    });
  }

  /** Render the cards according to current filters and search query. */
  function render() {
    if (!state.data) return;
    const t = UI[state.lang];
    const query = state.query.trim().toLowerCase();
    const lang = state.lang;

    const items = state.data.prompts.filter((p) => {
      if (state.category !== "all" && p.category !== state.category) return false;
      if (!query) return true;
      const haystack = [
        p.title[lang],
        p.preview[lang],
        p.explanation[lang],
        p.fillIn[lang],
        p.prompt[lang],
        p.tips && p.tips[lang],
        state.data.categories[p.category] &&
          state.data.categories[p.category][lang],
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      return haystack.includes(query);
    });

    el.grid.innerHTML = "";
    items.forEach((p) => el.grid.appendChild(createCard(p)));

    el.emptyState.hidden = items.length > 0;
    el.resultsSummary.textContent = t.resultsCount(items.length);
  }

  function createCard(prompt) {
    const t = UI[state.lang];
    const lang = state.lang;
    const card = document.createElement("article");
    card.className = "card";
    card.dataset.id = prompt.id;

    const header = document.createElement("div");
    header.className = "card-header";

    const categoryBadge = document.createElement("span");
    categoryBadge.className = "badge";
    const cat = state.data.categories[prompt.category];
    categoryBadge.textContent = cat ? cat[lang] || cat.en : prompt.category;
    header.appendChild(categoryBadge);

    const title = document.createElement("h3");
    title.className = "card-title";
    title.textContent = prompt.title[lang];

    const preview = document.createElement("p");
    preview.className = "card-preview";
    preview.textContent = prompt.preview[lang];

    const actions = document.createElement("div");
    actions.className = "card-actions";

    const viewBtn = document.createElement("button");
    viewBtn.type = "button";
    viewBtn.className = "btn btn-primary";
    viewBtn.textContent = t.viewPrompt;
    viewBtn.addEventListener("click", () => openModal(prompt));

    const copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "btn btn-ghost";
    copyBtn.textContent = t.copyPrompt;
    const feedback = document.createElement("span");
    feedback.className = "copy-feedback";
    copyBtn.addEventListener("click", async () => {
      const ok = await copyToClipboard(prompt.prompt[lang]);
      feedback.textContent = ok ? t.copySuccess : t.copyFail;
      feedback.classList.toggle("is-error", !ok);
      window.setTimeout(() => {
        feedback.textContent = "";
        feedback.classList.remove("is-error");
      }, 2500);
    });

    actions.appendChild(viewBtn);
    actions.appendChild(copyBtn);
    actions.appendChild(feedback);

    card.appendChild(header);
    card.appendChild(title);
    card.appendChild(preview);
    card.appendChild(actions);
    return card;
  }

  /** Populate the modal with a given prompt's content. */
  function populateModal(prompt) {
    const lang = state.lang;
    const cat = state.data.categories[prompt.category];
    el.modalCategory.textContent = cat ? cat[lang] || cat.en : prompt.category;
    el.modalTitle.textContent = prompt.title[lang];
    el.modalExplanation.textContent = prompt.explanation[lang];
    el.modalFillIn.textContent = prompt.fillIn[lang];
    el.modalPromptText.value = prompt.prompt[lang];
    if (prompt.tips && prompt.tips[lang]) {
      el.modalTips.textContent = prompt.tips[lang];
      el.modalTipsSection.hidden = false;
    } else {
      el.modalTips.textContent = "";
      el.modalTipsSection.hidden = true;
    }
    el.modalCopyFeedback.textContent = "";
    el.modalCopyFeedback.classList.remove("is-error");
  }

  function openModal(prompt) {
    state.activePromptId = prompt.id;
    state.lastFocusedElement = document.activeElement;
    populateModal(prompt);
    el.modal.hidden = false;
    el.modal.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    // Focus inside the modal for accessibility.
    window.setTimeout(() => el.modalCopyBtn.focus(), 0);
  }

  function closeModal() {
    el.modal.hidden = true;
    el.modal.setAttribute("aria-hidden", "true");
    document.body.style.overflow = "";
    state.activePromptId = null;
    if (state.lastFocusedElement && typeof state.lastFocusedElement.focus === "function") {
      state.lastFocusedElement.focus();
    }
  }

  /** Copy a string to clipboard with a fallback for older browsers. */
  async function copyToClipboard(text) {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (_) {
        // fall through to legacy path
      }
    }
    try {
      const ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.top = "-1000px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      return ok;
    } catch (_) {
      return false;
    }
  }

  function bindEvents() {
    el.langButtons.forEach((btn) => {
      btn.addEventListener("click", () => setLanguage(btn.dataset.langSet));
    });

    el.searchInput.addEventListener("input", (e) => {
      state.query = e.target.value;
      render();
    });

    el.filters.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-filter]");
      if (!btn) return;
      state.category = btn.dataset.filter;
      el.filters.querySelectorAll("[data-filter]").forEach((b) => {
        b.classList.toggle("is-active", b === btn);
      });
      render();
    });

    el.modal.addEventListener("click", (e) => {
      if (e.target.matches("[data-close-modal]")) closeModal();
    });

    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape" && !el.modal.hidden) {
        closeModal();
      }
    });

    el.modalCopyBtn.addEventListener("click", async () => {
      const t = UI[state.lang];
      const ok = await copyToClipboard(el.modalPromptText.value);
      el.modalCopyFeedback.textContent = ok ? t.copySuccess : t.copyFail;
      el.modalCopyFeedback.classList.toggle("is-error", !ok);
      window.setTimeout(() => {
        el.modalCopyFeedback.textContent = "";
        el.modalCopyFeedback.classList.remove("is-error");
      }, 2500);
    });
  }

  /**
   * Load all prompts.
   *
   * The library stores each prompt as its own file in the `prompts/` folder,
   * with a small `prompts/index.json` manifest that lists which files to load.
   * This keeps each prompt independently shareable on GitHub while allowing
   * the website to assemble them at runtime.
   */
  async function loadData() {
    const t = UI[state.lang];
    try {
      const manifestRes = await fetch("prompts/index.json", { cache: "no-cache" });
      if (!manifestRes.ok) throw new Error(`HTTP ${manifestRes.status} on manifest`);
      const manifest = await manifestRes.json();

      const promptResponses = await Promise.all(
        manifest.prompts.map((entry) =>
          fetch(`prompts/${entry.file}`, { cache: "no-cache" }).then((res) => {
            if (!res.ok) throw new Error(`HTTP ${res.status} on ${entry.file}`);
            return res.json();
          })
        )
      );

      state.data = {
        meta: manifest.meta || {},
        categories: manifest.categories,
        prompts: promptResponses,
      };
    } catch (err) {
      console.error("Failed to load prompts:", err);
      el.grid.innerHTML = "";
      el.resultsSummary.textContent = "";
      el.emptyState.hidden = false;
      el.emptyState.textContent = t.loadError;
      throw err;
    }
  }

  async function init() {
    state.lang = detectInitialLanguage();
    applyTranslations();
    bindEvents();
    try {
      await loadData();
    } catch (_) {
      return;
    }
    setLanguage(state.lang);
  }

  document.addEventListener("DOMContentLoaded", init);
})();
