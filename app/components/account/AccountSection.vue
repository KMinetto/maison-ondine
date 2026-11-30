<template>
    <section class="acc-section" :class="`acc-section--${tone}`" :aria-labelledby="titleId">
        <h2 :id="titleId" class="acc-section-title">{{ title }}</h2>
        <slot />
    </section>
</template>

<script setup lang="ts">
/* Carte de section des pages Mes informations et Mes préférences. */
withDefaults(defineProps<{ title: string, tone?: 'paper' | 'sand' }>(), { tone: 'paper' });
const titleId = useId();
</script>

<style scoped>
.acc-section {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 24px 20px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-paper);
}

.acc-section--sand {
    background: var(--color-surface);
}

.acc-section-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: var(--fw-regular);
    line-height: 1.12;
}

@media (min-width: 640px) {
    .acc-section {
        padding: 32px;
    }

    .acc-section-title {
        font-size: 28px;
    }
}
</style>
