<template>
    <span class="badge" :class="[`badge--${tone}`, { 'badge--dot': dot }]">
        <span v-if="dot" class="badge-dot" aria-hidden="true" />
        <slot />
    </span>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        /**
         * ondine : confirmé, régulier · ocre : en attente, à relancer
         * prune : annulé, nouveau · neutre : terminé, archivé
         */
        tone?: 'ondine' | 'ocre' | 'prune' | 'neutre'
        /** Pastille de statut (réservations) ; sans pastille = étiquette (clients) */
        dot?: boolean
    }>(),
    { tone: 'ondine', dot: false },
);
</script>

<style scoped>
.badge {
    display: inline-flex;
    align-items: center;
    gap: 7px;
    padding: 3px 10px;
    border-radius: var(--radius-pill);
    font-size: var(--fs-label);
    white-space: nowrap;
}

.badge--dot {
    padding: 5px 11px;
    font-size: var(--fs-small);
}

.badge-dot {
    width: 6px;
    height: 6px;
    border-radius: var(--radius-pill);
    background-color: currentColor;
}

.badge--ondine {
    background-color: var(--ondine-clair);
    color: var(--ondine-fonce);
}

.badge--ocre {
    background-color: var(--ocre-clair);
    color: var(--ocre);
}

.badge--prune {
    background-color: var(--prune-clair);
    color: var(--prune);
}

.badge--neutre {
    background-color: var(--sable);
    color: var(--encre-douce);
}
</style>
