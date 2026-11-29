<template>
    <div ref="root" class="page legal">
        <nav class="legal-nav" aria-label="Pages légales">
            <a
                v-for="chapter in legalChapters"
                :key="chapter.id"
                :href="`#${chapter.id}`"
                class="legal-nav-link"
                :aria-current="current === chapter.id ? 'location' : undefined"
                @click.prevent="goTo(chapter.id)"
            >{{ chapter.nav }}</a>
        </nav>

        <article class="legal-article">
            <header class="legal-head" data-animate>
                <p class="overline">{{ legalPage.overline }}</p>
                <h1 class="legal-title">{{ legalPage.title }}</h1>
                <p class="legal-notice">{{ legalPage.notice }}</p>
            </header>

            <div v-for="chapter in legalChapters" :id="chapter.id" :key="chapter.id" class="legal-chapter">
                <section v-for="section in chapter.sections" :key="section.title" class="legal-section" data-animate>
                    <h2 class="legal-h2" tabindex="-1">{{ section.title }}</h2>
                    <p v-if="section.intro" class="legal-intro">{{ section.intro }}</p>
                    <dl class="legal-rows">
                        <div v-for="row in section.rows" :key="row.label" class="legal-row">
                            <dt>{{ row.label }}</dt>
                            <dd>
                                <span v-if="isPlaceholder(row.value)" class="legal-todo">{{ row.value }}</span>
                                <template v-else>{{ row.value }}</template>
                            </dd>
                        </div>
                    </dl>
                </section>
                <BaseButton v-if="chapter.id === 'cookies'" variant="outline" size="sm" class="legal-cookies" @click="openPreferences">
                    {{ legalPage.manageCookies }}
                </BaseButton>
            </div>
        </article>
    </div>
</template>

<script setup lang="ts">
import { legalChapters, legalPage } from '~/data/legal';

const { openPreferences } = useConsent();
const { $gsap, $ScrollTrigger, $ScrollSmoother } = useNuxtApp();
const root = ref<HTMLElement | null>(null);
const route = useRoute();
const router = useRouter();

const current = ref(route.hash.slice(1) || legalChapters[0]!.id);

const headerOffset = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) + 24;

/* Rubrique en cours de lecture, quel que soit le réglage de mouvement */
onMounted(() => {
    const triggers = legalChapters.map((chapter) => $ScrollTrigger.create({
        trigger: `#${chapter.id}`,
        start: () => `top ${headerOffset() + 40}px`,
        end: () => `bottom ${headerOffset() + 40}px`,
        onToggle: (self) => { if (self.isActive) current.value = chapter.id; },
    }));
    onBeforeUnmount(() => triggers.forEach((trigger) => trigger.kill()));
});

/* Avec ScrollSmoother, position: sticky est sans effet : la navigation est épinglée par GSAP */
useSectionAnimation(root, (el) => {
    if (!$ScrollSmoother.get()) return;
    const nav = el.querySelector<HTMLElement>('.legal-nav');
    const article = el.querySelector<HTMLElement>('.legal-article');
    if (!nav || !article) return;

    const mm = $gsap.matchMedia();
    mm.add('(min-width: 1024px)', () => {
        $gsap.set(nav, { position: 'relative', top: 'auto' });
        $ScrollTrigger.create({
            trigger: nav,
            pin: true,
            pinSpacing: false,
            start: () => `top ${headerOffset()}px`,
            endTrigger: article,
            end: () => `bottom ${headerOffset() + nav.offsetHeight}px`,
            invalidateOnRefresh: true,
        });
    });
    return () => mm.revert();
});

const isPlaceholder = (value: string) => value.startsWith('[');

function goTo(id: string) {
    current.value = id;
    router.replace({ hash: `#${id}` });
    const target = document.getElementById(id);
    const offset = headerOffset();
    const smoother = $ScrollSmoother.get();
    if (smoother && target) smoother.scrollTo(target, true, `top ${offset}px`);
    else target?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    target?.querySelector<HTMLElement>('h2')?.focus({ preventScroll: true });
}

useSeoMeta({
    title: 'Mentions légales',
    description: 'Mentions légales, conditions de réservation, confidentialité, cookies et accessibilité de Maison Ondine.',
});
</script>

<style scoped>
.legal {
    display: flex;
    flex-direction: column;
    gap: 32px;
    padding: 36px 22px 64px;
}

.legal-nav {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
}

.legal-nav-link {
    flex: none;
    padding: 8px 14px;
    border: var(--line-width) solid var(--lin-fonce);
    border-radius: var(--radius-pill);
    font-size: var(--fs-small);
    white-space: nowrap;
    color: var(--color-text-soft);
}

.legal-nav-link[aria-current] {
    border-color: var(--color-text);
    background-color: var(--color-text);
    color: var(--ivoire);
}

.legal-article {
    display: flex;
    flex-direction: column;
    gap: 48px;
    max-width: 820px;
}

.legal-head {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.legal-title {
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.legal-notice {
    padding: 14px 18px;
    border: var(--line-width) solid #d9b7ae;
    border-radius: var(--radius-button);
    background-color: var(--terre-cuite-clair);
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--terre-cuite-fonce);
}

.legal-chapter {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 48px;
    scroll-margin-top: calc(var(--header-h) + 24px);
}

.legal-section {
    display: flex;
    flex-direction: column;
    gap: 8px;
    align-self: stretch;
}

.legal-h2 {
    font-size: 28px;
    line-height: 1.08;
}

.legal-h2:focus {
    outline: none;
}

.legal-intro {
    padding-bottom: 8px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
}

.legal-rows {
    border-bottom: var(--line);
}

.legal-row {
    display: grid;
    grid-template-columns: 1fr;
    gap: 4px;
    padding: 16px 0;
    border-top: var(--line);
    font-size: var(--fs-input);
    line-height: 1.65;
}

.legal-row dt {
    color: var(--color-text-muted);
}

.legal-todo {
    padding: 1px 7px;
    border-radius: 2px;
    background-color: var(--ocre-clair);
    font-size: var(--fs-ui);
    color: var(--ocre);
}

.legal .legal-cookies {
    margin-top: -24px;
}

@media (min-width: 640px) {
    .legal-row {
        grid-template-columns: 200px 1fr;
        gap: 24px;
    }
}

@media (min-width: 1024px) {
    .legal {
        display: grid;
        grid-template-columns: 260px 1fr;
        align-items: start;
        gap: 80px;
        padding: 72px var(--gutter) 96px;
    }

    .legal-nav {
        position: sticky;
        top: calc(var(--header-h) + 24px);
        flex-direction: column;
        gap: 0;
        overflow: visible;
    }

    .legal-nav-link {
        padding: 12px 0 12px 16px;
        border: 0;
        border-left: 2px solid var(--lin);
        border-radius: 0;
        font-size: var(--fs-body-s);
        color: var(--color-text-muted);
        transition: border-color var(--transition), color var(--transition);
    }

    .legal-nav-link:hover {
        color: var(--color-text);
    }

    .legal-nav-link[aria-current] {
        border-left-color: var(--color-accent);
        background: none;
        color: var(--color-text);
    }

    .legal-title {
        font-size: 60px;
    }

    .legal-h2 {
        font-size: 32px;
    }
}
</style>
