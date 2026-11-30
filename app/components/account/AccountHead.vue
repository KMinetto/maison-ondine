<template>
    <div class="acc-head">
        <p class="overline acc-head-overline">{{ accountTexts.overline }}</p>
        <h1 class="acc-head-title">{{ title }}</h1>
        <p v-if="intro" class="acc-head-intro">{{ intro }}</p>
    </div>
</template>

<script setup lang="ts">
import { accountTexts } from '~/data/account';

defineProps<{ title: string, intro?: string }>();
</script>

<style scoped>
.acc-head {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.acc-head-overline {
    margin: 0;
    font-size: var(--fs-micro);
}

.acc-head-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 42px;
    font-weight: var(--fw-regular);
    line-height: 1.02;
    letter-spacing: -.015em;
}

.acc-head-intro {
    max-width: 560px;
    margin: 0;
    font-size: var(--fs-input);
    line-height: 1.6;
    color: var(--color-text-soft);
}

@media (min-width: 640px) {
    .acc-head {
        gap: 10px;
    }

    .acc-head-overline {
        font-size: var(--fs-label);
    }

    .acc-head-title {
        font-size: 52px;
    }
}
</style>
