<template>
    <NuxtLayout>
        <div ref="root" class="error-page">
            <p class="error-code" aria-hidden="true" data-animate>{{ is404 ? '404' : error?.statusCode ?? '500' }}</p>
            <h1 class="error-title" data-animate>{{ content.title }}</h1>
            <p class="error-text" data-animate>{{ content.text }}</p>
            <div class="error-actions" data-animate>
                <BaseButton variant="outline" @click="goHome">Retour à l'accueil</BaseButton>
                <BaseButton :to="bookingLink.to" @click="clearError()">{{ bookingLink.label }}</BaseButton>
            </div>
        </div>
    </NuxtLayout>
</template>

<script setup lang="ts">
import type { NuxtError } from '#app';
import { errorPages } from '~/data/errors';
import { bookingLink } from '~/data/site';

const props = defineProps<{
    error: NuxtError
}>();

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

const is404 = computed(() => props.error?.statusCode === 404);
const content = computed(() => (is404.value ? errorPages.notFound : errorPages.generic));

useSeoMeta({
    title: () => content.value.title,
    robots: 'noindex',
});

function goHome() {
    clearError({ redirect: '/' });
}
</script>

<style scoped>
.error-page {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 22px;
    padding: 72px 22px 88px;
    text-align: center;
}

.error-code {
    font-family: var(--font-display);
    font-size: 120px;
    font-style: italic;
    line-height: .9;
    letter-spacing: -.03em;
    color: var(--color-accent);
}

.error-title {
    max-width: 720px;
    font-size: 38px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.error-text {
    max-width: 500px;
    font-size: var(--fs-body);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.error-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 10px;
}

@media (min-width: 1024px) {
    .error-page {
        padding: 130px var(--gutter) 140px;
    }

    .error-code {
        font-size: 180px;
    }

    .error-title {
        font-size: 52px;
    }
}
</style>
