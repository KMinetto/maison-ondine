<template>
    <div class="sg">
        <header class="sg-intro">
            <span class="overline">Système d'interface</span>
            <h1 class="sg-title">Charte &amp; composants</h1>
            <p class="sg-lead">Référence interne : jetons de <code>tokens.css</code> et composants de <code>components/ui</code>.</p>
        </header>

        <!-- Palette -->
        <section class="sg-section" aria-labelledby="sg-palette">
            <h2 id="sg-palette" class="sg-h2">Palette</h2>
            <ul class="sg-swatches">
                <li v-for="swatch in [...palette, ...extraPalette]" :key="swatch.token" class="sg-swatch">
                    <span class="sg-chip" :style="{ background: `var(${swatch.token})` }" />
                    <span class="sg-swatch-name">{{ swatch.name }}</span>
                    <code class="sg-swatch-hex">{{ swatch.hex }}</code>
                    <span class="sg-swatch-use">{{ swatch.use }}</span>
                </li>
            </ul>
        </section>

        <!-- Typographie -->
        <section class="sg-section" aria-labelledby="sg-typo">
            <h2 id="sg-typo" class="sg-h2">Typographie</h2>
            <div class="sg-typo">
                <p class="sg-caption">Display — Cormorant Garamond 400 · titres, chiffres, citations</p>
                <p class="sg-display">Balayage Lumière</p>
                <p class="sg-display-s">Aa Bb Cc — 0123456789 — 180&nbsp;€</p>
                <p class="sg-caption">Texte — Jost 400 · corps, interface</p>
                <p class="sg-body">
                    Chaque rendez-vous commence par un diagnostic. Nos coiffeurs prennent le temps d'observer
                    la matière avant de choisir le geste — une méthode maison, apprise en atelier.
                </p>
                <span class="overline">Sur-titre · 11 px / .24em</span>
            </div>
        </section>

        <!-- Boutons -->
        <section class="sg-section" aria-labelledby="sg-buttons">
            <h2 id="sg-buttons" class="sg-h2">Boutons &amp; liens</h2>
            <div class="sg-row">
                <BaseButton>Prendre rendez-vous</BaseButton>
                <BaseButton variant="outline">Découvrir la maison</BaseButton>
                <TextLink to="/prestations">Voir les prestations →</TextLink>
            </div>
            <div class="sg-row">
                <BaseButton size="sm">Petit · en-tête</BaseButton>
                <BaseButton variant="outline" size="sm">Retour à l'accueil</BaseButton>
                <BaseButton variant="outline" tone="danger">Supprimer mon compte</BaseButton>
                <BaseButton disabled>Désactivé</BaseButton>
            </div>
            <div class="sg-row sg-row--accent">
                <BaseButton variant="light" size="lg">Prendre rendez-vous</BaseButton>
            </div>
        </section>

        <!-- Cartes -->
        <section class="sg-section" aria-labelledby="sg-cards">
            <h2 id="sg-cards" class="sg-h2">ServiceCard</h2>
            <div class="sg-cards">
                <ServiceCard
                    variant="compact"
                    to="/prestations#rituel-ondine"
                    name="Rituel Ondine"
                    :duration="60"
                    :price="65"
                    image-label="photo 4:3"
                />
                <ServiceCard
                    v-for="card in cards.slice(0, 2)"
                    :key="card.id"
                    v-bind="card"
                    :image="undefined"
                    :image-label="`photo ${card.category.toLowerCase()} 4:3`"
                />
            </div>
        </section>

        <!-- Formulaires -->
        <section class="sg-section" aria-labelledby="sg-forms">
            <h2 id="sg-forms" class="sg-h2">Champs</h2>
            <div class="sg-form">
                <FormField v-model="form.name" label="Prénom & nom" placeholder="Camille Réault" autocomplete="name" />
                <FormField v-model="form.phone" label="Téléphone" type="tel" optional placeholder="06 00 00 00 00" />
                <FormField
                    v-model="form.email"
                    class="sg-span"
                    label="E-mail"
                    type="email"
                    error="Adresse e-mail invalide — il manque l'extension (.fr, .com…)."
                />
                <SelectField v-model="form.subject" class="sg-span" label="Sujet" :options="subjects" />
                <FormField
                    v-model="form.message"
                    class="sg-span"
                    label="Votre message"
                    multiline
                    placeholder="Dites-nous ce que vous imaginez…"
                />
                <CheckField v-model="form.consent" class="sg-span">
                    J'accepte que Maison Ondine utilise ces informations pour répondre à ma demande.
                    <NuxtLink to="/confidentialite">Politique de confidentialité</NuxtLink>
                </CheckField>
                <CheckField
                    v-model="form.terms"
                    class="sg-span"
                    label="J'accepte les conditions d'annulation : gratuite jusqu'à 24 h avant le rendez-vous."
                    error="Merci d'accepter les conditions d'annulation."
                />
            </div>

            <div class="sg-switches">
                <SwitchField
                    v-model="prefs.confirmation"
                    label="E-mail de confirmation"
                    description="Récapitulatif après chaque réservation, avec le lien pour déplacer ou annuler."
                />
                <SwitchField
                    v-model="prefs.news"
                    label="Actualités de la maison"
                    description="Nouvelles prestations, périodes de fermeture. Au plus un e-mail par mois."
                />
            </div>
        </section>

        <!-- Créneaux -->
        <section class="sg-section" aria-labelledby="sg-slots">
            <h2 id="sg-slots" class="sg-h2">SlotButton</h2>
            <div class="sg-slots" role="group" aria-label="Créneaux du mercredi 9 septembre">
                <SlotButton
                    v-for="slot in slots"
                    :key="slot.time"
                    :time="slot.time"
                    :taken="slot.taken"
                    :selected="selectedSlot === slot.time"
                    @click="selectedSlot = slot.time"
                />
            </div>
        </section>

        <!-- Statuts -->
        <section class="sg-section" aria-labelledby="sg-badges">
            <h2 id="sg-badges" class="sg-h2">StatusBadge</h2>
            <div class="sg-row">
                <StatusBadge tone="ondine" dot>Confirmé</StatusBadge>
                <StatusBadge tone="ocre" dot>En attente</StatusBadge>
                <StatusBadge tone="prune" dot>Annulé</StatusBadge>
                <StatusBadge tone="neutre" dot>Terminé</StatusBadge>
            </div>
            <div class="sg-row">
                <StatusBadge tone="ondine">Régulière</StatusBadge>
                <StatusBadge tone="ocre">À relancer</StatusBadge>
                <StatusBadge tone="prune">Nouvelle</StatusBadge>
            </div>
        </section>
    </div>
</template>

<script setup lang="ts">
import { featuredServices as cards } from '~/data/home';
import { extraPalette, palette, slots, subjects } from '~/data/styleguide';

useSeoMeta({
    title: 'Styleguide',
    robots: 'noindex, nofollow',
});

const form = reactive({
    name: '',
    phone: '',
    email: 'camille@exemple',
    subject: 'prestation',
    message: '',
    consent: false,
    terms: false,
});

const prefs = reactive({ confirmation: true, news: false });
const selectedSlot = ref('14:30');
</script>

<style scoped>
.sg {
    display: flex;
    flex-direction: column;
    gap: 64px;
    padding: 48px var(--gutter) 96px;
}

.sg-intro {
    display: flex;
    flex-direction: column;
    gap: 14px;
    max-width: 640px;
}

.sg-title {
    font-size: 48px;
    line-height: 1.05;
    letter-spacing: -.01em;
}

.sg-lead {
    font-size: var(--fs-input);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.sg-section {
    display: flex;
    flex-direction: column;
    gap: 24px;
    padding-top: 32px;
    border-top: var(--line);
}

.sg-h2 {
    font-size: 30px;
    line-height: 1.1;
}

.sg-swatches {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
}

.sg-swatch {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.sg-chip {
    height: 72px;
    margin-bottom: 6px;
    border: 1px solid rgb(36 31 27 / .1);
    border-radius: var(--radius-button);
}

.sg-swatch-name {
    font-size: var(--fs-ui);
}

.sg-swatch-hex {
    font-family: var(--font-mono);
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.sg-swatch-use {
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.sg-typo {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.sg-caption {
    font-family: var(--font-mono);
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.sg-display {
    font-family: var(--font-display);
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.sg-display-s {
    margin-bottom: 12px;
    font-family: var(--font-display);
    font-size: 26px;
    line-height: 1.2;
    color: var(--color-text-soft);
}

.sg-body {
    max-width: 520px;
    font-size: var(--fs-body);
    line-height: 1.65;
    color: var(--color-text-soft);
}

.sg-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.sg-row--accent {
    padding: 32px;
    border-radius: var(--radius-card);
    background-color: var(--color-accent);
}

.sg-cards {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    align-items: start;
}

.sg-form {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
    max-width: 640px;
}

.sg-switches {
    max-width: 640px;
    border-bottom: var(--line);
}

.sg-slots {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
    max-width: 640px;
}

.sg-slots > * {
    flex: 1 0 72px;
}

@media (min-width: 640px) {
    .sg-swatches {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .sg-form {
        grid-template-columns: 1fr 1fr;
    }

    .sg-span {
        grid-column: span 2;
    }
}

@media (min-width: 1024px) {
    .sg {
        padding-top: 64px;
    }

    .sg-title {
        font-size: 64px;
    }

    .sg-display {
        font-size: 64px;
    }

    .sg-display-s {
        font-size: 30px;
    }

    .sg-swatches {
        grid-template-columns: repeat(7, minmax(0, 1fr));
    }

    .sg-cards {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }
}
</style>
