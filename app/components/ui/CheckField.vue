<template>
    <div class="check-wrap">
        <label class="check" :class="{ 'check--error': !!error }">
            <input
                v-model="model"
                type="checkbox"
                class="check-input"
                :name="name"
                :required="required"
                :aria-invalid="error ? 'true' : undefined"
                :aria-describedby="error ? `${id}-error` : undefined"
            >
            <span class="check-text"><slot>{{ label }}</slot></span>
        </label>
        <p v-if="error" :id="`${id}-error`" class="check-error">
            <span aria-hidden="true">⚠ </span>{{ error }}
        </p>
    </div>
</template>

<script setup lang="ts">
defineProps<{
    /** Texte simple ; utiliser le slot pour un texte avec lien */
    label?: string
    name?: string
    required?: boolean
    error?: string
}>();

const model = defineModel<boolean>({ default: false });
const id = useId();
</script>

<style scoped>
.check-wrap {
    display: flex;
    flex-direction: column;
    gap: 7px;
}

.check {
    display: flex;
    gap: 12px;
    align-items: flex-start;
    font-size: var(--fs-body-s);
    line-height: 1.55;
    color: var(--color-text-soft);
    cursor: pointer;
}

.check-input {
    flex: none;
    width: 16px;
    height: 16px;
    margin-top: 3px;
    accent-color: var(--color-accent);
    cursor: pointer;
}

.check-text :deep(a) {
    color: var(--color-accent);
    border-bottom: var(--line-width) solid currentColor;
}

.check--error .check-input {
    outline: 1px solid var(--color-danger);
    outline-offset: 1px;
}

.check-error {
    padding-left: 28px;
    font-size: var(--fs-ui);
    color: var(--color-danger);
}
</style>
