<template>
    <section ref="root" class="hero">
        <div class="hero-text">
            <p class="overline hero-overline" data-animate>
                <span class="only-mobile">{{ hero.overlineShort }}</span>
                <span class="hide-mobile">{{ hero.overline }}</span>
            </p>
            <h1 class="hero-title" data-animate>
                <span v-for="line in hero.titleLines" :key="line" class="hero-line"><span>{{ line }}</span></span>
                <span class="hero-line"><em class="hero-accent">{{ hero.titleAccent }}</em></span>
            </h1>
            <p class="hero-lead" data-animate>
                <span class="only-mobile">{{ hero.textShort }}</span>
                <span class="hide-mobile">{{ hero.text }}</span>
            </p>
            <div class="hero-actions" data-animate>
                <BaseButton :to="bookingLink.to" class="hero-button">{{ bookingLink.label }}</BaseButton>
                <BaseButton to="/prestations" variant="outline" class="hide-mobile">Voir les prestations</BaseButton>
            </div>
            <p class="hero-info" data-animate>
                <span>{{ site.hours }}</span>
                <span class="hero-info-rule hide-mobile" aria-hidden="true" />
                <a :href="site.phone.href" class="hide-mobile">{{ site.phone.label }}</a>
            </p>
        </div>
        <ImagePlaceholder
            class="hero-media"
            data-animate
            :src="hero.image"
            :alt="hero.alt"
            sizes="100vw lg:50vw"
            loading="eager"
        />
    </section>
</template>

<script setup lang="ts">
import { hero } from '~/data/home';
import { bookingLink, site } from '~/data/site';

const { $gsap } = useNuxtApp();
const root = ref<HTMLElement | null>(null);

useSectionAnimation(root, (el, { claim, parallax }) => {
    claim('[data-animate]');
    const media = el.querySelector<HTMLElement>('.hero-media');

    $gsap.timeline({ defaults: { ease: 'power3.out' } })
        .from('.hero-overline', { autoAlpha: 0, y: 16, duration: .8 })
        .from('.hero-line > *', { yPercent: 105, duration: 1, stagger: .1 }, '<.1')
        .from('.hero-lead, .hero-actions > *, .hero-info', { autoAlpha: 0, y: 16, duration: .9, stagger: .1 }, '-=.6')
        .from(media ?? [], { autoAlpha: 0, duration: 1.4, ease: 'power2.out' }, 0);

    parallax('.hero-media', 'top top');
});
</script>

<style scoped>
.hero {
    display: flex;
    flex-direction: column;
}

.hero-text {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 36px 22px 30px;
}

.hero-overline {
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-label);
}

.hero-title {
    font-size: 48px;
    line-height: 1;
}

.hero-line {
    display: block;
    overflow: hidden;
    padding: .06em 0 .14em;
    margin: -.06em 0 -.14em;
}

.hero-line > * {
    display: inline-block;
}

.hero-accent {
    color: var(--color-accent);
}

.hero-lead {
    font-size: var(--fs-input);
    line-height: 1.65;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.hero-actions .hero-button {
    flex: 1;
    padding: 17px;
}

.hero-info {
    font-size: var(--fs-small);
    text-align: center;
    color: var(--color-text-muted);
}

.hero-media {
    height: 300px;
}

@media (min-width: 640px) {
    .hero-text {
        gap: 30px;
        padding: 72px var(--gutter) 64px;
    }

    .hero-overline {
        font-size: var(--fs-label);
        letter-spacing: var(--tracking-overline);
    }

    .hero-title {
        font-size: 64px;
        line-height: .98;
        letter-spacing: -.02em;
    }

    .hero-lead {
        max-width: 420px;
        font-size: var(--fs-body);
        line-height: 1.7;
    }

    .hero-actions {
        margin-top: 6px;
    }

    .hero-actions .hero-button {
        flex: none;
        padding: 16px 32px;
    }

    .hero-info {
        display: flex;
        align-items: center;
        gap: 26px;
        margin-top: 14px;
        padding-top: 22px;
        border-top: var(--line-soft);
        font-size: var(--fs-ui);
        text-align: left;
    }

    .hero-info-rule {
        width: 1px;
        height: 12px;
        background-color: var(--lin-fonce);
    }

    .hero-media {
        height: auto;
        aspect-ratio: 4 / 3;
    }
}

@media (min-width: 1024px) {
    .hero {
        display: grid;
        grid-template-columns: 1.02fr .98fr;
    }

    .hero-text {
        justify-content: center;
        padding: 104px 64px 96px var(--gutter);
    }

    .hero-title {
        font-size: 82px;
    }

    .hero-media {
        min-height: 660px;
        aspect-ratio: auto;
    }
}
</style>
