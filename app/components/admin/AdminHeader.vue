<template>
    <div class="ahead">
        <div>
            <h1 class="ahead-title">{{ title }}</h1>
            <p v-if="subtitle" class="ahead-sub">{{ subtitle }}</p>
        </div>
        <div v-if="$slots.default" class="ahead-actions">
            <slot />
        </div>
    </div>
</template>

<script setup lang="ts">
/* En-tête des pages d'administration : titre, sous-titre, recherche et action principale. */
defineProps<{ title: string, subtitle?: string }>();
</script>

<style scoped>
.ahead {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 20px;
    border-bottom: var(--line-soft);
}

.ahead-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 32px;
    font-weight: var(--fw-regular);
    line-height: 1.1;
}

.ahead-sub {
    margin: 4px 0 0;
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.ahead-actions {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

@media (min-width: 1024px) {
    .ahead {
        padding: 24px 34px;
    }
}
</style>
