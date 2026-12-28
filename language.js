(() => {
  'use strict'
  if (!/^https?:$/.test(location.protocol)) return

  const key = 'vasquez.locale'
  const supported = ['en', 'es', 'vi']
  const url = new URL(location.href)

  // Record only a deliberate language change, never the browser's automatic choice.
  document.addEventListener('click', event => {
    const link = event.target.closest?.('.languages a[lang]')
    if (!link || event.defaultPrevented || !supported.includes(link.lang)) return
    try {
      localStorage.setItem(key, link.lang)
    } catch {
      // English uses unprefixed paths. Let the selection win even in private mode.
      if (link.lang === 'en') {
        const target = new URL(link.href)
        target.searchParams.set('lang', 'en')
        link.href = target.href
      }
    }
  })

  // Explicit translated links, history navigation and English overrides stay put.
  if (/^\/(es|vi)(\/|$)/.test(url.pathname) || url.searchParams.get('lang') === 'en') return
  if (performance.getEntriesByType?.('navigation')[0]?.type === 'back_forward') return

  let choice
  try { choice = localStorage.getItem(key) } catch {}
  if (!supported.includes(choice)) {
    if (document.referrer.startsWith(url.origin + '/')) return
    const languages = navigator.languages?.length ? navigator.languages : [navigator.language]
    choice = languages.map(tag => tag.toLowerCase().split('-')[0])
      .find(lang => supported.includes(lang)) || 'en'
  }
  if (choice === 'en') return

  // Keep the same service, campaign parameters and section without a back-button loop.
  url.pathname = '/' + choice + (url.pathname === '/index.html' ? '/' : url.pathname)
  location.replace(url.href)
})()
