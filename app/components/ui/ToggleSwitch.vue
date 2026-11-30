<template>
    <span class="switch">
        <input v-model="model" type="checkbox" role="switch" class="switch-input" :disabled="disabled" v-bind="$attrs">
        <span class="switch-track" aria-hidden="true" />
        <span class="switch-thumb" aria-hidden="true" />
    </span>
</template>

<script setup lang="ts">
/* Interrupteur seul (sans libellé visible : passer aria-label). Utilisé par SwitchField et les listes de l'administration. */
defineOptions({ inheritAttrs: false });
defineProps<{ disabled?: boolean }>();
const model = defineModel<boolean>({ default: false });
</script>

<style scoped>
.switch {
    position: relative;
    display: inline-block;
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

@media (prefers-reduced-motion: reduce) {
    .switch-track,
    .switch-thumb {
        transition: none;
    }
}
</style>
