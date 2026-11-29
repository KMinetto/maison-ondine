// https://nuxt.com/docs/api/configuration/nuxt-config
const revealFallback = `
(function (root) {
  root.classList.add('js');
  setTimeout(function () {
    if (!root.classList.contains('anim-ready')) root.classList.remove('js');
  }, 5000);
})(document.documentElement);
`


export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
  css: ['~/assets/css/tokens.css', '~/assets/css/base.css', '~/assets/css/utilities.css'],
  modules: ['@nuxt/fonts', '@nuxt/image', '@nuxtjs/sitemap'],
  components: [{ path: '~/components', pathPrefix: false }],
  site: {
    url: 'https://maison-ondine.fr',
    name: 'Maison Ondine'
  },
  sitemap: {
    exclude: ['/styleguide']
  },
  app: {
    head: {
      htmlAttrs: { lang: 'fr' },
      titleTemplate: '%s · Maison Ondine',
      meta: [{ name: 'theme-color', content: '#fbf7f1'}],
      script: [
        {
          innerHTML: revealFallback,
          tagPosition: 'head'
        }
      ]
    }
  },
  fonts: {
    defaults: { subsets: ['latin'], styles: ['normal'] },
    families: [
      { name: 'Cormorant Garamond', provider: 'google', weights: [400], styles: ['normal', 'italic'] },
      { name: 'Jost', provider: 'google', weights: [400, 500] }
    ]
  },
  image: {
    format: ['webp'],
    quality: 80
  },
  routeRules: {
    '/_ipx/**': { headers: { 'cache-control': 'public, max-age=2592000' } },
    // Pages publiques prérendues (SSG) ; compte et admin resteront en SSR/CSR
    '/': { prerender: true },
    '/prestations': { prerender: true },
    '/salon': { prerender: true },
    '/equipe': { prerender: true },
    '/contact': { prerender: true },
    '/cartes-cadeaux': { prerender: true },
    '/mentions-legales': { prerender: true },
  },
  nitro: {
    prerender: {
      // Le tunnel (/reservation) et l'espace client (/connexion) arrivent aux lots 3 et 5
      crawlLinks: false,
    },
  }
});