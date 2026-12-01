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
import { contactPage } from '~/data/contact';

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
                telephone: contact.phone.href.replace('tel:', ''),
                priceRange: '€€',
                currenciesAccepted: 'EUR',
                paymentAccepted: 'Carte bancaire, espèces, carte cadeau',
                email: contact.email,
                address: {
                    '@type': 'PostalAddress',
                    streetAddress: contact.address.street,
                    postalCode: contact.address.postalCode,
                    addressLocality: contact.address.city,
                    addressCountry: 'FR',
                },
                geo: {
                    '@type': 'GeoCoordinates',
                    longitude: contactPage.map.center[0],
                    latitude: contactPage.map.center[1],
                },
                hasMap: `${site.url}/contact`,
                openingHoursSpecification: [
                    {
                        '@type': 'OpeningHoursSpecification',
                        dayOfWeek: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
                        opens: '09:00',
                        closes: '19:00',
                    },
                ],
                potentialAction: {
                    '@type': 'ReserveAction',
                    target: `${site.url}/reservation`,
                },
            }),
        },
    ],
});
</script>
