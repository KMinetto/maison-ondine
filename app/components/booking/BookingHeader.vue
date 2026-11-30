<template>
    <header class="bk-header">
        <div class="bk-header-bar">
            <!-- Mobile : retour · étape · quitter -->
            <button
                v-if="step && step > 0"
                type="button"
                class="bk-icon only-mobile"
                :aria-label="bookingTexts.back"
                @click="emit('back')"
            >
                <span aria-hidden="true">←</span>
            </button>
            <NuxtLink to="/" class="bk-brand" :class="{ 'hide-mobile': step }" :aria-label="`${site.name} — accueil`">
                {{ site.brand }}
            </NuxtLink>

            <p v-if="step" class="bk-mobile-step only-mobile">Étape {{ step }} / 3</p>

            <BookingStepper
                v-if="step || done"
                class="hide-mobile"
                :step="step ?? 3"
                :reachable="reachable ?? 0"
                :done="done"
                @go="(value) => emit('go', value)"
            />

            <NuxtLink v-if="exitTo" :to="exitTo" class="bk-exit">
                <span class="hide-mobile">{{ exitLabel }} </span><span aria-hidden="true">✕</span>
                <span class="sr-only only-mobile">{{ exitLabel }}</span>
            </NuxtLink>
            <span v-else class="bk-exit-spacer hide-mobile" aria-hidden="true" />
        </div>
        <div v-if="step" class="bk-progress only-mobile" aria-hidden="true">
            <span :style="{ flex: step }" />
            <span :style="{ flex: 3 - step }" />
        </div>
    </header>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';
import { site } from '~/data/site';

withDefaults(
    defineProps<{
        /** Étape en cours (1 à 3) ; absent hors du tunnel */
        step?: number
        /** Dernière étape accessible */
        reachable?: number
        /** Toutes les étapes validées (confirmation) */
        done?: boolean
        exitTo?: string
        exitLabel?: string
    }>(),
    { exitLabel: bookingTexts.exit },
);

const emit = defineEmits<{
    back: []
    go: [step: number]
}>();
</script>

<style scoped>
.bk-header {
    position: sticky;
    top: 0;
    z-index: 50;
    background-color: var(--color-bg);
}

.bk-header-bar {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    min-height: 52px;
    padding: 4px 8px 4px 8px;
    border-bottom: var(--line-soft);
}

.bk-brand {
    padding-left: 12px;
    font-family: var(--font-display);
    font-size: 17px;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.bk-icon,
.bk-exit {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: 44px;
    height: 44px;
    border: 0;
    background: transparent;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
    cursor: pointer;
}

.bk-mobile-step {
    font-size: var(--fs-label);
    letter-spacing: .18em;
    text-transform: uppercase;
}

.bk-progress {
    display: flex;
    height: 2px;
}

.bk-progress span:first-child {
    background-color: var(--color-accent);
}

.bk-progress span:last-child {
    background-color: var(--lin-clair);
}

@media (min-width: 640px) {
    .bk-header-bar {
        min-height: 72px;
        padding: 0 var(--gutter);
    }

    .bk-brand {
        padding-left: 0;
        font-size: 20px;
    }

    .bk-exit {
        gap: 6px;
        font-size: var(--fs-small);
        letter-spacing: var(--tracking-button);
        text-transform: uppercase;
        transition: color var(--transition);
    }

    .bk-exit:hover {
        color: var(--color-text);
    }

    .bk-exit-spacer {
        width: 70px;
    }
}
</style>
