<template>
    <footer class="footer">
        <div class="footer-brand">
            <NuxtLink to="/" class="footer-logo" :aria-label="`${site.name} — accueil`">{{ site.brand }}</NuxtLink>
            <address class="footer-address">
                {{ site.address.street }}<br>
                {{ site.address.postalCode }} {{ site.address.city }}
            </address>
        </div>

        <nav
            v-for="group in footerNav"
            :key="group.title"
            class="footer-col"
            :aria-labelledby="`footer-${slug(group.title)}`"
        >
            <p :id="`footer-${slug(group.title)}`" class="footer-title">{{ group.title }}</p>
            <ul>
                <li v-for="link in group.links" :key="link.to">
                    <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
                </li>
            </ul>
        </nav>

        <div class="footer-col">
            <p class="footer-title">Contact</p>
            <ul>
                <li><a :href="site.phone.href">{{ site.phone.label }}</a></li>
                <li><a :href="`mailto:${site.email}`">{{ site.email }}</a></li>
                <li>
                    <a
                        :href="site.instagram.url"
                        target="_blank"
                        rel="noopener noreferrer"
                    >{{ site.instagram.label }}<span class="sr-only"> (nouvel onglet)</span></a>
                </li>
            </ul>
        </div>

        <div class="footer-bottom">
            <p>© {{ year }} {{ site.name }}</p>
            <nav aria-label="Informations légales">
                <ul class="footer-legal">
                    <li v-for="link in legalNav" :key="link.to">
                        <NuxtLink :to="link.to">{{ link.label }}</NuxtLink>
                    </li>
                </ul>
            </nav>
        </div>
    </footer>
</template>

<script setup lang="ts">
import { footerNav, legalNav, site } from '~/data/site';

const year = new Date().getFullYear();
const slug = (text: string) => text.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '-');
</script>

<style scoped>
.footer {
    display: grid;
    grid-template-columns: 1fr;
    gap: 32px;
    padding: 48px var(--gutter);
    background-color: var(--encre);
    font-size: var(--fs-ui);
    line-height: 1.9;
    color: var(--footer-text);
}

.footer-brand {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.footer-logo {
    font-family: var(--font-display);
    font-size: 20px;
    line-height: 1.2;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
    color: var(--ivoire);
}

.footer-address {
    max-width: 260px;
    font-style: normal;
    color: var(--footer-muted);
}

.footer-col {
    display: flex;
    flex-direction: column;
}

.footer-title {
    margin-bottom: 8px;
    font-size: var(--fs-micro);
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--footer-muted);
}

.footer a {
    border-bottom: var(--line-width) solid transparent;
    transition: border-color var(--transition);
}

.footer a:hover {
    border-color: currentColor;
}

.footer a:focus-visible {
    outline-color: var(--ivoire);
}

.footer-bottom {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 22px;
    border-top: var(--line-width) solid var(--footer-rule);
    font-size: var(--fs-small);
    color: var(--footer-muted);
}

.footer-legal {
    display: flex;
    flex-wrap: wrap;
    column-gap: 24px;
}

.footer-legal a {
    color: var(--footer-text);
}

@media (min-width: 640px) {
    .footer {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 40px;
    }

    .footer-brand,
    .footer-bottom {
        grid-column: 1 / -1;
    }

    .footer-bottom {
        flex-direction: row;
        justify-content: space-between;
    }
}

@media (min-width: 1024px) {
    .footer {
        grid-template-columns: 1.4fr 1fr 1fr 1fr;
        padding: 56px var(--gutter);
    }

    .footer-brand {
        grid-column: auto;
    }
}
</style>
