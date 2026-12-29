// Prevent light/dark theme and language flash before React hydrates (external file for strict CSP).
(function () {
  try {
    var saved = localStorage.getItem('bcs_ogrojatra_theme');
    var isDark =
      saved === 'dark' ||
      (!saved && window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
    }
    var lang = localStorage.getItem('bcs_ogrojatra_lang');
    if (lang === 'en' || lang === 'bn') {
      document.documentElement.lang = lang;
    }
  } catch (e) {
    // Ignore storage access errors in restricted webviews.
  }
})();
