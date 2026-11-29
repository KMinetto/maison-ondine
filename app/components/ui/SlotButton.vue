<template>
    <button
        type="button"
        class="slot"
        :class="{ 'slot--selected': selected && !taken, 'slot--taken': taken }"
        :disabled="taken"
        :aria-pressed="taken ? undefined : selected"
        :aria-label="taken ? `${time}, déjà réservé` : undefined"
    >
        {{ time }}
    </button>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        time: string
        selected?: boolean
        /** Créneau déjà réservé : barré, non cliquable */
        taken?: boolean
    }>(),
    { selected: false, taken: false },
);
</script>

<style scoped>
.slot {
    flex: 1;
    min-width: 0;
    padding: 12px 0;
    border: var(--line);
    border-radius: var(--radius-button);
    background-color: var(--color-paper);
    font-size: var(--fs-body-s);
    text-align: center;
    color: var(--color-text);
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition);
}

.slot:hover {
    border-color: var(--color-accent);
}

.slot--selected {
    background-color: var(--color-accent);
    border-color: var(--color-accent);
    color: var(--papier);
}

.slot--taken {
    background-color: transparent;
    border-style: dashed;
    border-color: var(--lin);
    color: var(--desactive);
    text-decoration: line-through;
    cursor: default;
}

@media (prefers-reduced-motion: reduce) {
    .slot {
        transition: none;
    }
}
</style>
