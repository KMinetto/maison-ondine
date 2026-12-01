<template>
    <div class="layout">
        <SkipLink />
        <div class="layout-header">
            <AppHeader />
        </div>
        <div id="smooth-wrapper">
            <div id="smooth-content">
                <main id="contenu" class="layout-main" tabindex="-1">
                    <slot />
                </main>
                <AppFooter />
            </div>
        </div>
        <ClientOnly>
            <CookieBanner />
        </ClientOnly>
    </div>
</template>

<script setup lang="ts">
/* Layout public : en-tête fixe, contenu dans ScrollSmoother, footer. */
const { $ScrollTrigger, $ScrollSmoother } = useNuxtApp();

onMounted(() => {
    useSmoother();
    document.fonts.ready.then(() => $ScrollTrigger.refresh());
});

/* En quittant le site public (tunnel, compte), le défilement redevient natif */
onBeforeUnmount(() => {
    $ScrollSmoother.get()?.kill();
});
</script>

<style scoped>
.layout-header {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    z-index: 100;
}

.layout-main {
    padding-top: var(--header-h);
}
</style>
