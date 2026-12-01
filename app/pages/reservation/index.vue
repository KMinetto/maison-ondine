<template>
    <div class="tunnel">
        <BookingHeader :step="step" :reachable="reachable" exit-to="/" @back="back" @go="goTo" />

        <div class="tunnel-body">
            <main id="contenu" tabindex="-1" class="tunnel-main">
                <Transition name="step" mode="out-in" @after-enter="focusHeading">
                    <section :key="conflict ? 'conflit' : step" class="tunnel-step" :aria-labelledby="headingId">
                        <div class="tunnel-head">
                            <p class="overline tunnel-overline">Étape {{ step }} sur 3</p>
                            <h1 :id="headingId" ref="heading" class="tunnel-title" tabindex="-1">{{ title }}</h1>
                            <p v-if="step === 2 && !conflict && prestation" class="tunnel-sub">
                                <span class="hide-mobile">{{ availabilityLabel }}</span>
                                <span class="only-mobile">{{ prestation.name }} · {{ formatDuration(prestation.duration) }} · avec {{ stylistLabel }}</span>
                            </p>
                        </div>

                        <!-- Étape 1 : prestation et coiffeur -->
                        <template v-if="step === 1">
                            <ServicePicker v-model="draft.prestationId" />
                            <StylistPicker v-model="draft.stylistId" :prestation-id="draft.prestationId" />
                        </template>

                        <!-- Étape 2 : créneau, ou créneau déjà pris -->
                        <template v-else-if="step === 2">
                            <SlotConflict
                                v-if="conflict && prestation"
                                :prestation="prestation"
                                :day="conflict.day"
                                :time="conflict.time"
                                :suggestions="conflict.suggestions"
                                @choose="chooseSuggestion"
                                @calendar="showCalendar"
                            />
                            <template v-else>
                                <SlotPicker
                                    :day="draft.day"
                                    :time="draft.time"
                                    :days="days"
                                    :loading="loading"
                                    :can-prev="history.length > 0"
                                    @update:day="pickDay"
                                    @pick="pickSlot"
                                    @prev="previousDays"
                                    @next="nextDays"
                                />
                                <p class="tunnel-note">{{ bookingTexts.step2.note }}</p>
                            </template>
                        </template>

                        <!-- Étape 3 : coordonnées -->
                        <CustomerForm
                            v-else
                            ref="form"
                            v-model:customer="draft.customer"
                            v-model:accept-terms="draft.acceptTerms"
                            v-model:website="website"
                        />

                        <p v-if="stepError" class="tunnel-error" role="alert">{{ stepError }}</p>
                    </section>
                </Transition>

                <div v-if="!conflict" class="tunnel-nav">
                    <button type="button" class="tunnel-back" @click="back">← {{ bookingTexts.back }}</button>
                    <BaseButton class="tunnel-next" :disabled="submitting" @click="next">{{ nextLabel }}</BaseButton>
                </div>
            </main>

            <div class="tunnel-aside">
                <BookingSummary
                    class="tunnel-summary"
                    :prestation-id="draft.prestationId"
                    :stylist-label="stylistLabel"
                    :day="draft.day"
                    :time="draft.time"
                />
            </div>
        </div>

        <BookingBar
            v-if="!conflict"
            class="tunnel-bar"
            :text="barText"
            :price="prestation ? formatServicePrice(prestation) : '—'"
            :label="barLabel"
            :busy="submitting"
            @next="next"
        />
    </div>
</template>

<script setup lang="ts">
import { ANY_STYLIST, bookingTexts } from '~/data/booking';
import { site } from '~/data/site';
import { BookingConflictError, BookingLimitError, type DayAvailability, type Slot, type SlotSuggestion } from '~/composables/useBooking';

definePageMeta({ layout: 'booking' });

useSeoMeta({
    title: 'Réservation',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const router = useRouter();
const { draft, clearSlot, reset } = useBookingDraft();
const booking = useBooking();
const { loadCatalog, services, stylists, findPrestation, getStylist } = useCatalog();

const heading = ref<HTMLElement | null>(null);
const form = ref<{ validate: () => boolean } | null>(null);
const headingId = useId();

const stepError = ref('');
const submitting = ref(false);
/* Champ piège invisible (anti-robots) */
const website = ref('');

/* Créneau pris entre-temps (maquette 24b) */
const conflict = ref<{ day: string, time: string, suggestions: SlotSuggestion[] } | null>(null);

/* Catalogue lu dans la base avant tout le reste : la présélection et la garde d'étape en dépendent */
await loadCatalog();

/* Choix conservés d'une visite précédente mais plus proposés (prestation retirée, coiffeur absent du catalogue) */
if (draft.value.prestationId && !findPrestation(draft.value.prestationId)) {
    draft.value.prestationId = null;
    clearSlot();
}
if (draft.value.stylistId !== ANY_STYLIST && !getStylist(draft.value.stylistId)) {
    draft.value.stylistId = ANY_STYLIST;
    clearSlot();
}

/* Présélection depuis le site : ?prestation=…&coiffeur=… (page rendue côté navigateur) */
{
    const { prestation: wanted, coiffeur } = route.query;
    if (typeof wanted === 'string' && wanted !== draft.value.prestationId && services.value.some((item) => item.id === wanted)) {
        draft.value.prestationId = wanted;
        clearSlot();
    }
    if (typeof coiffeur === 'string' && coiffeur !== draft.value.stylistId && stylists.value.some((member) => member.id === coiffeur)) {
        draft.value.stylistId = coiffeur;
        clearSlot();
    }
}

/* Compte connecté : coordonnées préremplies, coiffeur préféré présélectionné sur un tunnel neuf */
if (useSupabaseUser().value) {
    const { loadAccount } = useAccount();
    const account = await loadAccount().catch(() => null);
    if (account) {
        const customer = draft.value.customer;
        if (!customer.name && !customer.email) {
            Object.assign(customer, {
                name: `${account.firstName} ${account.lastName}`.trim(),
                email: account.email,
                phone: account.phone,
                smsReminder: account.preferences.smsReminders,
            });
        }
        const preferred = account.preferences.preferredStylistId;
        if (preferred && draft.value.stylistId === ANY_STYLIST && !draft.value.day && typeof route.query.coiffeur !== 'string'
            && getStylist(preferred)) {
            draft.value.stylistId = preferred;
        }
    }
}

/* Coiffeur conservé mais non habilité pour la prestation présélectionnée : retour à « Peu importe » */
if (draft.value.stylistId !== ANY_STYLIST && draft.value.prestationId
    && !findPrestation(draft.value.prestationId)?.stylists.includes(draft.value.stylistId)) {
    draft.value.stylistId = ANY_STYLIST;
    clearSlot();
}

/* ── Étape courante (dans l'URL, pour le bouton retour du navigateur) ── */

const step = computed(() => Math.min(3, Math.max(1, Number(route.query.etape) || 1)));
const reachable = computed(() => {
    if (!draft.value.prestationId) return 1;
    return draft.value.day && draft.value.time ? 3 : 2;
});

function goTo(value: number, extra: Record<string, string | undefined> = {}) {
    stepError.value = '';
    const query: Record<string, string> = {};
    for (const [key, entry] of Object.entries({ ...route.query, ...extra, etape: value > 1 ? String(value) : undefined })) {
        if (typeof entry === 'string') query[key] = entry;
    }
    return router.push({ query });
}

watch([step, reachable], ([current, max]) => {
    if (current > max) router.replace({ query: { ...route.query, etape: max > 1 ? String(max) : undefined } });
}, { immediate: true });

/* ── Choix ── */

const prestation = computed(() => findPrestation(draft.value.prestationId) ?? null);

const stylistLabel = computed(() => {
    const id = draft.value.assignedStylistId ?? draft.value.stylistId;
    return id === ANY_STYLIST ? bookingTexts.step1.anyStylist : getStylist(id)?.name ?? '—';
});


let keepSlot = false;
watch(() => draft.value.prestationId, (id) => {
    if (id && draft.value.stylistId !== ANY_STYLIST && !findPrestation(id)?.stylists.includes(draft.value.stylistId)) {
        draft.value.stylistId = ANY_STYLIST;
    }
});
watch([() => draft.value.prestationId, () => draft.value.stylistId], () => {
    if (keepSlot) return;
    clearSlot();
    windowStart.value = null;
    history.value = [];
});

/* ── Disponibilités (étape 2) ── */

const days = ref<DayAvailability[]>([]);
const loading = ref(false);
const windowStart = ref<string | null>(null);
const history = ref<string[]>([]);

async function loadDays() {
    if (!draft.value.prestationId) return;
    loading.value = true;
    if (!windowStart.value) {
        windowStart.value = draft.value.day ?? await booking.getPremierJourLibre(draft.value.prestationId, draft.value.stylistId);
    }
    days.value = await booking.getDisponibilites(draft.value.prestationId, draft.value.stylistId, windowStart.value);
    loading.value = false;
    const current = days.value.find((item) => item.day === draft.value.day);
    if (!current || (!draft.value.time && !current.freeCount)) {
        draft.value.day = days.value.find((item) => item.freeCount)?.day ?? days.value[0]?.day ?? null;
        draft.value.time = null;
    }
}

watch(step, (value) => {
    if (value === 2 && !conflict.value) loadDays();
}, { immediate: true });

function nextDays() {
    const last = days.value.at(-1)?.day;
    if (!last || !windowStart.value) return;
    history.value.push(windowStart.value);
    windowStart.value = addDays(last, 1);
    draft.value.day = null;
    loadDays();
}

function previousDays() {
    const previous = history.value.pop();
    if (!previous) return;
    windowStart.value = previous;
    draft.value.day = null;
    loadDays();
}

const availabilityLabel = computed(() => {
    const first = days.value[0]?.day ?? draft.value.day;
    const who = draft.value.stylistId === ANY_STYLIST
        ? bookingTexts.step2.availabilityAll
        : bookingTexts.step2.availabilityOf(getStylist(draft.value.stylistId)?.name ?? '');
    return first ? `${monthLabel(first)} · ${who}` : who;
});

function pickDay(day: string | null) {
    draft.value.day = day;
    draft.value.time = null;
    draft.value.assignedStylistId = null;
}

function pickSlot(slot: Slot) {
    draft.value.time = slot.time;
    draft.value.assignedStylistId = draft.value.stylistId === ANY_STYLIST ? slot.stylistId ?? null : null;
    stepError.value = '';
}

/* ── Conflit : créneau pris entre-temps ── */

async function chooseSuggestion(suggestion: SlotSuggestion) {
    keepSlot = true;
    if (draft.value.stylistId !== ANY_STYLIST) draft.value.stylistId = suggestion.stylistId;
    draft.value.day = suggestion.day;
    draft.value.time = suggestion.time;
    draft.value.assignedStylistId = draft.value.stylistId === ANY_STYLIST ? suggestion.stylistId : null;
    await nextTick();
    keepSlot = false;
    conflict.value = null;
    windowStart.value = suggestion.day;
    history.value = [];
    goTo(3);
}

function showCalendar() {
    const day = conflict.value?.day ?? null;
    conflict.value = null;
    windowStart.value = day;
    history.value = [];
    draft.value.day = day;
    loadDays();
    nextTick(focusHeading);
}

/* ── Navigation ── */


const title = computed(() => {
    if (step.value === 1) return bookingTexts.step1.title;
    if (step.value === 2) return conflict.value ? bookingTexts.conflict.title : bookingTexts.step2.title;
    return bookingTexts.step3.title;
});

const nextLabel = computed(() => {
    if (step.value === 3) return submitting.value ? bookingTexts.confirming : bookingTexts.confirm;
    return bookingTexts.next;
});

const barLabel = computed(() => (step.value === 1 ? bookingTexts.nextFromStep1Mobile : nextLabel.value));

const barText = computed(() => {
    if (!prestation.value) return bookingTexts.step1.missing;
    if (step.value === 3) return bookingTexts.summary.paymentShort;
    if (step.value === 2 && draft.value.day && draft.value.time) return `${dayLabel(draft.value.day)} · ${draft.value.time}`;
    return `${prestation.value.name} · ${formatDuration(prestation.value.duration)} · avec ${stylistLabel.value}`;
});

async function next() {
    stepError.value = '';
    if (step.value === 1) {
        if (!draft.value.prestationId) {
            stepError.value = bookingTexts.step1.missing;
            return;
        }
        goTo(2);
    } else if (step.value === 2) {
        if (!draft.value.day || !draft.value.time) {
            stepError.value = bookingTexts.step2.missing;
            return;
        }
        goTo(3);
    } else if (form.value?.validate()) {
        await submit();
    }
}

async function submit() {
    const { prestationId, stylistId, day, time, customer } = draft.value;
    if (!prestationId || !day || !time) return;
    submitting.value = true;
    try {
        const result = await booking.reserver({
            prestationId,
            stylistId,
            day,
            time,
            customer: { ...customer },
            website: website.value,
            simulateConflict: route.query.simuler === 'conflit',
        });
        await navigateTo({ path: '/reservation/confirmation', query: { rdv: result.token } });
        reset();
    } catch (error) {
        if (error instanceof BookingConflictError) {
            conflict.value = { day, time, suggestions: error.suggestions };
            /* Naviguer d'abord : sinon la garde d'étape réécrirait l'URL avec l'ancienne requête */
            await goTo(2, { simuler: undefined });
            draft.value.time = null;
        } else if (error instanceof BookingLimitError) {
            stepError.value = `${bookingTexts.step3.limit} ${site.phone.label}.`;
        } else {
            stepError.value = `Une erreur est survenue. Réessayez, ou appelez-nous au ${site.phone.label}.`;
        }
    } finally {
        submitting.value = false;
    }
}

function back() {
    if (conflict.value) {
        conflict.value = null;
        return;
    }
    if (step.value > 1) {
        goTo(step.value - 1);
        return;
    }
    if (window.history.state?.back) router.back();
    else navigateTo('/');
}

function focusHeading() {
    heading.value?.focus({ preventScroll: true });
    window.scrollTo({ top: 0 });
}
</script>

<style scoped>
.tunnel {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.tunnel-body {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.tunnel-main {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 22px;
    padding: 26px 20px 24px;
}

.tunnel-step {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

.tunnel-head {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.tunnel-overline {
    display: none;
}

.tunnel-title {
    font-size: 34px;
    line-height: 1.05;
}

.tunnel-title:focus {
    outline: none;
}

.tunnel-sub {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.tunnel-note {
    padding-top: 20px;
    border-top: var(--line-soft);
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.tunnel-error {
    font-size: var(--fs-ui);
    color: var(--color-danger);
}

.tunnel-nav,
.tunnel-aside {
    display: none;
}

/* Transition entre les étapes */
.step-enter-active,
.step-leave-active {
    transition: opacity var(--transition), transform var(--transition);
}

.step-enter-from {
    opacity: 0;
    transform: translateY(12px);
}

.step-leave-to {
    opacity: 0;
}

@media (min-width: 640px) {
    .tunnel-main {
        gap: 34px;
        padding: 48px var(--gutter);
    }

    .tunnel-step {
        gap: 30px;
    }

    .tunnel-overline {
        display: block;
    }

    .tunnel-title {
        font-size: 46px;
    }

    .tunnel-sub {
        font-size: var(--fs-input);
        color: var(--color-text-soft);
    }
}

@media (min-width: 1024px) {
    .tunnel-body {
        display: grid;
        grid-template-columns: 1fr 380px;
    }

    .tunnel-main {
        padding: 56px var(--gutter);
        border-right: var(--line-soft);
    }

    .tunnel-nav {
        display: flex;
        justify-content: space-between;
        align-items: center;
        margin-top: auto;
        padding-top: 30px;
        border-top: var(--line-soft);
    }

    .tunnel-back {
        padding: 0 0 2px;
        border: 0;
        border-bottom: var(--line-width) solid transparent;
        background: transparent;
        font-size: var(--fs-ui);
        letter-spacing: var(--tracking-link);
        color: var(--color-text-muted);
        cursor: pointer;
        transition: border-color var(--transition), color var(--transition);
    }

    .tunnel-back:hover {
        border-color: currentColor;
        color: var(--color-text);
    }

    .tunnel-nav .tunnel-next {
        padding: 17px 36px;
    }

    .tunnel-aside {
        display: block;
        background-color: var(--color-surface);
    }

    .tunnel-aside .tunnel-summary {
        position: sticky;
        top: 72px;
        min-height: calc(100dvh - 72px);
    }

    .tunnel-bar {
        display: none;
    }
}

@media (prefers-reduced-motion: reduce) {
    .step-enter-active,
    .step-leave-active {
        transition: none;
    }
}
</style>
