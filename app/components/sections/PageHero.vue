<template>
    <header ref="root" class="page-hero">
        <div class="page-hero-text">
            <p class="overline" data-animate>{{ overline }}</p>
            <h1 class="page-hero-title" data-animate>
                {{ title }} <em v-if="titleAccent" class="page-hero-accent">{{ titleAccent }}</em>
            </h1>
            <p class="page-hero-lead" data-animate>{{ text }}</p>
            <div v-if="$slots.actions" class="page-hero-actions" data-animate>
                <slot name="actions" />
            </div>
        </div>
        <ImagePlaceholder
            class="page-hero-media parallax-media"
            :src="image"
            :alt="alt"
            :label="imageLabel"
            sizes="xs:100vw md:100vw lg:50vw"
            priority
        />
    </header>
</template>

<script setup lang="ts">
/* En-tête de page en deux colonnes (texte + photo), ex. /salon */
defineProps<{
    overline: string
    title: string
    titleAccent?: string
    text: string
    image?: string
    imageLabel?: string
    alt?: string
}>();

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root, (_el, { parallax }) => parallax('.page-hero-media', 'top top'));
</script>

<style scoped>
.page-hero {
    display: flex;
    flex-direction: column;
    border-bottom: var(--line-soft);
}

.page-hero-text {
    display: flex;
    flex-direction: column;
    gap: 20px;
    padding: 36px 22px 32px;
}

.page-hero-title {
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.page-hero-accent {
    color: var(--color-accent);
}

.page-hero-lead {
    max-width: 480px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.page-hero-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 6px;
}

.page-hero-media {
    aspect-ratio: 4 / 3;
}

@media (min-width: 640px) {
    .page-hero-text {
        gap: 28px;
        padding: 72px var(--gutter) 64px;
    }

    .page-hero-title {
        font-size: 64px;
    }

    .page-hero-lead {
        font-size: 17px;
    }
}

@media (min-width: 1024px) {
    .page-hero {
        display: grid;
        grid-template-columns: 1.02fr .98fr;
    }

    .page-hero-text {
        justify-content: center;
        padding: 100px 64px 88px var(--gutter);
    }

    .page-hero-title {
        font-size: 80px;
    }

    .page-hero-media {
        height: 680px;
        aspect-ratio: auto;
    }
}
</style>
