<template>
    <aside class="summary" :aria-label="title">
        <p class="overline">{{ title }}</p>
        <ImagePlaceholder
            class="summary-media"
            :src="category?.image"
            :label="category ? undefined : 'photo prestation'"
            sizes="400px"
            focus="center 25%"
        />
        <div class="summary-body">
            <div class="summary-name">
                <span class="summary-key">{{ texts.prestation }}</span>
                <span class="summary-title">{{ prestation?.name ?? texts.toChoose }}</span>
            </div>
            <dl class="summary-rows">
                <div class="summary-row summary-row--first">
                    <dt>{{ texts.duration }}</dt>
                    <dd>{{ prestation ? formatDuration(prestation.duration) : texts.toChoose }}</dd>
                </div>
                <div class="summary-row">
                    <dt>{{ texts.stylist }}</dt>
                    <dd>{{ stylistLabel }}</dd>
                </div>
                <div class="summary-row">
                    <dt>{{ texts.date }}</dt>
                    <dd>{{ day ? dayLong(day) : texts.toChoose }}</dd>
                </div>
                <div class="summary-row">
                    <dt>{{ texts.time }}</dt>
                    <dd>{{ timeLabel }}</dd>
                </div>
                <div class="summary-total">
                    <dt>{{ texts.total }}</dt>
                    <dd>{{ prestation ? formatServicePrice(prestation) : texts.toChoose }}</dd>
                </div>
            </dl>
            <p class="summary-note">{{ texts.payment }}</p>
        </div>
        <address class="summary-address">
            <strong>{{ site.name }}</strong><br>
            {{ site.address.street }}, {{ site.address.district }}<br>
            {{ site.address.metro.replace(' (ligne 8)', '') }}
        </address>
    </aside>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';
import { getCategoryOf, getPrestation } from '~/data/prestations';
import { site } from '~/data/site';

const props = withDefaults(
    defineProps<{
        prestationId: string | null
        stylistLabel: string
        day: string | null
        time: string | null
        /** Heure de fin affichée (« 14:30 — 17:30 ») */
        withEnd?: boolean
        title?: string
    }>(),
    { withEnd: false, title: bookingTexts.summary.title },
);

const texts = bookingTexts.summary;
const prestation = computed(() => (props.prestationId ? getPrestation(props.prestationId) : null));
const category = computed(() => (props.prestationId ? getCategoryOf(props.prestationId) : null));

const timeLabel = computed(() => {
    if (!props.time) return texts.toChoose;
    if (!props.withEnd || !prestation.value) return props.time;
    return `${props.time} — ${fromMinutes(toMinutes(props.time) + prestation.value.duration)}`;
});
</script>

<style scoped>
.summary {
    display: flex;
    flex-direction: column;
    gap: 26px;
    padding: 48px 36px;
    background-color: var(--color-surface);
}

.summary-media {
    height: 140px;
    border-radius: var(--radius-button);
}

.summary-body {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.summary-name {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.summary-key {
    font-size: var(--fs-label);
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.summary-title {
    font-family: var(--font-display);
    font-size: 27px;
    line-height: 1.15;
}

.summary-rows {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.summary-row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    font-size: var(--fs-body-s);
}

.summary-row--first {
    padding-top: 14px;
    border-top: var(--line);
}

.summary-row dt {
    color: var(--color-text-muted);
}

.summary-row dd {
    text-align: right;
}

.summary-total {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    margin-top: 6px;
    padding-top: 16px;
    border-top: var(--line-width) solid var(--color-text);
}

.summary-total dt {
    font-size: var(--fs-small);
    letter-spacing: .14em;
    text-transform: uppercase;
}

.summary-total dd {
    font-family: var(--font-display);
    font-size: 32px;
}

.summary-note {
    font-size: var(--fs-small);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.summary-address {
    margin-top: auto;
    padding-top: 20px;
    border-top: var(--line);
    font-size: var(--fs-ui);
    font-style: normal;
    line-height: 1.7;
    color: var(--color-text-soft);
}

.summary-address strong {
    font-weight: var(--fw-medium);
    color: var(--color-text);
}
</style>
