<template>
    <div class="bar">
        <p class="bar-line">
            <span class="bar-text">{{ text }}</span>
            <span class="bar-price">{{ price }}</span>
        </p>
        <BaseButton block :disabled="busy" class="bar-button" @click="emit('next')">{{ label }}</BaseButton>
    </div>
</template>

<script setup lang="ts">
/* Barre récapitulative en bas d'écran, sur mobile (Mobile-1 / Mobile-2) */
defineProps<{
    text: string
    price: string
    label: string
    busy?: boolean
}>();

const emit = defineEmits<{
    next: []
}>();
</script>

<style scoped>
.bar {
    position: sticky;
    bottom: 0;
    z-index: 20;
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 16px 20px calc(16px + env(safe-area-inset-bottom));
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.bar-line {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
    font-size: var(--fs-ui);
}

.bar-text {
    color: var(--color-text-muted);
}

.bar-price {
    font-family: var(--font-display);
    font-size: 20px;
    white-space: nowrap;
}

.bar .bar-button {
    padding: 17px;
}
</style>
