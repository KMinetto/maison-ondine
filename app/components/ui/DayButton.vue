<template>
    <button
        type="button"
        class="day"
        :class="{ 'day--selected': selected, 'day--full': full }"
        :aria-pressed="selected"
        :aria-label="ariaLabel"
    >
        <span class="day-dow">{{ dow }}</span>
        <span class="day-num">{{ num }}</span>
        <span v-if="count" class="day-count">{{ count }}</span>
    </button>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        dow: string
        num: string
        /** « 5 créneaux », « complet » */
        count?: string
        selected?: boolean
        full?: boolean
        ariaLabel?: string
    }>(),
    { selected: false, full: false },
);
</script>

<style scoped>
.day {
    display: flex;
    flex: 1;
    flex-direction: column;
    align-items: center;
    min-width: 0;
    padding: 12px 4px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    color: var(--color-text);
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition);
}

.day:hover {
    border-color: var(--color-accent);
}

.day-dow,
.day-count {
    font-size: var(--fs-label);
    opacity: .75;
}

.day-dow {
    letter-spacing: .14em;
    text-transform: uppercase;
}

.day-num {
    font-family: var(--font-display);
    font-size: 24px;
    line-height: 1.3;
}

.day-count {
    display: none;
    white-space: nowrap;
}

.day--full .day-num {
    color: var(--color-text-muted);
}

.day--selected {
    border-color: var(--color-accent);
    background-color: var(--color-accent);
    color: var(--ivoire);
}

.day--selected .day-num {
    color: var(--ivoire);
}

@media (min-width: 640px) {
    .day {
        padding: 16px 10px;
    }

    .day-num {
        font-size: 28px;
    }

    .day-count {
        display: block;
    }
}
</style>
