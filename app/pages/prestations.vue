<template>
    <div class="page">
        <PageHeader
            :overline="prestationsPage.overline"
            :title="prestationsPage.title"
            :intro-short="prestationsPage.introShort"
            bordered
        >
            {{ prestationsPage.intro }}
        </PageHeader>

        <div class="filters">
            <ChipFilter v-model="active" label="Filtrer les prestations" :options="filterOptions" @update:model-value="refresh" />
        </div>

        <div ref="root" class="categories">
            <section
                v-for="category in categories"
                v-show="!active || active === category.id"
                :key="category.id"
                class="category"
                :aria-labelledby="`categorie-${category.id}`"
            >
                <div class="category-head" data-animate>
                    <h2 :id="`categorie-${category.id}`" class="category-title">{{ category.title }}</h2>
                    <p class="category-note hide-mobile">{{ category.note }}</p>
                </div>
                <ul class="category-list">
                    <ServiceRow v-for="prestation in category.items" :key="prestation.id" :prestation="prestation" data-animate />
                </ul>
            </section>

            <HelpAside
                data-animate
                :title="prestationsPage.help.title"
                :text="prestationsPage.help.text"
                :text-short="prestationsPage.help.textShort"
                :cta="prestationsPage.help.cta"
                :to="{ path: '/reservation', query: { prestation: prestationsPage.help.prestation } }"
            />
        </div>
    </div>
</template>

<script setup lang="ts">
import type { ChipOption } from '~/components/ui/ChipFilter.vue';
import { prestationsPage } from '~/data/prestations';

/* Carte lue dans la base (administrable) ; page régénérée toutes les heures */
const { data } = await useFetch('/api/services', { key: 'carte-prestations' });
const categories = computed(() => data.value ?? []);

const { $ScrollTrigger } = useNuxtApp();
const root = ref<HTMLElement | null>(null);
const active = ref<string | null>(null);

const filterOptions: ChipOption[] = [
    { value: null, label: 'Tout voir' },
    ...categories.value.map((category) => ({ value: category.id, label: category.title })),
];

useSectionAnimation(root);

function refresh() {
    nextTick(() => $ScrollTrigger.refresh());
}

useSeoMeta({
    title: 'Prestations et tarifs',
    description: "Carte et tarifs de Maison Ondine (Paris 3e) : coupes, couleurs végétales, balayages, soins et chignons d'occasion. Diagnostic du cuir chevelu offert.",
});
</script>

<style scoped>
.filters {
    padding: 6px 22px 14px;
    border-bottom: var(--line-soft);
}

.categories {
    display: flex;
    flex-direction: column;
    padding: 0 22px 30px;
}

.category-head {
    padding: 22px 0 10px;
}

.category-title {
    font-size: 28px;
}

.category-note {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.categories > :last-child {
    margin-top: 30px;
}

@media (min-width: 640px) {
    .filters {
        padding: 24px var(--gutter);
        background-color: var(--color-surface);
    }

    .categories {
        gap: 56px;
        padding: 20px var(--gutter) 80px;
    }

    .category {
        display: flex;
        flex-direction: column;
        gap: 6px;
    }

    .category-head {
        display: flex;
        flex-wrap: wrap;
        align-items: baseline;
        gap: 4px 18px;
        padding: 36px 0 14px;
    }

    .category-title {
        font-size: 36px;
    }

    .categories > :last-child {
        margin-top: 0;
    }
}
</style>
