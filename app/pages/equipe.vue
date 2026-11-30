<template>
    <div class="page">
        <PageHeader :overline="equipePage.overline" :title="equipePage.title">
            {{ equipePage.intro }}
        </PageHeader>
        <ul ref="root" class="team-grid" aria-label="Les membres de l'équipe">
            <li v-for="member in team" :key="member.id" data-animate>
                <TeamCard :member="member" />
            </li>
        </ul>
        <InfoBand v-bind="equipePage.noPreference" />
    </div>
</template>

<script setup lang="ts">
import { equipePage } from '~/data/equipe';

/* Membres lus dans la base (administrables) ; page régénérée toutes les heures */
const { data } = await useFetch('/api/team', { key: 'equipe' });
const team = computed(() => data.value ?? []);

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

useSeoMeta({
    title: "L'équipe",
    description: "Les six coiffeurs et coloristes de Maison Ondine (Paris 3e) : balayage main levée, couleurs végétales, coupes, chignons d'occasion et rituels de soin.",
});
</script>

<style scoped>
.team-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
    padding: 8px 22px 48px;
}

.team-grid > li {
    display: flex;
}

.team-grid > li > * {
    flex: 1;
}

@media (min-width: 640px) {
    .team-grid {
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: 24px;
        padding: 0 var(--gutter) 72px;
    }
}

@media (min-width: 1024px) {
    .team-grid {
        grid-template-columns: repeat(3, minmax(0, 1fr));
        padding-bottom: 96px;
    }
}
</style>
