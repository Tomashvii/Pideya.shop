// En GitHub Pages, restaura la ruta interna que guardó 404.html (ver scripts/pages-404.mjs).
try {
  var target = sessionStorage.getItem('spa-redirect')
  sessionStorage.removeItem('spa-redirect')
  if (target && target.indexOf(location.pathname) === 0) history.replaceState(null, '', target)
} catch (e) {}
