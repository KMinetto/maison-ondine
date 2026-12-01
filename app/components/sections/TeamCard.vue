<template>
    <article class="team-card">
        <ImagePlaceholder
            class="team-media"
            :src="member.image"
            :alt="`Portrait de ${member.fullName ?? member.name}`"
            :label="`portrait ${member.name} — 4:5`"
            sizes="xs:100vw sm:100vw md:50vw lg:33vw"
            focus="center 15%"
            :loading="eager ? 'eager' : 'lazy'"
        />
        <div class="team-content">
            <p class="team-role">
                <span class="team-dot" :style="{ backgroundColor: member.color }" aria-hidden="true" />
                {{ member.role }}
            </p>
            <h2 class="team-name">{{ member.fullName ?? member.name }}</h2>
            <p class="team-text">{{ member.specialties }}</p>
            <div class="team-footer">
                <TextLink :to="{ path: '/reservation', query: { coiffeur: member.id } }" class="team-link">
                    Réserver avec {{ member.name }} →
                </TextLink>
            </div>
        </div>
    </article>
</template>

<script setup lang="ts">
import type { TeamMember } from '~/data/equipe';

defineProps<{
    member: TeamMember
    /** Premier portrait de la page : chargé tout de suite (plus grand élément affiché sur mobile) */
    eager?: boolean
}>();
</script>

<style scoped>
.team-card {
    display: flex;
    flex-direction: column;
    overflow: hidden;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    transition:
        border-color var(--transition),
        box-shadow var(--transition),
        transform var(--transition);
}

.team-card:hover {
    border-color: var(--color-accent);
    transform: translateY(var(--lift-md));
    box-shadow: var(--shadow-hover);
}

.team-media {
    aspect-ratio: 4 / 5;
}

.team-content {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 10px;
    padding: 26px 26px 28px;
}

.team-role {
    display: flex;
    align-items: center;
    gap: 9px;
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-label);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.team-dot {
    flex: none;
    width: 9px;
    height: 9px;
    border-radius: var(--radius-pill);
}

.team-name {
    font-size: 32px;
    line-height: 1.12;
}

.team-text {
    flex: 1;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.team-footer {
    margin-top: 6px;
    padding-top: 16px;
    border-top: var(--line-soft);
}

.team-footer .team-link {
    color: var(--color-accent);
}

@media (min-width: 1024px) {
    .team-media {
        height: 380px;
        aspect-ratio: auto;
    }
}

@media (prefers-reduced-motion: reduce) {
    .team-card:hover {
        transform: none;
    }
}
</style>
