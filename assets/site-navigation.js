const menuIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" /></svg>';
const closeIcon = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18" /></svg>';
const isArabic = document.documentElement.lang === "ar";
const navigationLabels = isArabic
  ? { open: "فتح قائمة التنقل", close: "إغلاق قائمة التنقل" }
  : { open: "Open navigation menu", close: "Close navigation menu" };

function closeNavigation(navigation, menuButton) {
  navigation.classList.remove("is-open");
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-label", navigationLabels.open);
  menuButton.innerHTML = menuIcon;
}

function openNavigation(navigation, menuButton) {
  navigation.classList.add("is-open");
  menuButton.setAttribute("aria-expanded", "true");
  menuButton.setAttribute("aria-label", navigationLabels.close);
  menuButton.innerHTML = closeIcon;
}

function createMenuButton() {
  const menuButton = document.createElement("button");
  menuButton.className = "menu-toggle";
  menuButton.type = "button";
  menuButton.setAttribute("aria-label", navigationLabels.open);
  menuButton.setAttribute("aria-expanded", "false");
  menuButton.setAttribute("aria-controls", "primary-navigation");
  menuButton.innerHTML = menuIcon;
  return menuButton;
}

function setupMobileMenu(header, navigation) {
  const menuButton = createMenuButton();
  navigation.id = "primary-navigation";
  header.append(menuButton);

  menuButton.addEventListener("click", () => {
    const isOpen = menuButton.getAttribute("aria-expanded") === "true";
    if (isOpen) {
      closeNavigation(navigation, menuButton);
    } else {
      openNavigation(navigation, menuButton);
    }
  });

  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) closeNavigation(navigation, menuButton);
  });

  document.addEventListener("click", (event) => {
    if (!event.composedPath().includes(header)) closeNavigation(navigation, menuButton);
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && navigation.classList.contains("is-open")) {
      closeNavigation(navigation, menuButton);
      menuButton.focus();
    }
  });
}

function setupLanguageLink(navigation) {
  const languageLink = document.createElement("a");
  languageLink.className = "language-link";
  languageLink.href = isArabic ? "/" : "/ar/";
  languageLink.lang = isArabic ? "en" : "ar";
  languageLink.textContent = isArabic ? "English" : "العربية";
  navigation.append(languageLink);
}

function setupActiveNavigation(navigation) {
  const navigationLinks = Array.from(navigation.querySelectorAll('a[href^="#"]'));
  const observedSections = navigationLinks
    .map((link) => document.querySelector(link.hash))
    .filter(Boolean);

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      navigationLinks.forEach((link) => {
        const isCurrent = link.hash === `#${entry.target.id}`;
        link.classList.toggle("active", isCurrent);
        if (isCurrent) {
          link.setAttribute("aria-current", "location");
        } else {
          link.removeAttribute("aria-current");
        }
      });
    });
  }, { rootMargin: "-20% 0px -65%", threshold: 0 });

  observedSections.forEach((section) => observer.observe(section));
}

function setupAccessibility() {
  const skipLink = document.createElement("a");
  skipLink.className = "skip-link";
  skipLink.href = "#home";
  skipLink.textContent = isArabic ? "انتقل إلى المحتوى" : "Skip to content";
  document.body.prepend(skipLink);

  const projectSearch = document.querySelector(".project-search input");
  if (projectSearch && !projectSearch.getAttribute("aria-label")) {
    projectSearch.setAttribute("aria-label", "Search projects");
  }
}

function enhanceRenderedPortfolio() {
  const header = document.querySelector(".site-header");
  const navigation = header?.querySelector("nav");
  if (!header || !navigation) return false;

  setupMobileMenu(header, navigation);
  setupLanguageLink(navigation);
  setupActiveNavigation(navigation);
  setupAccessibility();
  return true;
}

function initialisePortfolio() {
  if (enhanceRenderedPortfolio()) return;

  const root = document.querySelector("#root");
  if (!root) return;

  const observer = new MutationObserver(() => {
    if (enhanceRenderedPortfolio()) observer.disconnect();
  });
  observer.observe(root, { childList: true, subtree: true });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initialisePortfolio, { once: true });
} else {
  initialisePortfolio();
}
