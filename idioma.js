const languageUrl = new URL(location.href);
const isEnglish = languageUrl.searchParams.get('lang') === 'en';

if (isEnglish) {
  document.documentElement.lang = 'en';
  document.querySelectorAll('[data-en]').forEach(element => {
    element.textContent = element.dataset.en;
  });
  document.querySelectorAll('[data-en-aria]').forEach(element => {
    element.setAttribute('aria-label', element.dataset.enAria);
  });
  document.querySelectorAll('[data-en-alt]').forEach(element => {
    element.setAttribute('alt', element.dataset.enAlt);
  });
  document.querySelectorAll('[data-en-content]').forEach(element => {
    element.setAttribute('content', element.dataset.enContent);
  });
  document.querySelectorAll('a[href]:not([href^="#"])').forEach(link => {
    const target = new URL(link.href);
    if (target.origin !== location.origin || !target.pathname.endsWith('.html')) return;
    target.searchParams.set('lang', 'en');
    link.href = target.href;
  });
}

const languageToggle = document.querySelector('.language-toggle');
languageToggle.hidden = false;
languageToggle.setAttribute('aria-label', isEnglish ? 'Switch to Portuguese' : 'Alternar para inglês');
languageToggle.addEventListener('click', () => {
  if (isEnglish) {
    languageUrl.searchParams.delete('lang');
  } else {
    languageUrl.searchParams.set('lang', 'en');
  }
  languageUrl.hash = location.hash;
  location.replace(languageUrl.href);
});
