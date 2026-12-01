<template>
    <section ref="root" class="gallery" :aria-labelledby="titleId">
        <div class="gallery-head" data-animate>
            <div class="gallery-titles">
                <p class="overline">{{ overline }}</p>
                <h2 :id="titleId" class="gallery-title">{{ title }}</h2>
            </div>
            <p class="gallery-text">{{ text }}</p>
        </div>
        <ul class="gallery-grid">
            <li v-for="photo in photos" :key="photo.label" class="gallery-item" data-animate>
                <ImagePlaceholder
                    class="gallery-media"
                    :src="photo.image"
                    :alt="photo.alt"
                    :label="photo.label"
                    sizes="xs:100vw sm:100vw md:50vw lg:33vw"
                />
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
import type { GalleryPhoto } from '~/data/salon';

defineProps<{
    overline: string
    title: string
    text: string
    photos: GalleryPhoto[]
}>();

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.gallery {
    display: flex;
    flex-direction: column;
    gap: 28px;
    padding: 48px 22px;
}

.gallery-head {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.gallery-titles {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.gallery-title {
    font-size: 34px;
    line-height: 1.08;
}

.gallery-text {
    max-width: 320px;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.gallery-grid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
}

.gallery-item:first-child {
    grid-column: 1 / -1;
}

.gallery-media {
    height: 100%;
    min-height: 150px;
    border-radius: 2px;
}

.gallery-item:first-child .gallery-media {
    aspect-ratio: 4 / 3;
}

@media (min-width: 1024px) {
    .gallery {
        gap: 38px;
        padding: 96px var(--gutter);
    }

    .gallery-head {
        flex-direction: row;
        justify-content: space-between;
        align-items: flex-end;
    }

    .gallery-title {
        font-size: 46px;
    }

    .gallery-grid {
        grid-template-columns: 1.3fr 1fr 1fr;
        grid-template-rows: 260px 260px;
        gap: 16px;
    }

    .gallery-item:first-child {
        grid-column: auto;
        grid-row: span 2;
    }

    .gallery-item:first-child .gallery-media {
        aspect-ratio: auto;
    }
}
</style>
