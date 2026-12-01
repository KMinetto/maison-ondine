<template>
    <div class="booking-layout">
        <SkipLink />
        <slot />
        <ClientOnly>
            <CookieBanner />
        </ClientOnly>
    </div>
</template>

<script setup lang="ts">
/* Tunnel de réservation : en-tête propre à chaque page, ni footer ni ScrollSmoother. */
</script>

<style scoped>
.booking-layout {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background-color: var(--color-bg);
}
</style>
