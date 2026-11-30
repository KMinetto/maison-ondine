<template>
    <aside class="details" :aria-label="title">
        <p class="overline">{{ title }}</p>
        <ImagePlaceholder class="details-media" :src="category.image" sizes="440px" focus="center 25%" />
        <h2 class="details-title">{{ prestation.name }}</h2>
        <dl class="details-rows">
            <div class="details-row">
                <dt>{{ texts.prestation }}</dt>
                <dd>{{ prestation.name }}</dd>
            </div>
            <div class="details-row">
                <dt>{{ texts.duration }}</dt>
                <dd>{{ formatDuration(prestation.duration) }}</dd>
            </div>
            <div class="details-row">
                <dt>{{ texts.stylist }}</dt>
                <dd>{{ stylist?.name }}</dd>
            </div>
            <div class="details-row">
                <dt>{{ texts.date }}</dt>
                <dd>{{ dayLong(booking.day) }}</dd>
            </div>
            <div class="details-row">
                <dt>{{ texts.time }}</dt>
                <dd>{{ booking.time }} — {{ endTime }}</dd>
            </div>
            <div class="details-total">
                <dt>{{ texts.total }}</dt>
                <dd>{{ formatServicePrice(prestation) }}</dd>
            </div>
        </dl>
        <p class="details-note">{{ texts.payment }}</p>
        <address class="details-address">
            <strong>{{ site.name }}</strong> {{ site.address.street }}, {{ site.address.district }}<br>
            {{ site.address.metro.replace(' (ligne 8)', '') }} · entrée par la cour
        </address>
    </aside>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';
import { getMember } from '~/data/equipe';
import { getCategoryOf, getPrestation } from '~/data/prestations';
import { site } from '~/data/site';
import type { Booking } from '~/composables/useBooking';

const props = withDefaults(
    defineProps<{
        booking: Booking
        title?: string
    }>(),
    { title: bookingTexts.summary.title },
);

const texts = bookingTexts.summary;
const prestation = computed(() => getPrestation(props.booking.prestationId));
const category = computed(() => getCategoryOf(props.booking.prestationId));
const stylist = computed(() => getMember(props.booking.stylistId));
const endTime = computed(() => fromMinutes(toMinutes(props.booking.time) + prestation.value.duration));
</script>

<style scoped>
.details {
    display: flex;
    flex-direction: column;
    gap: 16px;
    align-self: start;
    padding: 24px 20px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-surface);
}

.details-media {
    height: 130px;
    border-radius: var(--radius-button);
}

.details-title {
    font-size: 26px;
    line-height: 1.12;
}

.details-rows {
    display: flex;
    flex-direction: column;
}

.details-row,
.details-total {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 12px 0;
    border-top: var(--line);
    font-size: var(--fs-body-s);
}

.details-row dt {
    color: var(--color-text-muted);
}

.details-row dd {
    text-align: right;
}

.details-total {
    align-items: baseline;
    margin-top: 4px;
    padding-top: 16px;
    border-top: var(--line-width) solid var(--color-text);
}

.details-total dt {
    font-size: var(--fs-small);
    letter-spacing: .14em;
    text-transform: uppercase;
}

.details-total dd {
    font-family: var(--font-display);
    font-size: 30px;
}

.details-note,
.details-address {
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.details-address {
    padding-top: 16px;
    border-top: var(--line);
    font-style: normal;
}

.details-address strong {
    font-weight: var(--fw-medium);
    color: var(--color-text);
}

@media (min-width: 640px) {
    .details {
        padding: 36px;
    }

    .details-title {
        font-size: 30px;
    }

    .details-row {
        font-size: var(--fs-input);
    }
}
</style>
