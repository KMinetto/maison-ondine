<template>
    <Transition name="menu">
        <div
            v-show="open"
            ref="panel"
            class="menu"
            role="dialog"
            aria-modal="true"
            aria-label="Menu"
            @keydown="onKeydown"
        >
            <div class="menu-head">
                <NuxtLink to="/" class="menu-brand" :aria-label="`${site.name} — accueil`">{{ site.brand }}</NuxtLink>
                <button ref="closeButton" type="button" class="menu-close" aria-label="Fermer le menu" @click="emit('close')">
                    <span aria-hidden="true">✕</span>
                </button>
            </div>

            <nav class="menu-nav" aria-label="Navigation principale">
                <NuxtLink v-for="link in mobileNav" :key="link.to" :to="link.to" class="menu-link">
                    {{ link.label }}
                </NuxtLink>
            </nav>

            <div class="menu-actions">
                <BaseButton :to="bookingLink.to" block class="menu-button">{{ bookingLink.label }}</BaseButton>
                <BaseButton :to="accountLink.to" variant="outline" block class="menu-button">{{ accountLink.label }}</BaseButton>
            </div>

            <address class="menu-contact">
                <span class="menu-contact-brand">{{ site.brand }}</span>
                {{ site.address.street }}, {{ site.address.postalCode }} {{ site.address.city }}<br>
                {{ site.hours }}<br>
                <a :href="site.phone.href">{{ site.phone.label }}</a>
            </address>
        </div>
    </Transition>
</template>

<script setup lang="ts">
import { accountLink, bookingLink, mobileNav, site } from '~/data/site';

const props = defineProps<{
    open: boolean
}>();

const emit = defineEmits<{
    close: []
}>();

const panel = ref<HTMLElement | null>(null);
const closeButton = ref<HTMLButtonElement | null>(null);

watch(() => props.open, (open) => {
    if (open) nextTick(() => closeButton.value?.focus());
});

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/* Échap ferme ; Tab reste piégé dans le panneau */
function onKeydown(event: KeyboardEvent) {
    if (event.key === 'Escape') {
        event.preventDefault();
        emit('close');
        return;
    }

    if (event.key !== 'Tab' || !panel.value) return;

    const items = Array.from(panel.value.querySelectorAll<HTMLElement>(FOCUSABLE));
    const first = items[0];
    const last = items[items.length - 1];
    if (!first || !last) return;

    if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
    }
}
</script>

<style scoped>
.menu {
    position: fixed;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    overflow-y: auto;
    background-color: var(--color-bg);
}

.menu-head {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: space-between;
    height: var(--header-h);
    padding: 0 12px 0 20px;
    border-bottom: var(--line-soft);
}

.menu-brand {
    font-family: var(--font-display);
    font-size: 17px;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.menu-close {
    width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    font-size: 20px;
    color: var(--color-text);
    cursor: pointer;
}

.menu-nav {
    display: flex;
    flex-direction: column;
    padding: 24px 22px 8px;
}

.menu-link {
    display: block;
    padding: 6px 0;
    border-bottom: var(--line-soft);
    font-family: var(--font-display);
    font-size: 38px;
    line-height: 1.35;
}

.menu-link[aria-current='page'] {
    color: var(--color-accent);
}

.menu-actions {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 20px 22px;
}

.menu-actions .menu-button {
    padding: 17px;
}

.menu-contact {
    margin-top: auto;
    padding: 22px;
    background-color: var(--encre);
    font-size: var(--fs-ui);
    font-style: normal;
    line-height: 1.8;
    color: var(--footer-text);
}

.menu-contact-brand {
    display: block;
    margin-bottom: 6px;
    font-family: var(--font-display);
    font-size: 18px;
    letter-spacing: var(--tracking-overline);
    text-transform: uppercase;
    color: var(--ivoire);
}

.menu-contact a:focus-visible {
    outline-color: var(--ivoire);
}

.menu-enter-active,
.menu-leave-active {
    transition: opacity var(--transition), transform var(--transition);
}

.menu-enter-from,
.menu-leave-to {
    opacity: 0;
    transform: translateY(-8px);
}

@media (min-width: 1024px) {
    .menu {
        display: none !important;
    }
}

@media (prefers-reduced-motion: reduce) {
    .menu-enter-active,
    .menu-leave-active {
        transition: none;
    }
}
</style>
