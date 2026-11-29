<template>
    <div class="page">
        <HeroSection />
        <FeaturesSection :items="features" />
        <FeaturedServices :services="featuredServices" />
        <HouseSection :content="house" />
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
import { bookingBand, featuredServices, features, house } from '~/data/home';
import { site as contact } from '~/data/site';

const site = useSiteConfig();

const title = 'Maison Ondine — Salon de coiffure à Paris 3e';
const description = 'Salon de coiffure de dix places rue de Saintonge (Paris 3e) : diagnostic inclus, couleurs végétales, balayages main levée. Réservation en ligne.';

useSeoMeta({
    title,
    description,
    ogTitle: title,
    ogDescription: description,
});

useHead({
    titleTemplate: null,
    script: [
        {
            type: 'application/ld+json',
            innerHTML: JSON.stringify({
                '@context': 'https://schema.org',
                '@type': 'HairSalon',
                '@id': `${site.url}/#salon`,
                name: contact.name,
                description,
                url: site.url,
                image: `${site.url}/images/og/ondine.jpg`,
                telephone: '+33184220917',
                email: contact.email,
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: contact.address.street,
                    postalCode: contact.address.postalCode,
                    addressLocality: contact.address.city,
                    addressCountry: 'FR',
                },
                openingHoursSpecification: [
                    {
                        '@type': 'OpeningHoursSpecification',
                        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                        opens: '09:00',
                        closes: '19:00',
                    },
                ],
                sameAs: [contact.instagram.url],
            }),
        },
    ],
});
</script>
