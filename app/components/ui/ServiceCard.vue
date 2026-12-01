<template>
    <NuxtLink :to="to" class="card" :class="`card--${variant}`">
        <ImagePlaceholder
            class="card-media"
            :src="image"
            :alt="alt"
            :label="imageLabel"
            sizes="xs:100vw sm:100vw md:33vw"
            focus="center 25%"
        />
        <div class="card-content">
            <span v-if="category && variant === 'featured'" class="card-category">{{ category }}</span>
            <h3 class="card-title">{{ name }}</h3>
            <p v-if="description && variant === 'featured'" class="card-text">{{ description }}</p>
            <div class="card-meta">
                <span class="card-time">{{ formatDuration(duration) }}</span>
                <span class="card-price">{{ formatPrice(price) }}</span>
            </div>
        </div>
    </NuxtLink>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

withDefaults(
    defineProps<{
        to: RouteLocationRaw
        name: string
        /** Durée en minutes */
        duration: number
        price: number | null
        category?: string
        description?: string
        image?: string
        alt?: string
        imageLabel?: string
        /** compact : charte (section 01) · featured : services phares de l'accueil */
        variant?: 'compact' | 'featured'
    }>(),
    { variant: 'featured', alt: '' },
);
</script>

<style scoped>
.card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    color: inherit;
    transition:
        border-color var(--transition),
        box-shadow var(--transition),
        transform var(--transition);
}

.card:hover {
    border-color: var(--color-accent);
}

.card-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 12px;
}

.card-category {
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-accent);
}

.card-title {
    line-height: 1.08;
}

.card-text {
    flex: 1;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.card-meta {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.card-price {
    font-family: var(--font-display);
    color: var(--color-text);
}

/* Compact : carte de la charte */
.card--compact {
    gap: 12px;
    max-width: 340px;
    padding: 24px;
}

.card--compact:hover {
    transform: translateY(var(--lift-md));
    box-shadow: var(--shadow-hover);
}

.card--compact .card-media {
    height: 88px;
    border-radius: 2px;
}

.card--compact .card-title {
    font-size: 26px;
    line-height: 1.1;
}

.card--compact .card-price {
    font-size: 21px;
}

/* Featured : services phares */
.card--featured:hover {
    transform: translateY(var(--lift-lg));
    box-shadow: var(--shadow-hover-lg);
}

.card--featured .card-media {
    flex-shrink: 0;
    height: 230px;
}

.card--featured .card-content {
    padding: 26px 26px 28px;
}

.card--featured .card-title {
    font-size: 30px;
}

.card--featured .card-meta {
    margin-top: 6px;
    padding-top: 16px;
    border-top: var(--line-soft);
}

.card--featured .card-price {
    font-size: 23px;
}

@media (prefers-reduced-motion: reduce) {
    .card {
        transition: border-color var(--transition);
    }

    .card:hover {
        transform: none;
    }
}
</style>
