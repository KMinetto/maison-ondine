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
  modules: ['@nuxt/fonts', '@nuxt/image', '@nuxtjs/sitemap', '@nuxtjs/supabase'],
  components: [{ path: '~/components', pathPrefix: false }],
  site: {
    url: 'https://maison-ondine.fr',
    name: 'Maison Ondine'
  },
  supabase: {
    // Pas de redirection vers une page de connexion tant que l'espace client n'existe pas (lot 5)
    redirect: false,
    // Types générés plus tard avec `npx supabase gen types` ; en attendant, lignes typées dans server/utils
    types: false,
  },
  sitemap: {
    exclude: ['/styleguide', '/reservation', '/reservation/**', '/connexion', '/connexion/**', '/mot-de-passe', '/compte', '/compte/**']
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
    // Tunnel : rendu dans le navigateur, données via server/api
    '/reservation': { ssr: false },
    '/reservation/**': { ssr: false },
  },
  nitro: {
    prerender: {
      // Liens vers l'espace client (/connexion, lot 5) : pas d'exploration automatique
      crawlLinks: false,
    },
  }
});