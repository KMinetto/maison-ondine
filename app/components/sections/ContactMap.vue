<template>
    <section class="map" aria-label="Plan d'accès">
        <div v-if="externalMedia" ref="container" class="map-canvas" role="region" aria-label="Carte interactive : Maison Ondine, 14 rue de Saintonge, Paris 3e" />

        <div v-else class="map-placeholder placeholder-hatch">
            <svg class="map-pin" aria-hidden="true" width="56" height="56" viewBox="0 0 44 44" fill="none">
                <path d="M22 41s13-11.2 13-21a13 13 0 10-26 0c0 9.8 13 21 13 21z" />
                <circle cx="22" cy="20" r="5" />
            </svg>
            <div class="map-consent">
                <p class="map-consent-title">{{ site.name }}</p>
                <p class="map-consent-text">
                    {{ site.address.street }}, {{ site.address.postalCode }} {{ site.address.city }}<br>
                    La carte interactive ({{ contactPage.map.provider }}) n'est chargée qu'avec votre accord.
                </p>
                <BaseButton size="sm" @click="allowMap">Afficher la carte</BaseButton>
            </div>
        </div>
    </section>
</template>

<script setup lang="ts">
import type { Map as MapLibreMap } from 'maplibre-gl';
import { contactPage } from '~/data/contact';
import { site } from '~/data/site';

const { externalMedia, save } = useConsent();
const container = ref<HTMLElement | null>(null);
let map: MapLibreMap | undefined;

function allowMap() {
    save({ externalMedia: true });
}

async function createMap() {
    if (map || !container.value) return;

    const [maplibregl, { default: workerUrl }] = await Promise.all([
        import('maplibre-gl'),
        /* Le worker est autonome : Vite le copie tel quel et MapLibre le charge par son URL */
        import('maplibre-gl/dist/maplibre-gl-worker.mjs?url'),
        import('maplibre-gl/dist/maplibre-gl.css'),
    ]);
    maplibregl.setWorkerUrl(workerUrl);

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    map = new maplibregl.Map({
        container: container.value,
        style: contactPage.map.style,
        center: contactPage.map.center,
        zoom: contactPage.map.zoom,
        scrollZoom: false,
        cooperativeGestures: true,
        fadeDuration: reduceMotion ? 0 : 300,
        locale: {
            'NavigationControl.ZoomIn': 'Zoomer',
            'NavigationControl.ZoomOut': 'Dézoomer',
            'NavigationControl.ResetBearing': 'Réorienter vers le nord',
            'CooperativeGesturesHandler.WindowsHelpText': 'Utilisez Ctrl + molette pour zoomer',
            'CooperativeGesturesHandler.MacHelpText': 'Utilisez ⌘ + molette pour zoomer',
            'CooperativeGesturesHandler.MobileHelpText': 'Utilisez deux doigts pour déplacer la carte',
        },
    });

    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right');

    new maplibregl.Marker({ color: getComputedStyle(document.documentElement).getPropertyValue('--ondine').trim() || '#1d5b63' })
        .setLngLat(contactPage.map.center)
        .setPopup(new maplibregl.Popup({ offset: 28, closeButton: false }).setText(`${site.name} — ${site.address.street}`))
        .addTo(map);
}

watch(externalMedia, async (allowed) => {
    if (!allowed) {
        map?.remove();
        map = undefined;
        return;
    }
    await nextTick();
    createMap();
});

onMounted(() => {
    if (externalMedia.value) createMap();
});

onBeforeUnmount(() => {
    map?.remove();
    map = undefined;
});
</script>

<style scoped>
.map {
    border-top: var(--line-soft);
    border-bottom: var(--line-soft);
}

.map-canvas,
.map-placeholder {
    height: 320px;
}

.map-placeholder {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 16px;
    padding: 24px 22px;
}

.map-pin path {
    fill: var(--color-accent);
}

.map-pin circle {
    fill: var(--ivoire);
}

.map-consent {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
    max-width: 340px;
    padding: 14px 18px;
    border: var(--line);
    border-radius: var(--radius-button);
    background-color: var(--ivoire);
    font-size: var(--fs-ui);
    line-height: 1.6;
}

.map-consent-title {
    font-family: var(--font-display);
    font-size: 20px;
}

.map-consent-text {
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .map-canvas,
    .map-placeholder {
        height: 420px;
    }

    .map-placeholder {
        flex-direction: row;
    }
}
</style>
