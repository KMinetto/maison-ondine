<template>
    <a href="#contenu" class="skip-link" @click.prevent="skip">{{ skipLinkLabel }}</a>
</template>

<script setup lang="ts">
/*
 * Lien d'évitement (RGAA 12.7) : premier élément atteint au clavier, visible au focus.
 * Le focus est déplacé sur <main id="contenu" tabindex="-1"> sans passer par l'ancre
 * (le défilement du site public est géré par ScrollSmoother).
 */
import { skipLinkLabel } from '~/data/site';

function skip() {
    const main = document.getElementById('contenu');
    if (!main) return;
    main.focus({ preventScroll: true });
    main.scrollIntoView({ block: 'start' });
}
</script>

<style scoped>
.skip-link {
    position: fixed;
    top: 8px;
    left: 8px;
    z-index: 1000;
    padding: 12px 18px;
    border-radius: var(--radius-button);
    background: var(--color-text);
    font-size: var(--fs-ui);
    color: var(--color-bg);
    transform: translateY(-200%);
}

.skip-link:focus-visible {
    transform: none;
}
</style>
