<template>
    <label class="search">
        <span class="sr-only">{{ label }}</span>
        <span class="search-icon" aria-hidden="true">⌕</span>
        <input v-model="model" type="search" class="search-input" :placeholder="label">
    </label>
</template>

<script setup lang="ts">
defineProps<{ label: string }>();
const model = defineModel<string>({ default: '' });
</script>

<style scoped>
.search {
    position: relative;
    display: block;
    width: 300px;
    max-width: 100%;
}

.search-icon {
    position: absolute;
    left: 13px;
    top: 50%;
    transform: translateY(-50%);
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.search-input {
    width: 100%;
    padding: 11px 14px 11px 34px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: var(--color-paper);
    font-family: inherit;
    font-size: var(--fs-ui);
}

.search-input:focus {
    outline: var(--focus-ring);
    outline-offset: 1px;
}
</style>
