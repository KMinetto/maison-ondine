<template>
    <FieldShell v-bind="rootAttrs" :id="id" :label="label" :optional="optional" :hint="hint" :error="error">
        <textarea
            v-if="multiline"
            :id="id"
            v-model="model"
            class="field-control field-control--multiline"
            :name="name"
            :rows="rows"
            :placeholder="placeholder"
            :required="required"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="describedBy"
            v-bind="controlAttrs"
        />
        <input
            v-else
            :id="id"
            v-model="model"
            class="field-control"
            :type="type"
            :name="name"
            :placeholder="placeholder"
            :autocomplete="autocomplete"
            :inputmode="inputmode"
            :required="required"
            :aria-invalid="error ? 'true' : undefined"
            :aria-describedby="describedBy"
            v-bind="controlAttrs"
        >
    </FieldShell>
</template>

<script setup lang="ts">
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        label: string
        type?: 'text' | 'email' | 'tel' | 'password' | 'number' | 'date'
        name?: string
        placeholder?: string
        autocomplete?: string
        inputmode?: 'text' | 'email' | 'tel' | 'numeric' | 'decimal'
        required?: boolean
        optional?: boolean
        hint?: string
        error?: string
        multiline?: boolean
        rows?: number
    }>(),
    { type: 'text', rows: 5 },
);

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
.field-control--multiline {
    resize: vertical;
}
</style>
