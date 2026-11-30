<template>
    <label class="switch-field">
        <span class="switch-text">
            <span class="switch-label">{{ label }}</span>
            <span v-if="description" :id="`${id}-desc`" class="switch-description">{{ description }}</span>
        </span>
        <ToggleSwitch
            v-model="model"
            :name="name"
            :disabled="disabled"
            :aria-describedby="description ? `${id}-desc` : undefined"
        />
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

@media (min-width: 640px) {
    .switch-field {
        gap: 40px;
    }
}
</style>
