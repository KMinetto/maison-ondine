<template>
    <li :id="prestation.id" class="row-item">
        <NuxtLink :to="{ path: '/reservation', query: { prestation: prestation.id } }" class="row">
            <span class="row-main">
                <span class="row-name">{{ prestation.name }}</span>
                <span class="row-detail hide-mobile">{{ prestation.detail }}</span>
                <span class="row-duration only-mobile">{{ formatDuration(prestation.duration) }}</span>
            </span>
            <span class="row-duration hide-mobile">{{ formatDuration(prestation.duration) }}</span>
            <span class="row-price">{{ formatPrice(prestation.price) }}</span>
            <span class="row-cta">
                <span class="hide-mobile">Réserver</span>
                <span class="only-mobile" aria-hidden="true">→</span>
            </span>
        </NuxtLink>
    </li>
</template>

<script setup lang="ts">
import type { Prestation } from '~/data/prestations';

defineProps<{
    prestation: Prestation
}>();
</script>

<style scoped>
.row-item {
    scroll-margin-top: calc(var(--header-h) + 24px);
}

.row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 16px 0;
    border-top: var(--line-soft);
    transition:
        background-color var(--transition),
        padding var(--transition);
}

.row-main {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.row-name {
    font-family: var(--font-display);
    font-size: 22px;
    line-height: 1.1;
}

.row-detail {
    font-size: var(--fs-body-s);
    line-height: 1.5;
    color: var(--color-text-muted);
}

.row-duration {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.row-price {
    margin-left: auto;
    font-family: var(--font-display);
    font-size: 21px;
    white-space: nowrap;
}

.row-cta {
    color: var(--color-accent);
}

.row-item:target .row {
    background-color: var(--color-selected);
}

@media (min-width: 640px) {
    .row {
        display: grid;
        grid-template-columns: 1.5fr .5fr .4fr auto;
        gap: 24px;
        padding: 22px 20px 22px 0;
    }

    .row:hover,
    .row-item:target .row {
        padding-left: 12px;
        background-color: var(--color-surface);
    }

    .row-main {
        gap: 5px;
    }

    .row-name {
        font-size: 25px;
    }

    .row-duration {
        font-size: var(--fs-body-s);
        letter-spacing: .04em;
        color: var(--color-text-soft);
    }

    .row-price {
        font-size: 25px;
        text-align: right;
    }

    .row-cta {
        padding-bottom: 1px;
        border-bottom: var(--line-width) solid transparent;
        font-size: var(--fs-small);
        letter-spacing: var(--tracking-button);
        text-transform: uppercase;
        transition: border-color var(--transition);
    }

    .row:hover .row-cta {
        border-color: currentColor;
    }
}

@media (prefers-reduced-motion: reduce) {
    .row {
        transition: background-color var(--transition);
    }
}
</style>
