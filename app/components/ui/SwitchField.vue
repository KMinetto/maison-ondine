<template>
    <label class="switch-field">
        <span class="switch-text">
            <span class="switch-label">{{ label }}</span>
            <span v-if="description" :id="`${id}-desc`" class="switch-description">{{ description }}</span>
        </span>
        <span class="switch">
            <input
                v-model="model"
                type="checkbox"
                role="switch"
                class="switch-input"
                :name="name"
                :disabled="disabled"
                :aria-describedby="description ? `${id}-desc` : undefined"
            >
            <span class="switch-track" aria-hidden="true" />
            <span class="switch-thumb" aria-hidden="true" />
        </span>
    </label>
</template>

<script setup lang="ts">
defineProps<{
    label: string
    description?: string
    name?: string
    disabled?: boolean
}>();

const model = defineModel<boolean>({ default: false });
const id = useId();
</script>

<style scoped>
.switch-field {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 24px;
    padding: 20px 0;
    border-top: var(--line);
    cursor: pointer;
}

.switch-text {
    display: flex;
    flex-direction: column;
    gap: 4px;
    max-width: 520px;
}

.switch-label {
    font-size: var(--fs-body);
}

.switch-description {
    font-size: var(--fs-body-s);
    line-height: 1.55;
    color: var(--color-text-muted);
}

.switch {
    position: relative;
    flex: none;
    width: 44px;
    height: 24px;
}

.switch-input {
    position: absolute;
    inset: 0;
    z-index: 2;
    width: 100%;
    height: 100%;
    margin: 0;
    opacity: 0;
    cursor: pointer;
}

.switch-track {
    position: absolute;
    inset: 0;
    border-radius: var(--radius-pill);
    background-color: var(--gres-deco);
    transition: background-color var(--transition);
}

.switch-thumb {
    position: absolute;
    top: 3px;
    left: 3px;
    width: 18px;
    height: 18px;
    border-radius: var(--radius-pill);
    background-color: var(--color-paper);
    transition: transform var(--transition);
}

.switch-input:checked ~ .switch-track {
    background-color: var(--color-accent);
}

.switch-input:checked ~ .switch-thumb {
    transform: translateX(20px);
}

.switch-input:focus-visible ~ .switch-track {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.switch-input:disabled ~ .switch-track,
.switch-input:disabled ~ .switch-thumb {
    opacity: .5;
}

@media (min-width: 640px) {
    .switch-field {
        gap: 40px;
    }
}

@media (prefers-reduced-motion: reduce) {
    .switch-track,
    .switch-thumb {
        transition: none;
    }
}
</style>
