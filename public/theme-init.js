// Aplica el tema guardado antes de pintar para evitar un destello.
try {
  var t = localStorage.getItem('pideya.theme')
  if (t === 'light' || t === 'dark') {
    document.documentElement.dataset.theme = t
    if (t === 'light') document.querySelector('meta[name="theme-color"]').setAttribute('content', '#f4f6fa')
  }
} catch (e) {}
