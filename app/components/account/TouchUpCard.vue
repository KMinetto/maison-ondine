<template>
    <section class="touch" :aria-labelledby="titleId">
        <h2 :id="titleId" class="touch-title">{{ accountTexts.touchUp.title(suggestion.serviceName) }}</h2>
        <p class="touch-text">
            <span class="hide-mobile">{{ accountTexts.touchUp.text(dateDayMonth(suggestion.day)) }}</span>
            <span class="only-mobile">{{ accountTexts.touchUp.textShort(dateDayMonth(suggestion.day)) }}</span>
        </p>
        <BaseButton :to="link" variant="outline" size="sm" class="touch-cta hide-mobile">{{ accountTexts.touchUp.cta }}</BaseButton>
        <NuxtLink :to="link" class="touch-link only-mobile">{{ accountTexts.touchUp.cta }} →</NuxtLink>
    </section>
</template>

<script setup lang="ts">
/* Suggestion de retouche d'après le rythme habituel (section 05). */
import { accountTexts } from '~/data/account';
import type { TouchUpSuggestion } from '#shared/types/account';

const props = defineProps<{ suggestion: TouchUpSuggestion }>();

const titleId = useId();
const link = computed(() => ({
    path: '/reservation',
    query: { prestation: props.suggestion.serviceId, coiffeur: props.suggestion.stylistId ?? undefined },
}));
</script>

<style scoped>
.touch {
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 18px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-paper);
}

.touch-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 21px;
    font-weight: var(--fw-regular);
    line-height: 1.15;
}

.touch-text {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.55;
    color: var(--color-text-soft);
}

.touch-link {
    align-self: flex-start;
    padding-bottom: 3px;
    border-bottom: 1px solid var(--desactive);
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-link);
    color: var(--color-accent);
}

.touch-cta {
    margin-top: 6px;
}

@media (min-width: 640px) {
    .touch {
        gap: 12px;
        padding: 28px;
    }

    .touch-title {
        font-size: 24px;
    }

    .touch-text {
        font-size: var(--fs-body-s);
        line-height: 1.6;
    }
}
</style>
