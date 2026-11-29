<template>
    <div class="chips" role="group" :aria-label="label">
        <button
            v-for="option in options"
            :key="option.value ?? 'all'"
            type="button"
            class="chip"
            :aria-pressed="model === option.value"
            @click="model = option.value"
        >
            {{ option.label }}
        </button>
    </div>
</template>

<script setup lang="ts">
export interface ChipOption {
    /** null = « Tout voir » */
    value: string | null
    label: string
}

defineProps<{
    label: string
    options: ChipOption[]
}>();

const model = defineModel<string | null>({ default: null });
</script>

<style scoped>
.chips {
    display: flex;
    gap: 8px;
    overflow-x: auto;
    scrollbar-width: none;
}

.chip {
    flex: none;
    padding: 8px 16px;
    border: var(--line-width) solid var(--lin-fonce);
    border-radius: var(--radius-pill);
    background: transparent;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-link);
    white-space: nowrap;
    color: var(--color-text-soft);
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition);
}

.chip:hover {
    border-color: var(--color-text);
}

.chip[aria-pressed='true'] {
    background-color: var(--color-text);
    border-color: var(--color-text);
    color: var(--ivoire);
}

@media (min-width: 1024px) {
    .chips {
        gap: 10px;
        flex-wrap: wrap;
    }

    .chip {
        padding: 9px 18px;
        letter-spacing: var(--tracking-nav);
    }
}
</style>
