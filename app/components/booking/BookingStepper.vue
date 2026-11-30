<template>
    <nav class="stepper" aria-label="Étapes de la réservation">
        <ol class="stepper-list">
            <li v-for="(label, index) in bookingTexts.steps" :key="label">
                <button
                    type="button"
                    class="stepper-item"
                    :class="stateOf(index + 1)"
                    :disabled="done || index + 1 > reachable || index + 1 === step"
                    :aria-current="!done && index + 1 === step ? 'step' : undefined"
                    @click="emit('go', index + 1)"
                >
                    <span class="stepper-dot" aria-hidden="true">{{ done ? '✓' : index + 1 }}</span>
                    <span class="stepper-label">{{ label }}</span>
                    <span v-if="done || index + 1 < step" class="sr-only"> (terminée)</span>
                </button>
            </li>
        </ol>
    </nav>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';

const props = defineProps<{
    step: number
    reachable: number
    done?: boolean
}>();

const emit = defineEmits<{
    go: [step: number]
}>();

function stateOf(value: number) {
    if (props.done || value < props.step) return 'is-done';
    if (value === props.step) return 'is-current';
    return 'is-todo';
}
</script>

<style scoped>
.stepper-list {
    display: flex;
    align-items: center;
    gap: 28px;
}

.stepper-item {
    display: flex;
    align-items: center;
    gap: 10px;
    padding: 4px 0;
    border: 0;
    background: transparent;
    cursor: pointer;
}

.stepper-item:disabled {
    cursor: default;
}

.stepper-dot {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 26px;
    height: 26px;
    border-radius: var(--radius-pill);
    font-size: var(--fs-small);
    transition: background-color var(--transition), color var(--transition);
}

.stepper-label {
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.is-current .stepper-dot {
    background-color: var(--color-accent);
    color: var(--ivoire);
}

.is-current .stepper-label {
    color: var(--color-text);
}

.is-done .stepper-dot {
    background-color: var(--color-text);
    color: var(--ivoire);
}

.is-todo .stepper-dot {
    border: var(--line-width) solid var(--lin-fonce);
    color: var(--color-text-muted);
}

.stepper-item:not(:disabled):hover .stepper-label {
    color: var(--color-text);
}
</style>
