<template>
    <section ref="root" class="info-band" :aria-labelledby="titleId">
        <div class="info-band-text" data-animate>
            <h2 :id="titleId" class="info-band-title">{{ title }}</h2>
            <p class="info-band-body">{{ text }}</p>
        </div>
        <BaseButton :to="to">{{ cta }}</BaseButton>
    </section>
</template>

<script setup lang="ts">
/* Bandeau Sable : titre, texte et action (ex. « Pas de préférence ? » sur /equipe) */
withDefaults(
    defineProps<{
        title: string
        text: string
        cta: string
        to?: string
    }>(),
    { to: '/reservation' },
);

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.info-band {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
    padding: 48px 22px;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.info-band-text {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.info-band-title {
    font-size: 32px;
    line-height: 1.08;
}

.info-band-body {
    max-width: 620px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

@media (min-width: 1024px) {
    .info-band {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 60px;
        padding: 72px var(--gutter);
    }

    .info-band-title {
        font-size: 40px;
    }

    .info-band-body {
        font-size: var(--fs-body);
    }
}
</style>
