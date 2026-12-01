<template>
    <div class="confirm-page">
        <BookingHeader done exit-to="/" exit-label="Fermer" />

        <main id="contenu" tabindex="-1" class="confirm">
            <p v-if="loading" class="confirm-loading" role="status">Chargement…</p>

            <div v-else-if="!booking" class="confirm-missing">
                <h1 ref="heading" class="confirm-title" tabindex="-1">{{ confirmationTexts.notFound.title }}</h1>
                <p class="confirm-text">{{ confirmationTexts.notFound.text }}</p>
                <BaseButton to="/reservation">{{ confirmationTexts.notFound.cta }}</BaseButton>
            </div>

            <template v-else>
                <div class="confirm-main">
                    <svg class="confirm-icon" aria-hidden="true" width="56" height="56" viewBox="0 0 64 64" fill="none">
                        <circle cx="32" cy="32" r="30" />
                        <path d="M19 33l9 9 17-19" stroke-linecap="round" stroke-linejoin="round" />
                    </svg>
                    <div class="confirm-titles">
                        <p class="overline">{{ confirmationTexts.overline }}</p>
                        <h1 ref="heading" class="confirm-title" tabindex="-1">
                            {{ confirmationTexts.greeting(weekdayLong(booking.day)) }} <em>{{ firstName }}.</em>
                        </h1>
                    </div>
                    <p class="confirm-text">
                        {{ message.before }}<strong>{{ message.email }}</strong>{{ message.after }}
                    </p>
                </div>

                <AppointmentDetails class="confirm-aside" :booking="booking" />

                <div class="confirm-actions">
                    <BaseButton @click="addToCalendar">{{ confirmationTexts.addToCalendar }}</BaseButton>
                    <BaseButton :to="manageLink" variant="outline">{{ confirmationTexts.move }}</BaseButton>
                    <NuxtLink :to="{ ...manageLink, query: { action: 'annuler' } }" class="confirm-cancel">
                        {{ confirmationTexts.cancel }}
                    </NuxtLink>
                </div>

                <section class="confirm-account" aria-labelledby="confirm-account-title">
                    <div class="confirm-account-text">
                        <h2 id="confirm-account-title" class="confirm-account-title">{{ confirmationTexts.account.title }}</h2>
                        <p>{{ confirmationTexts.account.text }}</p>
                    </div>
                    <BaseButton :to="accountLink.to" size="sm">{{ confirmationTexts.account.cta }}</BaseButton>
                </section>
            </template>
        </main>
    </div>
</template>

<script setup lang="ts">
import { confirmationTexts } from '~/data/booking';
import { accountLink, site } from '~/data/site';
import type { Booking } from '~/composables/useBooking';

definePageMeta({ layout: 'booking' });

useSeoMeta({
    title: 'Rendez-vous confirmé',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const { getRendezVous } = useBooking();
const { loadCatalog, getPrestation, getStylist } = useCatalog();

const booking = ref<Booking | null>(null);
const loading = ref(true);
const heading = ref<HTMLElement | null>(null);

onMounted(async () => {
    const token = String(route.query.rdv ?? '');
    try {
        const [found] = await Promise.all([token ? getRendezVous(token) : null, loadCatalog()]);
        booking.value = found;
        if (booking.value?.status === 'cancelled') return navigateTo(`/reservation/${token}`, { replace: true });
    } catch {
        booking.value = null;
    } finally {
        loading.value = false;
        await nextTick();
        heading.value?.focus({ preventScroll: true });
    }
});

const firstName = computed(() => booking.value?.customer.name.trim().split(/\s+/)[0] ?? '');
const message = computed(() => confirmationTexts.text(booking.value?.customer.email ?? '', booking.value?.customer.smsReminder ?? false));
const manageLink = computed(() => ({ path: `/reservation/${booking.value?.token}` }));

function addToCalendar() {
    if (!booking.value) return;
    const prestation = getPrestation(booking.value.prestationId);
    const start = atTime(booking.value.day, booking.value.time);
    const stylist = getStylist(booking.value.stylistId)?.name ?? '';
    downloadIcs({
        uid: booking.value.token,
        title: `${prestation.name} — ${site.name}`,
        description: `${prestation.name} avec ${stylist}. Gérer le rendez-vous : ${window.location.origin}/reservation/${booking.value.token}`,
        location: `${site.name}, ${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
        start,
        end: new Date(start.getTime() + prestation.duration * 60_000),
    });
}
</script>

<style scoped>
.confirm-page {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.confirm {
    display: grid;
    grid-template-columns: 1fr;
    grid-template-areas: 'main' 'aside' 'actions' 'account';
    gap: 24px;
    padding: 32px 20px 48px;
}

.confirm-main {
    grid-area: main;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
}

.confirm-aside {
    grid-area: aside;
}

.confirm-actions {
    grid-area: actions;
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px 14px;
}

.confirm-account {
    grid-area: account;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 24px;
    border: var(--line-width) solid var(--color-accent);
    border-radius: var(--radius-card);
    background-color: var(--color-selected);
}

.confirm-icon {
    stroke: var(--color-accent);
    stroke-width: 1.5;
}

.confirm-titles {
    display: flex;
    flex-direction: column;
    gap: 14px;
}

.confirm-title {
    font-size: 44px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.confirm-title:focus {
    outline: none;
}

.confirm-title em {
    color: var(--color-accent);
}

.confirm-text {
    max-width: 540px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.confirm-text strong {
    font-weight: var(--fw-medium);
    overflow-wrap: anywhere;
}

.confirm-cancel {
    padding-bottom: 3px;
    border-bottom: var(--line-width) solid var(--desactive);
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-link);
    color: var(--color-text-muted);
    transition: border-color var(--transition), color var(--transition);
}

.confirm-cancel:hover {
    border-color: var(--color-danger);
    color: var(--color-danger);
}

.confirm-account-text {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.confirm-account-title {
    font-size: 24px;
    line-height: 1.12;
    color: var(--color-text);
}

.confirm-missing {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
}

.confirm-loading {
    color: var(--color-text-muted);
}

@media (min-width: 640px) {
    .confirm {
        padding: 56px var(--gutter) 72px;
    }

    .confirm-account {
        flex-direction: row;
        align-items: center;
        gap: 28px;
        max-width: 620px;
        padding: 28px 32px;
    }

    .confirm-account-title {
        font-size: 26px;
    }

    .confirm-title {
        font-size: 60px;
    }

    .confirm-text {
        font-size: 17px;
    }
}

@media (min-width: 1024px) {
    .confirm {
        grid-template-columns: 1fr 440px;
        grid-template-areas:
            'main aside'
            'actions aside'
            'account aside'
            '. aside';
        grid-template-rows: auto auto auto 1fr;
        column-gap: 72px;
        row-gap: 28px;
        padding: 88px var(--gutter) 100px;
    }

    .confirm-main {
        gap: 28px;
    }

    .confirm-title {
        font-size: 76px;
    }

    .confirm-account {
        margin-top: 20px;
    }
}
</style>
