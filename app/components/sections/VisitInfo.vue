<template>
    <section ref="root" class="visit" aria-labelledby="visit-title">
        <div class="visit-head" data-animate>
            <h2 id="visit-title" class="visit-title">Venir à la maison</h2>
            <TextLink to="/contact">Toutes les informations de contact →</TextLink>
        </div>
        <div class="visit-cards">
            <div class="visit-card" data-animate>
                <h3 class="overline">Horaires</h3>
                <dl class="visit-hours">
                    <div v-for="row in site.openingHours" :key="row.label" class="visit-hours-row">
                        <dt>{{ row.label }}</dt>
                        <dd>{{ row.value }}</dd>
                    </div>
                </dl>
            </div>
            <div class="visit-card" data-animate>
                <h3 class="overline">Accès</h3>
                <address class="visit-big">
                    {{ site.address.street }}<br>
                    {{ site.address.postalCode }} {{ site.address.city }}
                </address>
                <p class="visit-text">
                    {{ site.address.metro }}<br>
                    {{ site.address.entrance }}
                </p>
            </div>
            <div class="visit-card" data-animate>
                <h3 class="overline">Nous joindre</h3>
                <a :href="site.phone.href" class="visit-big">{{ site.phone.label }}</a>
                <p class="visit-text">
                    <a :href="`mailto:${site.email}`">{{ site.email }}</a><br>
                    {{ site.responseTime }}
                </p>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import { site } from '~/data/site';

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);
</script>

<style scoped>
.visit {
    display: flex;
    flex-direction: column;
    gap: 28px;
    padding: 48px 22px;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.visit-head {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
}

.visit-title {
    font-size: 34px;
    line-height: 1.08;
}

.visit-cards {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
}

.visit-card {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 24px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
}

.visit-card h3 {
    font-family: var(--font-text);
}

.visit-hours {
    font-size: var(--fs-input);
}

.visit-hours-row {
    display: flex;
    justify-content: space-between;
    padding: 9px 0;
    border-top: var(--line-soft);
}

.visit-hours-row dt {
    color: var(--color-text-muted);
}

.visit-big {
    font-family: var(--font-display);
    font-size: 26px;
    font-style: normal;
    line-height: 1.15;
}

.visit-text {
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .visit {
        gap: 38px;
        padding: 96px var(--gutter);
    }

    .visit-head {
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-end;
    }

    .visit-title {
        font-size: 46px;
    }

    .visit-cards {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
    }

    .visit-card {
        padding: 32px;
    }
}
</style>
