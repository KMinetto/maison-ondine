<template>
    <div class="field" :class="{ 'field--error': !!error }">
        <label :for="id" class="field-label">
            {{ label }}
            <span v-if="optional" class="field-optional">(facultatif)</span>
        </label>
        <slot />
        <p v-if="hint && !error" :id="`${id}-hint`" class="field-hint">{{ hint }}</p>
        <p v-if="error" :id="`${id}-error`" class="field-error">
            <span aria-hidden="true">⚠ </span>{{ error }}
        </p>
    </div>
</template>

<script setup lang="ts">
/* Enveloppe commune à FormField et SelectField : libellé, aide, message d'erreur. */
defineProps<{
    id: string
    label: string
    optional?: boolean
    hint?: string
    error?: string
}>();
</script>

<style scoped>
.field {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.field-label {
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.field-optional {
    text-transform: none;
    letter-spacing: 0;
}

.field-hint {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.field-error {
    font-size: var(--fs-ui);
    color: var(--color-danger);
}
</style>

<style>
/* Contrôle (input, textarea, select) placé dans le slot — non scopé volontairement */
.field-control {
    width: 100%;
    padding: 14px;
    border: var(--line);
    border-radius: var(--radius-button);
    background-color: var(--color-paper);
    font-size: var(--fs-input);
    line-height: 1.5;
    color: var(--color-text);
    transition: border-color var(--transition), box-shadow var(--transition);
}

.field-control::placeholder {
    color: var(--color-text-muted);
    opacity: 1;
}

.field-control:focus-visible {
    outline: none;
    border-color: var(--color-accent);
    box-shadow: 0 0 0 1px var(--color-accent);
}

.field--error .field-control {
    border-color: var(--color-danger);
}

.field--error .field-control:focus-visible {
    box-shadow: 0 0 0 1px var(--color-danger);
}
</style>
