<template>
    <aside class="help" :aria-labelledby="titleId">
        <div class="help-text">
            <h2 :id="titleId" class="help-title">{{ title }}</h2>
            <p class="help-body">
                <span :class="{ 'hide-mobile': textShort }">{{ text }}</span>
                <span v-if="textShort" class="only-mobile">{{ textShort }}</span>
            </p>
        </div>
        <BaseButton :to="to" variant="outline" size="sm" class="help-button">{{ cta }}</BaseButton>
    </aside>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

defineProps<{
    title: string
    text: string
    textShort?: string
    cta: string
    to: RouteLocationRaw
}>();

const titleId = useId();
</script>

<style scoped>
.help {
    display: flex;
    flex-direction: column;
    gap: 14px;
    padding: 22px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-surface);
}

.help-text {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.help-title {
    font-size: 22px;
    line-height: 1.12;
}

.help-body {
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.help .help-button {
    align-self: flex-start;
}

@media (min-width: 640px) {
    .help {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 40px;
        padding: 40px 44px;
    }

    .help-text {
        gap: 8px;
    }

    .help-title {
        font-size: 30px;
    }

    .help-body {
        font-size: var(--fs-input);
    }

    .help .help-button {
        align-self: center;
        padding: 15px 30px;
    }
}
</style>
