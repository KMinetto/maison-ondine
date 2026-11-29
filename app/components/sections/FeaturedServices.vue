<template>
    <section ref="root" class="featured" aria-labelledby="featured-title">
        <div class="featured-head">
            <div class="featured-titles" data-animate>
                <p class="overline featured-overline">Services phares</p>
                <h2 id="featured-title" class="featured-title">Trois gestes de la maison</h2>
            </div>
            <TextLink to="/prestations" class="hide-mobile" data-animate>Toutes les prestations →</TextLink>
        </div>

        <!-- ≥ 640 px : cartes -->
        <div class="featured-cards hide-mobile">
            <ServiceCard v-for="service in services" :key="service.id" v-bind="service" data-animate />
        </div>

        <!-- < 640 px : liste compacte (maquette 07) -->
        <ul class="featured-list only-mobile">
            <li v-for="service in services" :key="service.id" data-animate>
                <NuxtLink :to="service.to" class="featured-row">
                    <ImagePlaceholder class="featured-thumb" :src="service.image" sizes="68px" />
                    <span class="featured-row-text">
                        <span class="featured-row-name">{{ service.name }}</span>
                        <span class="featured-row-meta">{{ formatDuration(service.duration) }} · {{ formatPrice(service.price) }}</span>
                    </span>
                    <span class="featured-row-arrow" aria-hidden="true">→</span>
                </NuxtLink>
            </li>
        </ul>
        <NuxtLink to="/prestations" class="featured-all only-mobile" data-animate>Toutes les prestations</NuxtLink>
    </section>
</template>

<script setup lang="ts">
import type { FeaturedService } from '~/data/home';

defineProps<{
    services: FeaturedService[]
}>();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.featured {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 34px 22px;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.featured-titles {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.featured-overline {
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-label);
}

/* Le titre n'apparaît pas dans la maquette mobile : il reste lisible par les lecteurs d'écran */
.featured-title {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip-path: inset(50%);
    white-space: nowrap;
}

.featured-list {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.featured-row {
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 18px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    transition: border-color var(--transition);
}

.featured-row:hover {
    border-color: var(--color-accent);
}

.featured-thumb {
    flex: none;
    width: 68px;
    height: 68px;
    border-radius: 2px;
}

.featured-row-text {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
}

.featured-row-name {
    font-family: var(--font-display);
    font-size: 22px;
    line-height: 1.1;
}

.featured-row-meta {
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.featured-row-arrow {
    font-size: var(--fs-body);
    color: var(--color-accent);
}

.featured-all {
    padding-top: 6px;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    text-align: center;
    color: var(--color-accent);
}

@media (min-width: 640px) {
    .featured {
        gap: 38px;
        padding: 72px var(--gutter);
        border-top: 0;
        background-color: var(--color-bg);
    }

    .featured-head {
        display: flex;
        justify-content: space-between;
        align-items: flex-end;
        gap: 24px;
    }

    .featured-overline {
        font-size: var(--fs-label);
        letter-spacing: var(--tracking-overline);
    }

    .featured-title {
        position: static;
        width: auto;
        height: auto;
        overflow: visible;
        clip-path: none;
        white-space: normal;
        font-size: 38px;
        line-height: 1.05;
    }

    .featured-cards {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
    }
}

@media (min-width: 1024px) {
    .featured {
        padding-block: 96px;
    }

    .featured-title {
        font-size: 46px;
    }

    .featured-cards {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}
</style>
