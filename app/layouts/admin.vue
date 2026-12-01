<template>
    <div class="adm">
        <SkipLink />
        <aside class="adm-side">
            <div class="adm-brand">
                <NuxtLink to="/admin" class="adm-logo">{{ site.brand }}</NuxtLink>
                <span class="adm-tagline">{{ adminTexts.brand }}</span>
            </div>
            <nav class="adm-nav" :aria-label="adminTexts.nav">
                <NuxtLink v-for="link in links" :key="link.to" :to="link.to" class="adm-nav-link" :aria-current="isCurrent(link.to) ? 'page' : undefined">
                    {{ link.label }}
                </NuxtLink>
            </nav>
            <div v-if="session" class="adm-team">
                <p class="adm-team-title">{{ adminTexts.team }}</p>
                <ul class="adm-team-list">
                    <li v-for="member in session.team" :key="member.id" class="adm-team-member">
                        <span class="adm-dot" :style="{ background: member.color }" aria-hidden="true" />
                        {{ member.name }}
                        <span class="adm-team-hours">{{ member.hours ?? adminTexts.off }}</span>
                    </li>
                </ul>
            </div>
            <div class="adm-links">
                <NuxtLink to="/" class="adm-link">{{ adminTexts.backToSite }}</NuxtLink>
                <NuxtLink to="/compte" class="adm-link">{{ adminTexts.account }}</NuxtLink>
                <button type="button" class="adm-link" @click="signOut">{{ adminTexts.logout }}</button>
            </div>
        </aside>
        <main id="contenu" class="adm-main" tabindex="-1">
            <slot />
        </main>
    </div>
</template>

<script setup lang="ts">
/* Administration : barre latérale Encre (maquettes Admin-*), barre horizontale sous 1024 px. */
import { adminNav, adminTexts } from '~/data/admin';
import { site } from '~/data/site';

const route = useRoute();
const { session } = useAdmin();
const { signOut } = useAuth();

const links = computed(() => adminNav.filter((link) => !session.value || link.roles.includes(session.value.role)));
const isCurrent = (to: string) => (to === '/admin' ? route.path === '/admin' : route.path.startsWith(to));

useHead({ meta: [{ name: 'robots', content: 'noindex' }] });
</script>

<style scoped>
.adm {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    min-height: 100dvh;
    background: var(--color-bg);
}

.adm-side {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 24px;
    padding: 14px 20px;
    background: var(--encre);
    color: var(--footer-text);
}

.adm-brand {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.adm-logo {
    font-family: var(--font-display);
    font-size: 19px;
    letter-spacing: .24em;
    text-transform: uppercase;
    color: var(--ivoire);
}

.adm-tagline {
    font-size: 9px;
    letter-spacing: .28em;
    text-transform: uppercase;
    color: var(--footer-muted);
}

.adm-nav {
    display: flex;
    gap: 2px;
    order: 3;
    width: 100%;
    overflow-x: auto;
    font-size: var(--fs-ui);
}

.adm-nav-link {
    flex: none;
    padding: 11px 14px;
    border-radius: var(--radius-button);
    letter-spacing: .04em;
    color: var(--footer-muted);
    transition: color var(--transition), background-color var(--transition);
}

.adm-nav-link:hover {
    color: var(--ivoire);
}

.adm-nav-link[aria-current='page'] {
    background: var(--footer-rule);
    color: var(--ivoire);
}

.adm-team {
    display: none;
}

.adm-links {
    display: flex;
    gap: 16px;
    margin-left: auto;
}

.adm-link {
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--footer-muted);
    cursor: pointer;
    transition: color var(--transition);
}

.adm-link:hover {
    color: var(--ivoire);
}

.adm-main {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

@media (min-width: 1024px) {
    .adm {
        grid-template-columns: 224px minmax(0, 1fr);
    }

    .adm-side {
        position: sticky;
        top: 0;
        flex-direction: column;
        flex-wrap: nowrap;
        align-items: stretch;
        gap: 34px;
        height: 100dvh;
        padding: 26px 22px;
    }

    .adm-nav {
        order: 0;
        flex-direction: column;
        overflow: visible;
    }

    .adm-team {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin-top: auto;
        padding-top: 20px;
        border-top: 1px solid var(--footer-rule);
    }

    .adm-team-title {
        margin: 0;
        font-size: var(--fs-micro);
        letter-spacing: .2em;
        text-transform: uppercase;
        color: var(--footer-muted);
    }

    .adm-team-list {
        display: flex;
        flex-direction: column;
        gap: 10px;
        margin: 0;
        padding: 0;
        list-style: none;
    }

    .adm-team-member {
        display: flex;
        align-items: center;
        gap: 9px;
        font-size: var(--fs-ui);
    }

    .adm-dot {
        flex: none;
        width: 8px;
        height: 8px;
        border-radius: var(--radius-pill);
    }

    .adm-team-hours {
        font-size: var(--fs-small);
        color: var(--footer-muted);
    }

    .adm-links {
        flex-wrap: wrap;
        gap: 10px 16px;
        margin-left: 0;
        padding-top: 16px;
        border-top: 1px solid var(--footer-rule);
    }
}
</style>
