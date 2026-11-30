<template>
    <section class="profile" :class="{ 'profile--full': full }" :aria-labelledby="titleId">
        <h2 :id="titleId" :class="full ? 'profile-title' : 'profile-overline'">{{ accountTexts.profile.title }}</h2>
        <p v-if="full" class="profile-intro">{{ accountTexts.profile.intro }}</p>
        <dl class="profile-list">
            <div v-for="row in rows" :key="row.label" class="profile-row">
                <dt>{{ row.label }}</dt>
                <dd>{{ row.value || accountTexts.profile.missing }}</dd>
            </div>
        </dl>
        <p v-if="full" class="profile-note">{{ accountTexts.profile.mistake }}</p>
        <NuxtLink v-else to="/compte/informations" class="profile-link">{{ accountTexts.profile.edit }}</NuxtLink>
    </section>
</template>

<script setup lang="ts">
/* Fiche coiffure en lecture seule : compacte (Mes rendez-vous) ou complète (Mes informations). */
import { accountTexts } from '~/data/account';
import type { HairProfile } from '#shared/types/account';

const props = defineProps<{
    hair: HairProfile
    full?: boolean
}>();

const titleId = useId();
const rows = computed(() => {
    const texts = accountTexts.profile;
    const list = [
        { label: props.full ? texts.usualStylist : texts.stylist, value: props.hair.usualStylist },
        { label: texts.color, value: props.hair.colorFormula },
        { label: texts.nature, value: props.hair.hairType },
        { label: texts.rhythm, value: props.hair.averageWeeks ? texts.rhythmValue(props.hair.averageWeeks) : '' },
    ];
    if (props.full) list.push({ label: texts.lastVisit, value: props.hair.lastVisit ? dateLong(props.hair.lastVisit) : '' });
    return list;
});
</script>

<style scoped>
.profile {
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 24px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-surface);
}

.profile-overline {
    margin: 0;
    font-size: var(--fs-label);
    font-weight: var(--fw-regular);
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.profile-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: var(--fw-regular);
    line-height: 1.12;
}

.profile-intro {
    margin: -8px 0 0;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.profile-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
    margin: 0;
    font-size: var(--fs-body-s);
}

.profile-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
}

.profile-row + .profile-row {
    padding-top: 12px;
    border-top: var(--line);
}

.profile-row dt {
    color: var(--color-text-muted);
}

.profile-row dd {
    margin: 0;
    text-align: right;
}

.profile--full {
    gap: 16px;
}

.profile--full .profile-list {
    gap: 0;
}

.profile--full .profile-row {
    padding: 12px 0;
    border-top: var(--line);
}

.profile-note {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.profile-link {
    align-self: flex-start;
    padding-bottom: 2px;
    border-bottom: 1px solid transparent;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-accent);
    transition: border-color var(--transition);
}

.profile-link:hover {
    border-bottom-color: var(--color-accent);
}

@media (min-width: 640px) {
    .profile {
        padding: 28px;
    }

    .profile--full {
        padding: 32px;
    }
}
</style>
