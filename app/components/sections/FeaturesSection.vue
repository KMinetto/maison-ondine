<template>
    <section ref="root" class="features" aria-label="Nos engagements">
        <div v-for="item in items" :key="item.number" class="feature" data-animate>
            <span class="feature-number" aria-hidden="true">{{ item.number }}</span>
            <h2 class="feature-title">{{ item.title }}</h2>
            <p class="feature-text">{{ item.text }}</p>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { Feature } from '~/data/home';

defineProps<{
    items: Feature[]
}>();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.features {
    display: grid;
    grid-template-columns: 1fr;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.feature {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 32px 22px;
    border-bottom: var(--line-soft);
}

.feature:last-child {
    border-bottom: 0;
}

.feature-number {
    font-family: var(--font-display);
    font-size: 15px;
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--color-accent);
}

.feature-title {
    font-size: 27px;
    line-height: 1.15;
}

.feature-text {
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .features {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .feature {
        padding: 44px 40px;
        border-bottom: 0;
        border-right: var(--line-soft);
    }

    .feature:first-child {
        padding-left: var(--gutter);
    }

    .feature:last-child {
        border-right: 0;
    }
}
</style>
