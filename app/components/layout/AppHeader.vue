<template>
    <header ref="root" class="header">
        <NuxtLink to="/" class="header-brand" data-animate :aria-label="`${site.name} — accueil`">
            <span class="brand-name">{{ site.brand }}</span>
            <span class="brand-tagline">{{ site.tagline }}</span>
        </NuxtLink>

        <nav class="header-nav" aria-label="Navigation principale">
            <ul>
                <li v-for="link in mainNav" :key="link.to" data-animate>
                    <NuxtLink :to="link.to" class="header-link">{{ link.label }}</NuxtLink>
                </li>
            </ul>
        </nav>

        <div class="header-actions" data-animate>
            <NuxtLink :to="accountLink.to" class="header-account">{{ accountLink.label }}</NuxtLink>
            <BaseButton :to="bookingLink.to" size="sm">{{ bookingLink.label }}</BaseButton>
        </div>

        <button
            ref="burger"
            type="button"
            class="header-burger"
            data-animate
            aria-controls="menu-mobile"
            :aria-expanded="isOpen"
            aria-label="Ouvrir le menu"
            @click="setOpen(true)"
        >
            <span /><span />
        </button>

        <MobileMenu id="menu-mobile" :open="isOpen" @close="close(true)" />
    </header>
</template>

<script setup lang="ts">
import { accountLink, bookingLink, mainNav, site } from '~/data/site';

const { $ScrollSmoother, $gsap } = useNuxtApp();
const route = useRoute();

const root = ref<HTMLElement | null>(null);
const burger = ref<HTMLButtonElement | null>(null);
const isOpen = ref(false);

function setOpen(open: boolean) {
    isOpen.value = open;
    $ScrollSmoother.get()?.paused(open);
    document.documentElement.style.overflow = open ? 'hidden' : '';
}

function close(returnFocus = false) {
    if (!isOpen.value) return;
    setOpen(false);
    if (returnFocus) nextTick(() => burger.value?.focus());
}

watch(() => route.fullPath, () => close());

/* Entrée de l'en-tête au premier chargement */
useSectionAnimation(root, (_el, { claim }) => {
    $gsap.from(claim('[data-animate]'), {
        autoAlpha: 0,
        y: -16,
        duration: .8,
        ease: 'power3.out',
        stagger: .08,
    });
});

let desktop: MediaQueryList | undefined;
const onBreakpoint = (event: MediaQueryListEvent) => {
    if (event.matches) close();
};

onMounted(() => {
    desktop = window.matchMedia('(min-width: 1024px)');
    desktop.addEventListener('change', onBreakpoint);
});

onBeforeUnmount(() => {
    desktop?.removeEventListener('change', onBreakpoint);
    if (isOpen.value) setOpen(false);
});
</script>

<style scoped>
.header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    height: var(--header-h);
    padding: 0 12px 0 20px;
    border-bottom: var(--line-soft);
    background-color: var(--color-bg);
}

.header-brand {
    display: flex;
    flex-direction: column;
    gap: 2px;
    color: var(--color-text);
}

.brand-name {
    font-family: var(--font-display);
    font-size: 17px;
    line-height: 1.2;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.brand-tagline {
    display: none;
    padding-left: 2px;
    font-size: 9px;
    line-height: 1.2;
    letter-spacing: .36em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.header-nav,
.header-actions {
    display: none;
}

/* Burger : deux traits de 20 px (Mobile-1), zone tactile de 44 px */
.header-burger {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 5px;
    width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.header-burger span {
    width: 20px;
    height: 1px;
    background-color: var(--color-text);
}

@media (min-width: 1024px) {
    .header {
        padding: 0 var(--gutter);
    }

    .brand-name {
        font-size: 22px;
    }

    .brand-tagline {
        display: block;
    }

    .header-nav {
        display: block;
    }

    .header-nav ul {
        display: flex;
        gap: 34px;
    }

    .header-link {
        display: inline-block;
        padding-bottom: 2px;
        border-bottom: var(--line-width) solid transparent;
        font-size: var(--fs-ui);
        letter-spacing: var(--tracking-nav);
        transition: border-color var(--transition);
    }

    .header-link:hover,
    .header-link[aria-current='page'] {
        border-color: var(--color-text);
    }

    .header-actions {
        display: flex;
        align-items: center;
        gap: 22px;
    }

    .header-account {
        font-size: var(--fs-small);
        letter-spacing: var(--tracking-button);
        text-transform: uppercase;
        color: var(--color-text-soft);
    }

    .header-burger {
        display: none;
    }
}
</style>
