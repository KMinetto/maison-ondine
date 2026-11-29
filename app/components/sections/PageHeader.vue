<template>
    <header ref="root" class="page-header" :class="{ 'page-header--bordered': bordered }">
        <div class="page-header-titles" data-animate>
            <p class="overline page-header-overline">{{ overline }}</p>
            <h1 class="page-header-title">{{ title }}</h1>
        </div>
        <p v-if="$slots.default" data-animate class="page-header-intro" :class="{ 'hide-mobile': introShort }">
            <slot />
        </p>
        <p v-if="introShort" data-animate class="page-header-intro only-mobile">{{ introShort }}</p>
    </header>
</template>

<script setup lang="ts">
defineProps<{
    overline: string
    title: string
    /** Variante courte de l'introduction sous 640 px */
    introShort?: string
    /** Filet bas et espacement serré (carte des prestations) */
    bordered?: boolean
}>();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.page-header {
    display: grid;
    grid-template-columns: 1fr;
    gap: 12px;
    padding: 34px 22px 18px;
}

.page-header-titles {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.page-header-overline {
    font-size: var(--fs-micro);
}

.page-header-title {
    font-size: 48px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.page-header-intro {
    font-size: var(--fs-body-s);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

@media (min-width: 640px) {
    .page-header {
        gap: 24px;
        padding: 64px var(--gutter) 48px;
    }

    .page-header-titles {
        gap: 18px;
    }

    .page-header-overline {
        font-size: var(--fs-label);
    }

    .page-header-intro {
        max-width: 560px;
        font-size: var(--fs-input);
    }
}

@media (min-width: 1024px) {
    .page-header {
        grid-template-columns: 1fr .8fr;
        align-items: end;
        gap: 60px;
        padding: 84px var(--gutter) 56px;
    }

    .page-header-title {
        font-size: 72px;
    }

    .page-header-intro {
        padding-bottom: 8px;
        font-size: var(--fs-body);
    }

    .page-header--bordered {
        padding: 76px var(--gutter) 44px;
        border-bottom: var(--line-soft);
    }

    .page-header--bordered .page-header-title {
        font-size: 64px;
        line-height: 1;
    }

    .page-header--bordered .page-header-intro {
        font-size: var(--fs-input);
    }
}
</style>
