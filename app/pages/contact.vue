<template>
    <div class="page">
        <div ref="root" class="contact">
            <div class="contact-intro">
                <p class="overline" data-animate>{{ contactPage.overline }}</p>
                <h1 class="contact-title" data-animate>{{ contactPage.title }}</h1>
                <p class="contact-lead" data-animate>{{ contactPage.intro }}</p>
                <dl class="contact-list" data-animate>
                    <div class="contact-item">
                        <dt class="overline">Adresse</dt>
                        <dd>
                            {{ site.address.street }}, {{ site.address.postalCode }} {{ site.address.city }}<br>
                            <span class="contact-muted">{{ site.address.metro }}</span>
                        </dd>
                    </div>
                    <div class="contact-item">
                        <dt class="overline">Téléphone</dt>
                        <dd>
                            <a :href="site.phone.href">{{ site.phone.label }}</a>
                            <span class="contact-muted"> · {{ site.phoneHours }}</span>
                        </dd>
                    </div>
                    <div class="contact-item">
                        <dt class="overline">E-mail</dt>
                        <dd><a :href="`mailto:${site.email}`">{{ site.email }}</a></dd>
                    </div>
                    <div class="contact-item">
                        <dt class="overline">Instagram</dt>
                        <dd>
                            <a :href="site.instagram.url" target="_blank" rel="noopener noreferrer">
                                {{ site.instagram.handle }}<span class="sr-only"> (nouvel onglet)</span>
                            </a>
                        </dd>
                    </div>
                </dl>
            </div>
            <ContactForm data-animate />
        </div>

        <ClientOnly>
            <ContactMap />
            <template #fallback>
                <div class="contact-map-fallback placeholder-hatch" />
            </template>
        </ClientOnly>

        <FaqList :items="faq" />
    </div>
</template>

<script setup lang="ts">
import { contactPage, faq } from '~/data/contact';
import { site } from '~/data/site';

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

useSeoMeta({
    title: 'Contact',
    description: 'Contacter Maison Ondine, 14 rue de Saintonge (Paris 3e) : téléphone, e-mail, formulaire, plan d\'accès et questions fréquentes.',
});
</script>

<style scoped>
.contact {
    display: grid;
    grid-template-columns: 1fr;
    gap: 40px;
    padding: 36px 22px 48px;
}

.contact-intro {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.contact-title {
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.contact-lead {
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.contact-list {
    margin-top: 8px;
    border-bottom: var(--line);
}

.contact-item {
    display: flex;
    flex-direction: column;
    gap: 6px;
    padding: 22px 0;
    border-top: var(--line);
}

.contact-item dd {
    font-size: var(--fs-body);
    line-height: 1.65;
}

.contact-muted {
    color: var(--color-text-muted);
}

.contact-map-fallback {
    height: 320px;
}

@media (min-width: 1024px) {
    .contact {
        grid-template-columns: .85fr 1.15fr;
        align-items: start;
        gap: 72px;
        padding: 84px var(--gutter) 72px;
    }

    .contact-intro {
        gap: 26px;
    }

    .contact-title {
        font-size: 60px;
    }

    .contact-lead {
        font-size: var(--fs-body);
    }

    .contact-map-fallback {
        height: 420px;
    }
}
</style>
