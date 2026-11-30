<template>
    <div class="panel">
        <div class="panel-head">
            <div class="panel-titles">
                <p class="overline panel-overline">{{ texts.overline }}</p>
                <h2 :id="titleId" class="panel-title">{{ appointment.customerName }}</h2>
            </div>
            <button type="button" class="panel-close" :aria-label="adminTexts.close" @click="emit('close')">✕</button>
        </div>

        <div class="panel-status">
            <StatusBadge :tone="status.tone" dot>{{ status.label }}</StatusBadge>
            <span class="panel-when">{{ dayLabel(appointment.day) }} · {{ appointment.time }}</span>
        </div>

        <dl class="panel-rows">
            <div class="panel-row"><dt>{{ texts.service }}</dt><dd>{{ appointment.serviceName }}</dd></div>
            <div class="panel-row"><dt>{{ texts.duration }}</dt><dd>{{ formatDuration(appointment.duration) }} ({{ appointment.time }} – {{ appointment.endTime }})</dd></div>
            <div class="panel-row"><dt>{{ texts.staff }}</dt><dd>{{ appointment.staffName }}</dd></div>
            <div class="panel-row"><dt>{{ texts.booked }}</dt><dd>{{ dateShort(toIsoDay(new Date(appointment.createdAt))) }} · {{ appointment.source === 'online' ? texts.online : texts.salon }}</dd></div>
            <div class="panel-row"><dt>{{ texts.amount }}</dt><dd>{{ formatServicePrice({ price: appointment.price, priceFrom: appointment.priceFrom }) }} · {{ texts.inSalon }}</dd></div>
        </dl>

        <div v-if="appointment.customerNote" class="panel-block panel-block--rule">
            <span class="panel-label">{{ texts.customerNote }}</span>
            <p class="panel-quote">« {{ appointment.customerNote }} »</p>
        </div>

        <div class="panel-block">
            <label :for="noteId" class="panel-label">{{ texts.internalNote }}</label>
            <textarea :id="noteId" v-model="note" rows="3" class="panel-note" :placeholder="texts.internalPlaceholder" @change="saveNote" />
            <p v-if="message" class="panel-message" role="status">{{ message }}</p>
        </div>

        <div class="panel-actions">
            <template v-if="active">
                <BaseButton v-if="!past" size="sm" block @click="emit('move', appointment)">{{ texts.move }}</BaseButton>
                <BaseButton v-else size="sm" block :disabled="busy" @click="setStatus('completed')">{{ texts.complete }}</BaseButton>
                <div class="panel-pair">
                    <BaseButton variant="outline" size="sm" :disabled="busy" @click="setStatus('no_show', texts.noShowConfirm(appointment.customerName))">{{ texts.noShow }}</BaseButton>
                    <BaseButton variant="outline" tone="danger" size="sm" :disabled="busy" @click="setStatus('cancelled', texts.cancelConfirm(appointment.customerName))">{{ texts.cancel }}</BaseButton>
                </div>
            </template>
            <BaseButton v-else-if="!past" variant="outline" size="sm" block :disabled="busy" @click="setStatus('confirmed')">{{ texts.restore }}</BaseButton>
            <NuxtLink v-if="can('owner')" :to="{ path: '/admin/clients', query: { client: appointment.customerId } }" class="panel-link">{{ texts.customer }}</NuxtLink>
        </div>
    </div>
</template>

<script setup lang="ts">
/* Détail d'un rendez-vous (maquette Admin-reservations, panneau de droite) : réservations et planning. */
import { adminTexts, appointmentPanelTexts as texts, statusLabels } from '~/data/admin';
import type { AdminAppointment } from '~/composables/useAdmin';
import type { BookingStatus } from '#shared/types/booking';
import { AdminActionError } from '~/composables/useAdminAppointments';

const props = defineProps<{ appointment: AdminAppointment, titleId?: string }>();
const emit = defineEmits<{ close: [], move: [AdminAppointment], changed: [AdminAppointment] }>();

const { update } = useAdminAppointments();
const { can } = useAdmin();
const noteId = useId();
const note = ref(props.appointment.internalNote);
const busy = ref(false);
const message = ref('');

watch(() => props.appointment, (value, previous) => {
    note.value = value.internalNote;
    if (value.id !== previous?.id) message.value = '';
});

const status = computed(() => statusLabels[props.appointment.status]);
const active = computed(() => props.appointment.status === 'pending' || props.appointment.status === 'confirmed');
const past = computed(() => Date.parse(props.appointment.startsAt) < Date.now());

async function saveNote() {
    try {
        emit('changed', await update(props.appointment.id, { internalNote: note.value }));
        message.value = texts.noteSaved;
    } catch (error) {
        message.value = error instanceof AdminActionError ? error.message : adminTexts.error;
    }
}

async function setStatus(value: BookingStatus, confirmation?: string) {
    if (confirmation && !window.confirm(confirmation)) return;
    busy.value = true;
    message.value = '';
    try {
        emit('changed', await update(props.appointment.id, { status: value }));
    } catch (error) {
        message.value = error instanceof AdminActionError ? error.message : adminTexts.error;
    } finally {
        busy.value = false;
    }
}
</script>

<style scoped>
.panel {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 20px;
}

.panel-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
}

.panel-titles {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.panel-overline {
    margin: 0;
}

.panel-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
    line-height: 1.08;
}

.panel-close {
    padding: 4px;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--color-text-muted);
    cursor: pointer;
}

.panel-close:hover {
    color: var(--color-text);
}

.panel-status {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
}

.panel-when {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.panel-rows {
    margin: 0;
}

.panel-row {
    display: flex;
    justify-content: space-between;
    gap: 16px;
    padding: 11px 0;
    border-top: var(--line);
    font-size: var(--fs-body-s);
}

.panel-row dt {
    color: var(--color-text-muted);
}

.panel-row dd {
    margin: 0;
    text-align: right;
}

.panel-block {
    display: flex;
    flex-direction: column;
    gap: 8px;
}

.panel-block--rule {
    padding-top: 16px;
    border-top: var(--line);
}

.panel-label {
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.panel-quote {
    margin: 0;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.panel-note {
    padding: 12px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: var(--color-bg);
    font-family: inherit;
    font-size: var(--fs-body-s);
    resize: vertical;
}

.panel-note:focus {
    outline: var(--focus-ring);
    outline-offset: 1px;
}

.panel-message {
    margin: 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

.panel-actions {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin-top: auto;
}

.panel-pair {
    display: flex;
    gap: 10px;
}

.panel-pair > * {
    flex: 1;
    padding-inline: 10px;
}

.panel-link {
    align-self: flex-start;
    padding-bottom: 3px;
    border-bottom: 1px solid var(--desactive);
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-link);
    color: var(--color-accent);
    transition: border-color var(--transition);
}

.panel-link:hover {
    border-color: var(--color-accent);
}
</style>
