<template>
    <div class="media placeholder-hatch" :style="ratio ? { aspectRatio: ratio } : undefined">
        <NuxtImg
            v-if="src"
            :src="src"
            :alt="alt"
            :sizes="sizes"
            :loading="priority ? 'eager' : loading"
            :fetchpriority="priority ? 'high' : undefined"
            :preload="priority ? { fetchPriority: 'high' } : undefined"
            class="media-img"
            :style="focus ? { objectPosition: focus } : undefined"
        />
        <span v-else-if="label" class="media-label" aria-hidden="true">{{ label }}</span>
    </div>
</template>

<script setup lang="ts">
/*
 * Emplacement d'image des maquettes (zones hachurées « photo … »).
 * Sans `src`, affiche les hachures et la légende ; avec `src`, l'image couvre la zone.
 */
withDefaults(
    defineProps<{
        src?: string
        alt?: string
        /** Légende affichée tant que l'image manque, ex. « photo balayage 4:3 » */
        label?: string
        /** Rapport largeur / hauteur CSS, ex. « 4 / 3 ». Sinon, la hauteur vient du parent. */
        ratio?: string
        sizes?: string
        loading?: 'lazy' | 'eager'
        /** Point de cadrage CSS (object-position), ex. « center 20% » pour un portrait */
        focus?: string
        /** Photo principale en haut de page : préchargée en priorité (plus grand élément affiché) */
        priority?: boolean
    }>(),
    { alt: '', sizes: '100vw', loading: 'lazy' },
);
</script>

<style scoped>
.media {
    position: relative;
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
}

.media-img {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.media-label {
    font-family: var(--font-mono);
    font-size: var(--fs-micro);
    letter-spacing: .08em;
    color: var(--color-text-muted);
}
</style>
