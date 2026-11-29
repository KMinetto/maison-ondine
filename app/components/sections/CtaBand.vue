<template>
    <section ref="root" class="cta" :aria-labelledby="titleId">
        <div class="cta-text" data-animate>
            <p class="cta-overline hide-mobile">{{ overline }}</p>
            <h2 :id="titleId" class="cta-title">
                <span class="hide-mobile">{{ title }}</span>
                <span class="only-mobile">{{ titleShort ?? title }}</span>
            </h2>
        </div>
        <BaseButton :to="to" variant="light" size="lg" class="cta-button">
            <span class="hide-mobile">{{ cta }}</span>
            <span class="only-mobile">{{ ctaShort ?? cta }}</span>
        </BaseButton>
    </section>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        overline: string
        title: string
        titleShort?: string
        cta: string
        ctaShort?: string
        to?: string
    }>(),
    { to: '/reservation' },
);

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);
</script>

<style scoped>
.cta {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 34px 22px;
    background-color: var(--color-accent);
    color: var(--ivoire);
}

.cta-text {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.cta-overline {
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-overline);
    text-transform: uppercase;
    opacity: .7;
}

.cta-title {
    max-width: 640px;
    font-size: 30px;
    line-height: 1.1;
}

.cta .cta-button {
    width: 100%;
    padding: 16px;
    font-size: var(--fs-small);
}

@media (min-width: 640px) {
    .cta {
        gap: 32px;
        padding: 72px var(--gutter);
    }

    .cta-title {
        font-size: 40px;
        line-height: 1.05;
    }

    .cta .cta-button {
        align-self: flex-start;
        width: auto;
        padding: 19px 38px;
        font-size: var(--fs-ui);
    }
}

@media (min-width: 1024px) {
    .cta {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 60px;
        padding-block: 88px;
    }

    .cta-title {
        font-size: 50px;
    }

    .cta .cta-button {
        align-self: center;
    }
}
</style>
