// https://nuxt.com/docs/api/configuration/nuxt-config

/*
 * Adresse publique du site (liens canoniques, sitemap, Open Graph, liens des e-mails) :
 * NUXT_PUBLIC_SITE_URL, sinon le domaine de production Vercel, sinon le serveur local.
 */
const siteUrl = (process.env.NUXT_PUBLIC_SITE_URL
  || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'))
  .replace(/\/$/, '');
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
  experimental: {
    // Pages liées préchargées au survol ou au toucher, et non dès qu'un lien est visible :
    // moins de requêtes au chargement sur mobile
    defaults: { nuxtLink: { prefetchOn: { visibility: false, interaction: true } } },
  },
  devtools: { enabled: true },
  css: ['~/assets/css/tokens.css', '~/assets/css/base.css', '~/assets/css/utilities.css'],
  modules: ['@nuxt/fonts', '@nuxt/image', '@nuxtjs/sitemap', '@nuxtjs/supabase'],
  components: [{ path: '~/components', pathPrefix: false }],
  site: {
    url: siteUrl,
    name: 'Maison Ondine'
  },
  runtimeConfig: {
    // E-mails (lot 6) : NUXT_BREVO_API_KEY, NUXT_MAIL_FROM… — voir .env.example
    brevoApiKey: '',
    mailFrom: '',
    mailFromName: 'Maison Ondine',
    mailReplyTo: '',
    contactTo: '',
    public: {
      // Adresse publique du site, utilisée dans les liens des e-mails et SMS (NUXT_PUBLIC_SITE_URL)
      siteUrl,
    },
  },
  supabase: {
    // Pas de redirection vers une page de connexion tant que l'espace client n'existe pas (lot 5)
    redirect: false,
    // Types générés plus tard avec `npx supabase gen types` ; en attendant, lignes typées dans server/utils
    types: false,
  },
  sitemap: {
    exclude: ['/styleguide', '/reservation', '/reservation/**', '/connexion', '/connexion/**', '/mot-de-passe', '/compte', '/compte/**', '/admin', '/admin/**']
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
    // Pages publiques prérendues (SSG) ; compte et administration rendus à la demande
    '/': { prerender: true },
    // Carte et équipe lues dans la base : page régénérée au plus toutes les heures (ISR Vercel)
    '/prestations': { isr: 3600 },
    '/salon': { prerender: true },
    '/equipe': { isr: 3600 },
    '/contact': { prerender: true },
    '/cartes-cadeaux': { prerender: true },
    '/mentions-legales': { prerender: true },
    '/robots.txt': { prerender: true },
    // Tunnel : rendu dans le navigateur, données via server/api
    '/reservation': { ssr: false },
    '/reservation/**': { ssr: false },
  },
  nitro: {
    // Fichiers statiques précompressés (gzip, brotli) : servis tels quels quand le navigateur les accepte
    compressPublicAssets: true,
    prerender: {
      // Liens vers l'espace client (/connexion, lot 5) : pas d'exploration automatique
      crawlLinks: false,
    },
  }
});