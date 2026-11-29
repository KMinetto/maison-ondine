<template>
    <div class="layout">
        <div class="layout-header">
            <AppHeader />
        </div>
        <div id="smooth-wrapper">
            <div id="smooth-content">
                <main class="layout-main">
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
const { $ScrollTrigger } = useNuxtApp();

onMounted(() => {
    useSmoother();
    document.fonts.ready.then(() => $ScrollTrigger.refresh());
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
