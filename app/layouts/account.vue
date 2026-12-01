<template>
    <div class="acc-layout">
        <SkipLink />
        <header class="acc-header">
            <NuxtLink to="/" class="acc-brand" :aria-label="`${site.name} — accueil`">{{ site.brand }}</NuxtLink>
            <nav class="acc-nav hide-mobile" aria-label="Espace client">
                <NuxtLink v-for="link in accountNav" :key="link.to" :to="link.to" class="acc-nav-link">{{ link.label }}</NuxtLink>
            </nav>
            <div class="acc-user">
                <NuxtLink v-if="account?.role" to="/admin" class="acc-admin hide-mobile">{{ accountTexts.admin }}</NuxtLink>
                <span class="acc-avatar" aria-hidden="true">{{ initials }}</span>
                <span class="acc-name hide-mobile">{{ shortName }}</span>
                <button type="button" class="acc-logout" @click="signOut">{{ accountTexts.logout }}</button>
            </div>
        </header>
        <main id="contenu" class="acc-main" tabindex="-1">
            <slot />
        </main>
        <nav class="acc-tabs only-mobile" aria-label="Espace client">
            <NuxtLink v-for="link in accountNav" :key="link.to" :to="link.to" class="acc-tab">{{ link.short }}</NuxtLink>
        </nav>
    </div>
</template>

<script setup lang="ts">
/* Espace client : en-tête avec navigation (desktop) ou onglets en bas d'écran (mobile, maquette Mobile-2). */
import { accountNav, accountTexts } from '~/data/account';
import { site } from '~/data/site';

/* Chargé ici et non dans la page : au rendu serveur, l'en-tête est écrit avant la page */
const account = await useAccountPage();
const { signOut } = useAuth();

const initials = computed(() => {
    const value = account.value;
    if (!value) return '';
    return `${value.firstName.charAt(0)}${value.lastName.charAt(0)}`.toUpperCase();
});
const shortName = computed(() => {
    const value = account.value;
    if (!value) return '';
    return value.lastName ? `${value.firstName} ${value.lastName.charAt(0)}.` : value.firstName;
});
</script>

<style scoped>
.acc-layout {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background-color: var(--color-bg);
}

.acc-header {
    position: sticky;
    top: 0;
    z-index: 50;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 14px 20px;
    border-bottom: var(--line-soft);
    background-color: var(--color-bg);
}

.acc-brand {
    font-family: var(--font-display);
    font-size: 17px;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.acc-nav {
    display: flex;
    gap: 30px;
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-nav);
}

.acc-nav-link {
    padding-bottom: 2px;
    border-bottom: 1px solid transparent;
    color: var(--color-text-muted);
    transition: color var(--transition), border-color var(--transition);
}

.acc-nav-link:hover {
    color: var(--color-text);
}

.acc-nav-link.router-link-exact-active {
    border-bottom-color: var(--color-text);
    color: var(--color-text);
}

.acc-user {
    display: flex;
    align-items: center;
    gap: 14px;
}

.acc-avatar {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    color: var(--color-bg);
    font-size: var(--fs-label);
    letter-spacing: .04em;
}

.acc-name {
    font-size: var(--fs-ui);
}

.acc-admin,
.acc-logout {
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-text-muted);
    cursor: pointer;
    transition: color var(--transition);
}

.acc-admin:hover,
.acc-logout:hover {
    color: var(--color-text);
}

.acc-main {
    flex: 1;
    width: 100%;
    max-width: 1440px;
    margin: 0 auto;
    padding: 28px 20px 40px;
}

.acc-tabs {
    position: sticky;
    bottom: 0;
    display: flex;
    border-top: var(--line-soft);
    background: var(--color-surface);
}

.acc-tab {
    flex: 1;
    padding: 14px 4px 16px;
    border-top: 2px solid transparent;
    text-align: center;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-nav);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.acc-tab.router-link-exact-active {
    border-top-color: var(--color-accent);
    color: var(--color-text);
}

@media (min-width: 640px) {
    .acc-header {
        padding: 20px var(--gutter);
    }

    .acc-brand {
        font-size: 20px;
    }

    .acc-avatar {
        width: 32px;
        height: 32px;
        font-size: var(--fs-small);
    }

    .acc-logout {
        margin-left: 10px;
    }

    .acc-main {
        padding: 64px var(--gutter) 88px;
    }
}
</style>
