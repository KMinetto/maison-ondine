<template>
  <NuxtLayout>
    <NuxtPage />
  </NuxtLayout>
</template>

<script setup lang="ts">
const route = useRoute();
const site = useSiteConfig()
const canonical = computed(() => new URL(route.path, site.url).href);
const nuxtApp = useNuxtApp();
const { $ScrollTrigger, $ScrollSmoother } = nuxtApp;

useHead({
  link: [{ rel: 'canonical', href: canonical }]
});

useSeoMeta({
  ogSiteName: 'Maison Ondine',
  ogType: 'website',
  ogLocale: 'fr_FR',
  ogUrl: canonical,
  ogImage: `${ site.url }/images/og/ondine.jpg`,
  ogImageWidth: 1200,
  ogImageHeight: 630,
  ogImageAlt: 'Intérieur du salon Ondine, rue de Saintonge à Paris',
  twitterCard: 'summary_large_image'
});

nuxtApp.hook('page:finish', () => {
  const smoother = $ScrollSmoother.get();
  const target = route.hash ? document.getElementById(decodeURIComponent(route.hash.slice(1))) : null;

  if (smoother) {
    const headerHeight = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 0;
    if (target) smoother.scrollTo(target, false, `top ${headerHeight + 24}px`);
    else smoother.scrollTop(0)
  }

  $ScrollTrigger.refresh();
});
</script>
