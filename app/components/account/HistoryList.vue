<template>
    <section class="hist" :aria-labelledby="titleId">
        <div class="hist-head">
            <h2 :id="titleId" class="hist-title">{{ accountTexts.history.title }}</h2>
            <span class="hist-count">
                <span class="hide-mobile">{{ accountTexts.history.count(count, since) }}</span>
                <span class="only-mobile">{{ accountTexts.history.countShort(count) }}</span>
            </span>
        </div>
        <p v-if="!items.length" class="hist-empty">{{ accountTexts.history.empty }}</p>
        <ul v-else class="hist-list">
            <li v-for="item in items" :key="item.token" class="hist-row">
                <span class="hist-date hide-mobile">{{ dateLong(item.day) }}</span>
                <span class="hist-service">
                    {{ item.serviceName }}
                    <span class="hist-sub only-mobile">{{ dateShort(item.day) }} · {{ accountTexts.history.with(item.stylistName) }}</span>
                </span>
                <span class="hist-who hide-mobile">{{ accountTexts.history.with(item.stylistName) }}</span>
                <span class="hist-price hide-mobile">{{ formatPrice(item.price) }}</span>
                <NuxtLink :to="{ path: '/reservation', query: { prestation: item.serviceId, coiffeur: item.stylistId } }" class="hist-again">
                    <span class="hide-mobile">{{ accountTexts.history.again }}</span>
                    <span class="only-mobile">{{ accountTexts.history.againShort }}</span>
                    <span class="sr-only"> : {{ item.serviceName }}</span>
                </NuxtLink>
            </li>
        </ul>
    </section>
</template>

<script setup lang="ts">
/* Historique des rendez-vous honorés, avec « Réserver à nouveau » (section 05). */
import { accountTexts } from '~/data/account';
import type { AccountAppointment } from '~/composables/useAccount';

const props = defineProps<{
    items: AccountAppointment[]
    count: number
}>();

const titleId = useId();
/** Année de la première visite : « depuis 2023 » */
const since = computed(() => props.items.at(-1)?.day.slice(0, 4) ?? null);
</script>

<style scoped>
.hist {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.hist-head {
    display: flex;
    align-items: baseline;
    justify-content: space-between;
    gap: 12px;
    padding-bottom: 10px;
}

.hist-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: var(--fw-regular);
}

.hist-count {
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.hist-empty {
    margin: 0;
    padding: 20px 0;
    border-top: var(--line-soft);
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.hist-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.hist-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 10px;
    padding: 14px 0;
    border-top: var(--line-soft);
}

.hist-service {
    display: flex;
    flex-direction: column;
    gap: 2px;
    font-family: var(--font-display);
    font-size: 20px;
    line-height: 1.1;
}

.hist-sub {
    font-family: var(--font-text);
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.hist-again {
    flex: none;
    padding-bottom: 2px;
    border-bottom: 1px solid transparent;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-accent);
    transition: border-color var(--transition);
}

.hist-again:hover {
    border-bottom-color: var(--color-accent);
}

@media (min-width: 640px) {
    .hist-title {
        font-size: 32px;
    }

    .hist-head {
        padding-bottom: 12px;
    }

    .hist-count {
        font-size: var(--fs-small);
        letter-spacing: var(--tracking-button);
        text-transform: uppercase;
    }

    .hist-row {
        display: grid;
        grid-template-columns: 150px 1fr 130px 80px auto;
        gap: 22px;
        padding: 20px 16px 20px 0;
        transition: background-color var(--transition), padding var(--transition);
    }

    .hist-row:hover {
        padding-left: 16px;
        background: var(--color-surface);
    }

    .hist-date {
        font-size: var(--fs-body-s);
        letter-spacing: .02em;
        color: var(--color-text-muted);
    }

    .hist-service {
        font-size: 22px;
    }

    .hist-who {
        font-size: var(--fs-ui);
        color: var(--color-text-muted);
    }

    .hist-price {
        font-family: var(--font-display);
        font-size: 20px;
        text-align: right;
    }

    .hist-again {
        font-size: var(--fs-small);
    }
}

@media (prefers-reduced-motion: reduce) {
    .hist-row {
        transition: none;
    }
}
</style>
