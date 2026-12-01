<template>
    <section ref="root" class="house" aria-labelledby="house-title">
        <ImagePlaceholder class="house-media" :src="content.image" :alt="content.alt" sizes="xs:100vw md:100vw lg:45vw" />
        <div class="house-content">
            <p class="overline" data-animate>{{ content.overline }}</p>
            <h2 id="house-title" class="house-title" data-animate>{{ content.title }}</h2>
            <p class="house-text" data-animate>{{ content.text }}</p>
            <figure class="house-quote" data-animate>
                <blockquote>
                    <p>{{ content.quote }}</p>
                </blockquote>
                <figcaption class="house-author">{{ content.author }}</figcaption>
            </figure>
        </div>
    </section>
</template>

<script setup lang="ts">
defineProps<{
    content: {
        overline: string
        title: string
        text: string
        quote: string
        author: string
        image?: string
        alt?: string
    }
}>();

const root = ref<HTMLElement | null>(null);
useSectionAnimation(root, (_el, { parallax }) => parallax('.house-media'));
</script>

<style scoped>
.house {
    display: flex;
    flex-direction: column;
    border-top: var(--line-soft);
    background-color: var(--color-surface);
}

.house-media {
    aspect-ratio: 4 / 5;
    max-height: 520px;
}

.house-content {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 24px;
    padding: 48px 22px;
}

.house-title {
    max-width: 460px;
    font-size: 34px;
    line-height: 1.08;
}

.house-text {
    max-width: 520px;
    font-size: var(--fs-input);
    line-height: 1.75;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.house-quote {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.house-quote blockquote {
    max-width: 460px;
    margin-top: 8px;
    padding-left: 22px;
    border-left: var(--line-width) solid var(--color-accent);
    font-size: 21px;
    font-style: italic;
    line-height: 1.45;
    color: var(--color-accent);
}

.house-author {
    font-size: var(--fs-small);
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

@media (min-width: 640px) {
    .house-content {
        padding: 72px var(--gutter);
    }

    .house-title {
        font-size: 40px;
    }

    .house-text {
        font-size: var(--fs-body);
    }

    .house-quote blockquote {
        font-size: 24px;
    }
}

@media (min-width: 1024px) {
    .house {
        display: grid;
        grid-template-columns: .9fr 1.1fr;
    }

    .house-media {
        min-height: 520px;
        max-height: none;
        aspect-ratio: auto;
    }

    .house-content {
        padding: 96px 72px;
    }

    .house-title {
        font-size: 44px;
    }
}
</style>
