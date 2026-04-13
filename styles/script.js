
/* ─────────────────────────────────────────────
   PAGINATION STATE  (global so all functions share it)
───────────────────────────────────────────── */
const ITEMS_PER_PAGE = 6;
let currentPage      = 1;
let currentFilter    = "all";  // "all" | "sell" | "rent"
let currentSearch    = "";     // last search query

/* ─────────────────────────────────────────────
   HELPERS
───────────────────────────────────────────── */

/* Smooth-scroll to the top of #properties (respects fixed header) */
function scrollToGrid() {
  const section = document.getElementById("properties");
  if (!section) return;
  const headerH = document.querySelector("header")?.offsetHeight || 72;
  window.scrollTo({
    top: section.getBoundingClientRect().top + window.scrollY - headerH - 16,
    behavior: "smooth"
  });
}

/* Return every card that passes the CURRENT tab filter */
function getTabCards() {
  return Array.from(document.querySelectorAll(".property-card"))
    .filter(c => currentFilter === "all" || c.dataset.type === currentFilter);
}

/* Return cards that pass BOTH the tab filter AND the search query */
function getMatchingCards() {
  const q = currentSearch.toLowerCase().trim();

  return getTabCards().filter(card => {
    if (!q) return true;                              // no search → all tab cards
    const text = card.innerText.toLowerCase();

    /* match location name */
    const locationEl = card.querySelector("p.text-gray-500");
    const location   = locationEl ? locationEl.innerText.toLowerCase() : "";
    if (location.includes(q)) return true;

    /* match bed count  e.g. "2 bed" */
    const bedMatch = q.match(/(\d+)\s*bed/);
    if (bedMatch && text.includes(bedMatch[1] + " bed")) return true;

    /* match any word in the card text */
    if (text.includes(q)) return true;

    return false;
  });
}

/* Render one page from a list of cards */
function renderPage(cards, page, doScroll) {
  currentPage = page;

  /* Hide ALL cards first, then show the current page slice */
  document.querySelectorAll(".property-card").forEach(c => {
    c.style.display = "none";
  });
  cards
    .slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE)
    .forEach(c => { c.style.display = "block"; });

  buildPagination(cards, doScroll);
  if (doScroll) scrollToGrid();
}

/* Build the pagination bar for a given card list */
function buildPagination(cards, doScroll) {
  const wrap = document.getElementById("pagination");
  if (!wrap) return;
  wrap.innerHTML = "";

  const total = Math.ceil(cards.length / ITEMS_PER_PAGE);
  if (total <= 1) return;

  for (let i = 1; i <= total; i++) {
    const btn = document.createElement("button");
    btn.type      = "button";
    btn.textContent = i;
    btn.className =
      "px-4 py-1.5 rounded-full text-sm font-medium transition " +
      (i === currentPage
        ? "bg-indigo-600 text-white"
        : "bg-gray-200 hover:bg-gray-300 text-gray-700");

    btn.addEventListener("click", () => {
      renderPage(cards, i, true);
    });
    wrap.appendChild(btn);
  }
}

/* Main entry-point: apply filter + search then re-render page 1 */
function applyFilters(doScroll) {
  const cards = getMatchingCards();
  renderPage(cards, 1, doScroll);
}

/* ─────────────────────────────────────────────
   FILTER TABS  — called by onclick in HTML
───────────────────────────────────────────── */
function filterProperties(type, btn) {
  currentFilter = type;

  /* Update tab button styles */
  document.querySelectorAll(".tab-btn").forEach(t => {
    t.classList.remove("bg-indigo-600", "text-white");
    t.classList.add("bg-gray-200");
  });
  btn.classList.remove("bg-gray-200");
  btn.classList.add("bg-indigo-600", "text-white");

  applyFilters(false);
}

/* ─────────────────────────────────────────────
   SEARCH MODAL
───────────────────────────────────────────── */
function openSearch() {
  const modal = document.getElementById("searchModal");
  const box   = document.getElementById("searchBox");
  if (!modal || !box) return;
  modal.classList.remove("hidden");
  modal.classList.add("flex");
  requestAnimationFrame(() => {
    box.style.transform = "scale(1)";
    box.style.opacity   = "1";
  });
}

function closeSearch() {
  const modal = document.getElementById("searchModal");
  const box   = document.getElementById("searchBox");
  if (!modal || !box) return;
  box.style.transform = "scale(0.95)";
  box.style.opacity   = "0";
  setTimeout(() => {
    modal.classList.remove("flex");
    modal.classList.add("hidden");
  }, 250);
}

function performSearch() {
  const input = document.getElementById("searchInput");
  if (!input) return;

  currentSearch = input.value.trim();
  document.getElementById("suggestions")?.classList.add("hidden");
  closeSearch();
  applyFilters(true);
}

/* ─────────────────────────────────────────────
   DOM READY
───────────────────────────────────────────── */
document.addEventListener("DOMContentLoaded", () => {

  /* ── Hero Carousel ── */
  const imgs = document.querySelectorAll(".carousel-img");
  let heroIdx = 0;
  if (imgs.length > 1) {
    setInterval(() => {
      imgs[heroIdx].classList.replace("opacity-100", "opacity-0");
      heroIdx = (heroIdx + 1) % imgs.length;
      imgs[heroIdx].classList.replace("opacity-0", "opacity-100");
    }, 5000);
  }

  /* ── Mobile menu ── */
  window.toggleMenu = function () {
    const menu  = document.getElementById("mobileMenu");
    const iMenu = document.getElementById("iconMenu");
    const iClose= document.getElementById("iconClose");
    if (!menu) return;
    const hidden = menu.classList.toggle("hidden");
    if (iMenu)  iMenu.style.display  = hidden ? "block" : "none";
    if (iClose) iClose.style.display = hidden ? "none"  : "block";
  };

  window.closeMobileMenu = function () {
    const menu  = document.getElementById("mobileMenu");
    const iMenu = document.getElementById("iconMenu");
    const iClose= document.getElementById("iconClose");
    if (menu)  menu.classList.add("hidden");
    if (iMenu)  iMenu.style.display  = "block";
    if (iClose) iClose.style.display = "none";
  };

  document.addEventListener("click", e => {
    const menu = document.getElementById("mobileMenu");
    if (menu && !e.target.closest("#hamburgerBtn") && !menu.contains(e.target)) {
      closeMobileMenu();
    }
  });

  /* ── Search modal backdrop & keyboard ── */
  document.getElementById("searchModal")?.addEventListener("click", e => {
    if (e.target === document.getElementById("searchModal")) closeSearch();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeSearch(); });

  /* ── Suggestions ── */
  const searchInput   = document.getElementById("searchInput");
  const suggestionBox = document.getElementById("suggestions");

  const suggestionData = [
    "Nyarutarama","Kibagabaga","Kacyiru","Gacuriro","Kimihurura","Nyamirambo",
    "2 bed","3 bed","4 bed","5 bed","6 bed"
  ];

  if (searchInput && suggestionBox) {
    searchInput.addEventListener("input", function () {
      const val = this.value.toLowerCase().trim();
      suggestionBox.innerHTML = "";
      if (!val) { suggestionBox.classList.add("hidden"); return; }

      const matches = suggestionData.filter(s => s.toLowerCase().includes(val));
      if (!matches.length) { suggestionBox.classList.add("hidden"); return; }

      matches.forEach(m => {
        const div = document.createElement("div");
        div.textContent = m;
        div.className   = "px-4 py-2 hover:bg-indigo-50 cursor-pointer text-sm";
        div.addEventListener("click", () => {
          searchInput.value = m;
          suggestionBox.classList.add("hidden");
        });
        suggestionBox.appendChild(div);
      });
      suggestionBox.classList.remove("hidden");
    });

    /* Also trigger search on Enter */
    searchInput.addEventListener("keydown", e => {
      if (e.key === "Enter") performSearch();
    });

    document.addEventListener("click", e => {
      if (!searchInput.contains(e.target) && !suggestionBox.contains(e.target)) {
        suggestionBox.classList.add("hidden");
      }
    });
  }

  /* ── Scroll animation ── */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("show"); });
  }, { threshold: 0.1 });
  document.querySelectorAll(".fade-up").forEach(el => observer.observe(el));

  /* ── Feather icons ── */
  if (window.feather) feather.replace();

  /* ── Init: show page 1, all properties ── */
  applyFilters(false);
});
