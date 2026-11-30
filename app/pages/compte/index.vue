<template>
    <div v-if="account" class="dash">
        <div class="dash-main">
            <AccountHead :title="accountTexts.hello(account.firstName)" />

            <p v-if="notice" class="dash-notice" role="status">{{ notice }}</p>

            <template v-if="next">
                <AppointmentCard
                    :appointment="next"
                    :free-hours="rules.freeCancellationHours"
                    :busy="cancelling"
                    @calendar="addToCalendar(next)"
                    @cancel="cancel(next)"
                />
                <ul v-if="others.length" class="dash-others" :aria-label="accountTexts.next.others">
                    <li v-for="item in others" :key="item.token" class="dash-other">
                        <span>{{ dayLabel(item.day) }} · {{ item.time }} — {{ item.serviceName }}, {{ accountTexts.history.with(item.stylistName) }}</span>
                        <NuxtLink :to="`/reservation/${item.token}`" class="dash-other-link">{{ accountTexts.next.move }}</NuxtLink>
                    </li>
                </ul>
            </template>
            <section v-else class="dash-empty">
                <h2 class="dash-empty-title">{{ accountTexts.empty.title }}</h2>
                <p class="dash-empty-text">{{ accountTexts.empty.text }}</p>
                <BaseButton :to="bookingLink" size="sm">{{ accountTexts.empty.cta }}</BaseButton>
            </section>

            <TouchUpCard v-if="account.touchUp" class="only-mobile" :suggestion="account.touchUp" />

            <HistoryList :items="account.history" :count="account.visitCount" />
        </div>

        <aside class="dash-aside">
            <ProfileCard :hair="account.hair" />
            <TouchUpCard v-if="account.touchUp" class="hide-mobile" :suggestion="account.touchUp" />
            <GiftCardPanel :balance="account.giftCardBalance" />
        </aside>
    </div>
</template>

<script setup lang="ts">
/* Mes rendez-vous (section 05 de Accueil-et-systeme, Mobile-2). */
import { accountTexts } from '~/data/account';
import { site } from '~/data/site';
import { BookingTooLateError } from '~/composables/useBooking';
import type { AccountAppointment } from '~/composables/useAccount';

definePageMeta({ layout: 'account', middleware: 'auth' });
useSeoMeta({ title: 'Mes rendez-vous', robots: 'noindex' });

const account = await useAccountPage();
const { loadAccount } = useAccount();
const { rules, loadCatalog } = useCatalog();
const { annuler } = useBooking();
const { rememberFirstName } = useAuth();
await loadCatalog();

const bookingLink = { path: '/reservation', query: account.value?.preferences.preferredStylistId ? { coiffeur: account.value.preferences.preferredStylistId } : {} };
const next = computed(() => account.value?.upcoming[0]);
const others = computed(() => account.value?.upcoming.slice(1) ?? []);
const notice = ref('');
const cancelling = ref(false);

onMounted(() => {
    if (account.value) rememberFirstName(account.value.firstName);
});

function addToCalendar(item: AccountAppointment) {
    const start = new Date(item.startsAt);
    downloadIcs({
        uid: item.token,
        title: `${item.serviceName} — ${site.name}`,
        description: `${item.serviceName} avec ${item.stylistName}. Gérer le rendez-vous : ${window.location.origin}/reservation/${item.token}`,
        location: `${site.name}, ${site.address.street}, ${site.address.postalCode} ${site.address.city}`,
        start,
        end: new Date(start.getTime() + item.duration * 60_000),
    });
}

async function cancel(item: AccountAppointment) {
    if (!window.confirm(accountTexts.cancelConfirm(`${dayLabel(item.day)} à ${item.time}`))) return;
    cancelling.value = true;
    notice.value = '';
    try {
        await annuler(item.token);
        notice.value = accountTexts.cancelled;
    } catch (error) {
        notice.value = error instanceof BookingTooLateError
            ? accountTexts.next.locked(rules.value.freeCancellationHours)
            : accountTexts.error;
    } finally {
        await loadAccount(true);
        cancelling.value = false;
    }
}
</script>

<style scoped>
.dash {
    display: grid;
    grid-template-columns: 1fr;
    gap: 22px;
}

.dash-main {
    display: flex;
    flex-direction: column;
    gap: 22px;
    min-width: 0;
}

.dash-aside {
    display: flex;
    flex-direction: column;
    gap: 20px;
}

.dash-notice {
    margin: 0;
    padding: 12px 14px;
    border-radius: var(--radius-button);
    background: var(--color-surface);
    font-size: var(--fs-body-s);
}

.dash-others {
    display: flex;
    flex-direction: column;
    margin: -8px 0 0;
    padding: 0;
    list-style: none;
}

.dash-other {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 12px 0;
    border-bottom: var(--line-soft);
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

.dash-other-link {
    flex: none;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-accent);
}

.dash-empty {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
    padding: 24px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-paper);
}

.dash-empty-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: var(--fw-regular);
}

.dash-empty-text {
    margin: 0 0 6px;
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

@media (min-width: 640px) {
    .dash-main {
        gap: 44px;
    }
}

@media (min-width: 1024px) {
    .dash {
        grid-template-columns: 1fr 340px;
        gap: 44px;
    }

    .dash-aside {
        padding-top: 0;
    }
}
</style>
