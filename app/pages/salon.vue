<template>
    <div class="page">
        <PageHero v-bind="salonPage.hero">
            <template #actions>
                <BaseButton :to="bookingLink.to">{{ bookingLink.label }}</BaseButton>
                <BaseButton to="/equipe" variant="outline">Rencontrer l'équipe</BaseButton>
            </template>
        </PageHero>
        <StatsRow :stats="salonPage.stats" />
        <GallerySection v-bind="salonPage.gallery" />
        <MethodSteps v-bind="salonPage.method" />
        <MediaSplit v-bind="salonPage.colors" />
        <VisitInfo />
        <CtaBand
            :overline="bookingBand.overline"
            :title="bookingBand.title"
            :title-short="bookingBand.titleShort"
            :cta="bookingBand.cta"
            :cta-short="bookingBand.ctaShort"
        />
    </div>
</template>

<script setup lang="ts">
import { bookingBand } from '~/data/home';
import { salonPage } from '~/data/salon';
import { bookingLink } from '~/data/site';

useSeoMeta({
    title: 'Le salon',
    description: "Maison Ondine, salon de coiffure installé dans un ancien atelier de passementerie rue de Saintonge (Paris 3e) : dix fauteuils, lumière du nord, couleurs végétales.",
});
</script>
