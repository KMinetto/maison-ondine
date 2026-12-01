<template>
    <section ref="root" class="split" :aria-labelledby="titleId">
        <ImagePlaceholder
            class="split-media"
            :src="image"
            :alt="alt"
            :label="imageLabel"
            sizes="xs:100vw md:100vw lg:45vw"
        />
        <div class="split-content">
            <p class="overline" data-animate>{{ overline }}</p>
            <h2 :id="titleId" class="split-title" data-animate>{{ title }}</h2>
            <p class="split-text" data-animate>{{ text }}</p>
            <ul v-if="points?.length" class="split-points" data-animate>
                <li v-for="point in points" :key="point">{{ point }}</li>
            </ul>
        </div>
    </section>
</template>

<script setup lang="ts">
/* Photo à gauche, texte et liste à droite (ex. « Couleurs végétales » sur /salon) */
defineProps<{
    overline: string
    title: string
    text: string
    points?: string[]
    image?: string
    imageLabel?: string
    alt?: string
}>();

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root, (_el, { parallax }) => parallax('.split-media'));
</script>

<style scoped>
.split {
    display: flex;
    flex-direction: column;
}

.split-media {
    aspect-ratio: 4 / 5;
    max-height: 560px;
}

.split-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 22px;
    padding: 48px 22px;
}

.split-title {
    max-width: 500px;
    font-size: 34px;
    line-height: 1.08;
}

.split-text {
    max-width: 500px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.split-points {
    max-width: 500px;
    margin-top: 6px;
}

.split-points li {
    padding: 16px 0;
    border-top: var(--line);
    font-size: var(--fs-input);
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .split {
        display: grid;
        grid-template-columns: .9fr 1.1fr;
    }

    .split-media {
        height: 560px;
        max-height: none;
        aspect-ratio: auto;
    }

    .split-content {
        padding: 96px 72px;
    }

    .split-title {
        font-size: 44px;
    }

    .split-text {
        font-size: var(--fs-body);
    }
}
</style>
