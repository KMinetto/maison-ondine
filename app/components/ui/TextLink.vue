<template>
    <NuxtLink :to="to" class="text-link">
        <slot />
    </NuxtLink>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

defineProps<{
    to: RouteLocationRaw
}>();
</script>

<style scoped>
.text-link {
    display: inline-block;
    padding-bottom: 3px;
    border-bottom: var(--line-width) solid var(--desactive);
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-link);
    color: var(--color-text);
    transition: border-color var(--transition);
}

.text-link:hover {
    border-color: var(--color-accent);
}
</style>
