<template>
    <div ref="root" class="page">
        <div class="gift-page">
            <div class="gift-main">
                <div class="gift-intro" data-animate>
                    <p class="overline">{{ giftCardPage.overline }}</p>
                    <h1 class="gift-title">{{ giftCardPage.title }}</h1>
                    <p class="gift-lead">{{ giftCardPage.intro }}</p>
                </div>
                <GiftCardPicker v-model="state" data-animate />
            </div>
            <div class="gift-aside">
                <GiftCardPreview
                    :total="total"
                    :message="message"
                    :sender="state.sender.trim()"
                    :delivery-label="delivery.summary"
                    :prestation-name="prestation?.name"
                />
            </div>
        </div>

        <section class="gift-steps" aria-label="Comment ça marche">
            <ol class="gift-steps-list">
                <li v-for="step in giftCardPage.steps" :key="step.number" class="gift-step" data-animate>
                    <span class="gift-step-number" aria-hidden="true">{{ step.number }}</span>
                    <h2 class="gift-step-title">{{ step.title }}</h2>
                    <p class="gift-step-text">{{ step.text }}</p>
                </li>
            </ol>
        </section>
    </div>
</template>

<script setup lang="ts">
import { giftCardPage } from '~/data/cartes-cadeaux';

const { state, prestation, total, delivery, message } = useGiftCard();
const { $gsap, $ScrollTrigger, $ScrollSmoother } = useNuxtApp();
const root = ref<HTMLElement | null>(null);

/* Avec ScrollSmoother, position: sticky est sans effet : l'aperçu est épinglé par GSAP */
useSectionAnimation(root, (el) => {
    if (!$ScrollSmoother.get()) return;
    const aside = el.querySelector<HTMLElement>('.gift-aside');
    const container = el.querySelector<HTMLElement>('.gift-page');
    if (!aside || !container) return;

    const mm = $gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
        const offset = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) + 24;
        $gsap.set(aside, { position: 'relative', top: 'auto' });
        $ScrollTrigger.create({
            trigger: aside,
            pin: true,
            pinSpacing: false,
            start: `top ${offset}px`,
            endTrigger: container,
            end: () => `bottom ${offset + aside.offsetHeight + 96}px`,
            invalidateOnRefresh: true,
        });
    });
    return () => mm.revert();
});

useSeoMeta({
    title: 'Cartes cadeaux',
    description: 'Offrir une carte cadeau Maison Ondine : montant libre ou prestation, envoyée par e-mail, à imprimer ou à retirer au salon (Paris 3e).',
});
</script>

<style scoped>
.gift-page {
    display: grid;
    grid-template-columns: 1fr;
    gap: 40px;
    padding: 36px 22px 56px;
}

.gift-main {
    display: flex;
    flex-direction: column;
    gap: 34px;
    min-width: 0;
}

.gift-intro {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.gift-title {
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.gift-lead {
    max-width: 520px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.gift-steps {
    padding: 48px 22px;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.gift-steps-list {
    display: grid;
    grid-template-columns: 1fr;
    gap: 32px;
}

.gift-step {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.gift-step-number {
    font-family: var(--font-display);
    font-size: 15px;
    letter-spacing: .2em;
    color: var(--color-accent);
}

.gift-step-title {
    font-size: 26px;
    line-height: 1.12;
}

.gift-step-text {
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

@media (min-width: 1024px) {
    .gift-page {
        grid-template-columns: 1.1fr .9fr;
        align-items: start;
        gap: 72px;
        padding: 84px var(--gutter) 96px;
    }

    .gift-title {
        font-size: 64px;
    }

    .gift-lead {
        font-size: var(--fs-body);
    }

    /* Sans ScrollSmoother (tactile, mouvement réduit) ; sinon épinglé par GSAP */
    .gift-aside {
        position: sticky;
        top: calc(var(--header-h) + 24px);
    }

    .gift-steps {
        padding: 88px var(--gutter);
    }

    .gift-steps-list {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 24px;
    }

    .gift-step-title {
        font-size: 28px;
    }
}
</style>
