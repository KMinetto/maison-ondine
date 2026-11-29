<template>
    <FieldShell v-bind="rootAttrs" :id="id" :label="label" :optional="optional" :hint="hint" :error="error">
        <span class="select">
            <select
                :id="id"
                v-model="model"
                class="field-control select-control"
                :name="name"
                :required="required"
                :aria-invalid="error ? 'true' : undefined"
                :aria-describedby="describedBy"
                v-bind="controlAttrs"
            >
                <option v-if="placeholder" value="" disabled>{{ placeholder }}</option>
                <option v-for="option in options" :key="option.value" :value="option.value">
                    {{ option.label }}
                </option>
            </select>
            <span class="select-chevron" aria-hidden="true">▾</span>
        </span>
    </FieldShell>
</template>

<script setup lang="ts">
export interface SelectOption {
    value: string
    label: string
}

defineOptions({ inheritAttrs: false });

const props = defineProps<{
    label: string
    options: SelectOption[]
    name?: string
    placeholder?: string
    required?: boolean
    optional?: boolean
    hint?: string
    error?: string
}>();

const model = defineModel<string>({ default: '' });

const id = useId();

/* class et style vont sur l'enveloppe, les autres attributs sur le contrôle */
const attrs = useAttrs();
const rootAttrs = computed(() => ({ class: attrs.class, style: attrs.style }));
const controlAttrs = computed(() => {
    const { class: _class, style: _style, ...rest } = attrs;
    return rest;
});
const describedBy = computed(() => {
    if (props.error) return `${id}-error`;
    if (props.hint) return `${id}-hint`;
    return undefined;
});
</script>

<style scoped>
.select {
    position: relative;
    display: block;
}

.select-control {
    appearance: none;
    padding-right: 38px;
    cursor: pointer;
}

.select-chevron {
    position: absolute;
    right: 14px;
    top: 50%;
    transform: translateY(-50%);
    font-size: var(--fs-label);
    color: var(--color-text-muted);
    pointer-events: none;
}
</style>
