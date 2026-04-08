/* ── Hero Carousel ── */
  const images = document.querySelectorAll(".carousel-img");
  let current = 0;
  function changeHeroImage() {
    images[current].classList.replace("opacity-100", "opacity-0");
    current = (current + 1) % images.length;
    images[current].classList.replace("opacity-0", "opacity-100");
  }
  setInterval(changeHeroImage, 5000);

  /* ── Mobile Menu ── */
  function toggleMenu() {
    document.getElementById("mobileMenu").classList.toggle("hidden");
  }
  function closeMobileMenu() {
    document.getElementById("mobileMenu").classList.add("hidden");
  }

  /* Close mobile menu when clicking outside */
  document.addEventListener("click", function(e) {
    const menu = document.getElementById("mobileMenu");
    const btn  = e.target.closest('button[onclick="toggleMenu()"]');
    if (!btn && !menu.contains(e.target)) {
      menu.classList.add("hidden");
    }
  });

  /* ── Property Filter ── */
  function filterProperties(type, button) {
    document.querySelectorAll(".property-card").forEach(card => {
      const show = type === "all" || card.dataset.type === type;
      card.style.display = show ? "block" : "none";
    });
    document.querySelectorAll(".tab-btn").forEach(tab => {
      tab.classList.remove("bg-indigo-600", "text-white");
      tab.classList.add("bg-gray-200");
    });
    button.classList.replace("bg-gray-200", "bg-indigo-600");
    button.classList.add("text-white");
  }

  /* ── Search Modal ── */
  function openSearch() {
    const modal = document.getElementById("searchModal");
    const box   = document.getElementById("searchBox");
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
    box.style.transform = "scale(0.95)";
    box.style.opacity   = "0";
    setTimeout(() => modal.classList.replace("flex", "hidden"), 250);
  }
  document.getElementById("searchModal").addEventListener("click", function(e) {
    if (e.target === this) closeSearch();
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape") closeSearch(); });

  /* ── Scroll Fade-up ── */
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) e.target.classList.add("show"); });
  }, { threshold: 0.1 });
  document.querySelectorAll(".fade-up").forEach(el => observer.observe(el));

  /* ── Feather Icons ── */
  feather.replace();