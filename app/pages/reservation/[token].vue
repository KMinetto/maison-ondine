<template>
    <div class="manage-page">
        <BookingHeader exit-to="/" :exit-label="booking?.status === 'cancelled' ? 'Retour au site' : 'Quitter'" />

        <main id="contenu" tabindex="-1" class="manage">
            <p v-if="loading" class="manage-muted" role="status">Chargement…</p>

            <!-- Lien inconnu -->
            <div v-else-if="!booking" class="manage-center">
                <h1 ref="heading" class="manage-title" tabindex="-1">{{ confirmationTexts.notFound.title }}</h1>
                <p class="manage-text">{{ confirmationTexts.notFound.text }}</p>
                <BaseButton to="/reservation">{{ confirmationTexts.notFound.cta }}</BaseButton>
            </div>

            <!-- Annulé (maquette 13c) -->
            <div v-else-if="booking.status === 'cancelled'" class="manage-center">
                <p class="overline">{{ manageTexts.overline }}</p>
                <h1 ref="heading" class="manage-title" tabindex="-1">{{ manageTexts.cancelled.title }}</h1>
                <p class="manage-text">{{ manageTexts.cancelled.text(slotLabel) }}</p>
                <div class="manage-actions">
                    <BaseButton :to="{ path: '/reservation', query: { prestation: booking.prestationId, coiffeur: booking.stylistId } }">
                        {{ manageTexts.cancelled.rebook }}
                    </BaseButton>
                    <BaseButton to="/" variant="outline">{{ manageTexts.cancelled.home }}</BaseButton>
                </div>
            </div>

            <!-- Gérer (maquette 13b) -->
            <template v-else>
                <div class="manage-main">
                    <div class="manage-head">
                        <p class="overline">{{ manageTexts.overline }}</p>
                        <h1 ref="heading" class="manage-title" tabindex="-1">{{ manageTexts.title }}</h1>
                        <p v-if="!late" class="manage-text">
                            {{ freeText.before }}<strong>{{ freeText.strong }}</strong>{{ freeText.after }}
                        </p>
                        <p v-else class="manage-text">
                            {{ manageTexts.late }}<a :href="site.phone.href">{{ site.phone.label }}</a>.
                        </p>
                    </div>

                    <p v-if="moved" class="manage-success" role="status">{{ moved }}</p>

                    <template v-if="!late">
                        <section class="move" aria-labelledby="move-title">
                            <div class="move-head">
                                <h2 id="move-title" class="move-title">{{ manageTexts.move.title }}</h2>
                                <span class="move-who">{{ manageTexts.move.withStylist(stylistName, formatDuration(prestation!.duration)) }}</span>
                            </div>
                            <SlotPicker
                                v-model:day="newDay"
                                v-model:time="newTime"
                                variant="compact"
                                :days="days"
                                :loading="loadingDays"
                                :can-prev="history.length > 0"
                                @prev="previousDays"
                                @next="nextDays"
                                @update:day="newTime = null"
                            />
                            <p v-if="moveError" class="manage-error" role="alert">{{ moveError }}</p>
                            <div class="move-footer">
                                <span class="move-new">
                                    <template v-if="newDay && newTime">
                                        {{ manageTexts.move.newSlot }} <strong>{{ dayLabel(newDay).toLowerCase() }} · {{ newTime }}</strong>
                                    </template>
                                    <template v-else>{{ manageTexts.move.none }}</template>
                                </span>
                                <BaseButton size="sm" :disabled="!newDay || !newTime || busy" @click="move">
                                    {{ manageTexts.move.confirm }}
                                </BaseButton>
                            </div>
                        </section>

                        <section class="cancel" aria-labelledby="cancel-title">
                            <div class="cancel-text">
                                <h2 id="cancel-title" class="cancel-title">{{ manageTexts.cancel.title }}</h2>
                                <p>{{ manageTexts.cancel.text }}</p>
                            </div>
                            <BaseButton ref="cancelButton" variant="outline" tone="danger" size="sm" @click="openCancel">
                                {{ manageTexts.cancel.cta }}
                            </BaseButton>
                        </section>
                    </template>
                </div>

                <AppointmentDetails class="manage-aside" :booking="booking" :title="manageTexts.current" />
            </template>
        </main>

        <dialog ref="dialog" class="confirm-dialog" aria-labelledby="cancel-dialog-title">
            <div class="confirm-dialog-inner">
                <h2 id="cancel-dialog-title" class="confirm-dialog-title">{{ manageTexts.cancel.dialogTitle }}</h2>
                <p class="manage-text">{{ manageTexts.cancel.dialogText(slotLabel) }}</p>
                <div class="manage-actions">
                    <BaseButton variant="outline" size="sm" @click="dialog?.close()">{{ manageTexts.cancel.keep }}</BaseButton>
                    <BaseButton tone="danger" variant="outline" size="sm" :disabled="busy" @click="cancel">
                        {{ manageTexts.cancel.confirm }}
                    </BaseButton>
                </div>
            </div>
        </dialog>
    </div>
</template>

<script setup lang="ts">
import { confirmationTexts, manageTexts } from '~/data/booking';
import { site } from '~/data/site';
import type { Booking, DayAvailability } from '~/composables/useBooking';
import { BookingConflictError } from '~/composables/useBooking';

definePageMeta({ layout: 'booking' });

useSeoMeta({
    title: 'Gérer mon rendez-vous',
    robots: 'noindex, nofollow',
});

const route = useRoute();
const { getRendezVous, getDisponibilites, deplacer, annuler } = useBooking();
const { loadCatalog, getPrestation, getStylist, rules } = useCatalog();
const token = String(route.params.token);

const booking = ref<Booking | null>(null);
const loading = ref(true);
const busy = ref(false);
const heading = ref<HTMLElement | null>(null);
const dialog = ref<HTMLDialogElement | null>(null);
const cancelButton = ref<{ $el: HTMLElement } | null>(null);

const prestation = computed(() => (booking.value ? getPrestation(booking.value.prestationId) : null));
const stylistName = computed(() => (booking.value ? getStylist(booking.value.stylistId)?.name ?? '' : ''));
const active = computed(() => booking.value?.status === 'confirmed' || booking.value?.status === 'pending');
const slotLabel = computed(() => (booking.value ? `${dayMedium(booking.value.day)} à ${booking.value.time}` : ''));

/* Délai de gratuité : jusqu'à 24 h avant */
const deadline = computed(() => (booking.value
    ? new Date(atTime(booking.value.day, booking.value.time).getTime() - rules.value.freeCancellationHours * 3_600_000)
    : null));
const late = computed(() => !!deadline.value && Date.now() > deadline.value.getTime());
const freeText = computed(() => {
    if (!booking.value || !deadline.value) return { before: '', strong: '', after: '' };
    const deadlineDay = toIsoDay(deadline.value);
    const deadlineTime = `${deadline.value.getHours()}:${String(deadline.value.getMinutes()).padStart(2, '0')}`;
    return manageTexts.free(relativeDays(booking.value.day), `${dayMedium(deadlineDay)} à ${deadlineTime}`);
});

/* ── Déplacement ── */

const days = ref<DayAvailability[]>([]);
const loadingDays = ref(false);
const windowStart = ref(toIsoDay(new Date()));
const history = ref<string[]>([]);
const newDay = ref<string | null>(null);
const newTime = ref<string | null>(null);
const moved = ref('');
const moveError = ref('');

async function loadDays() {
    if (!booking.value) return;
    loadingDays.value = true;
    const { day: currentDay, time: currentTime } = booking.value;
    days.value = (await getDisponibilites(booking.value.prestationId, booking.value.stylistId, windowStart.value, 5, booking.value.token))
        .map((item) => {
            if (item.day !== currentDay) return item;
            /* Le créneau actuel n'est pas une destination possible */
            const slots = item.slots.map((slot) => (slot.time === currentTime ? { ...slot, free: false } : slot));
            return { ...item, slots, freeCount: slots.filter((slot) => slot.free).length };
        });
    loadingDays.value = false;
    if (!days.value.some((item) => item.day === newDay.value)) {
        newDay.value = days.value.find((item) => item.freeCount)?.day ?? null;
        newTime.value = null;
    }
}

function nextDays() {
    const last = days.value.at(-1)?.day;
    if (!last) return;
    history.value.push(windowStart.value);
    windowStart.value = addDays(last, 1);
    loadDays();
}

function previousDays() {
    const previous = history.value.pop();
    if (!previous) return;
    windowStart.value = previous;
    loadDays();
}

async function move() {
    if (!booking.value || !newDay.value || !newTime.value) return;
    busy.value = true;
    moveError.value = '';
    try {
        booking.value = await deplacer(booking.value.token, newDay.value, newTime.value);
        moved.value = manageTexts.move.done(`${dayLabel(booking.value.day).toLowerCase()} · ${booking.value.time}`);
        newTime.value = null;
        await loadDays();
    } catch (error) {
        moveError.value = error instanceof BookingConflictError
            ? "Ce créneau vient d'être pris. Choisissez-en un autre."
            : `Le déplacement n'a pas abouti. Appelez-nous au ${site.phone.label}.`;
        await loadDays();
    } finally {
        busy.value = false;
    }
}

/* ── Annulation ── */

function openCancel() {
    dialog.value?.showModal();
}

async function cancel() {
    if (!booking.value) return;
    busy.value = true;
    try {
        booking.value = await annuler(booking.value.token);
        dialog.value?.close();
        await nextTick();
        heading.value?.focus({ preventScroll: true });
        window.scrollTo({ top: 0 });
    } catch {
        dialog.value?.close();
        moveError.value = `L'annulation n'a pas abouti. Appelez-nous au ${site.phone.label}.`;
    } finally {
        busy.value = false;
    }
}

onMounted(async () => {
    try {
        const [found] = await Promise.all([getRendezVous(token), loadCatalog()]);
        booking.value = found;
        if (active.value && !late.value) await loadDays();
    } catch {
        booking.value = null;
    } finally {
        loading.value = false;
        await nextTick();
        if (route.query.action === 'annuler' && active.value && !late.value) {
            cancelButton.value?.$el?.scrollIntoView({ block: 'center' });
            cancelButton.value?.$el?.focus();
        } else {
            heading.value?.focus({ preventScroll: true });
        }
    }
});
</script>

<style scoped>
.manage-page {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.manage {
    display: grid;
    grid-template-columns: 1fr;
    gap: 28px;
    padding: 32px 20px 48px;
}

.manage-main {
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-width: 0;
}

.manage-head {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.manage-title {
    font-size: 40px;
    line-height: 1.02;
    letter-spacing: -.015em;
}

.manage-title:focus {
    outline: none;
}

.manage-text {
    max-width: 560px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.manage-text strong {
    font-weight: var(--fw-medium);
}

.manage-text a {
    color: var(--color-accent);
    border-bottom: var(--line-width) solid currentColor;
}

.manage-muted {
    color: var(--color-text-muted);
}

.manage-success {
    padding: 14px 18px;
    border: var(--line-width) solid var(--color-accent);
    border-radius: var(--radius-button);
    background-color: var(--color-selected);
    font-size: var(--fs-body-s);
    color: var(--ondine-fonce);
}

.manage-error {
    font-size: var(--fs-ui);
    color: var(--color-danger);
}

.manage-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.manage-center {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
    max-width: 640px;
}

/* Bloc déplacement */
.move {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 22px 18px;
    border: var(--line-width) solid var(--color-accent);
    border-radius: var(--radius-card);
    background-color: var(--color-selected);
}

.move-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: baseline;
    gap: 6px 16px;
}

.move-title {
    font-size: 24px;
    line-height: 1.12;
}

.move-who {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.move-footer {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 14px;
    padding-top: 18px;
    border-top: var(--line-width) solid rgb(29 91 99 / .25);
}

.move-new {
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

.move-new strong {
    font-weight: var(--fw-medium);
}

/* Bloc annulation */
.cancel {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
    padding: 22px 18px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
}

.cancel-text {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.cancel-title {
    font-size: 24px;
    line-height: 1.12;
    color: var(--color-text);
}

/* Fenêtre de confirmation */
.confirm-dialog {
    width: min(460px, calc(100% - 24px));
    margin: auto;
    padding: 0;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    color: var(--color-text);
    box-shadow: 0 30px 70px rgb(36 31 27 / .18);
}

.confirm-dialog::backdrop {
    background-color: rgb(36 31 27 / .4);
}

.confirm-dialog-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 28px;
}

.confirm-dialog-title {
    font-size: 28px;
    line-height: 1.12;
}

@media (min-width: 640px) {
    .manage {
        padding: 56px var(--gutter) 72px;
    }

    .manage-title {
        font-size: 52px;
    }

    .manage-text {
        font-size: var(--fs-body);
    }

    .move {
        padding: 32px;
    }

    .move-title {
        font-size: 28px;
    }

    .move-footer {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }

    .cancel {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
        gap: 30px;
        padding: 28px 32px;
    }

    .cancel-title {
        font-size: 26px;
    }
}

@media (min-width: 1024px) {
    .manage {
        grid-template-columns: 1fr 440px;
        align-items: start;
        gap: 72px;
        padding: 80px var(--gutter) 100px;
    }

    .manage-main {
        gap: 32px;
    }

    .manage-title {
        font-size: 58px;
    }
}
</style>
