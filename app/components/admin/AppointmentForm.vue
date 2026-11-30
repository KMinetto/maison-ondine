<template>
    <form class="form" novalidate @submit.prevent="submit">
        <div class="form-head">
            <h2 :id="titleId" class="form-title">{{ appointment ? texts.moveTitle : texts.createTitle }}</h2>
            <button type="button" class="form-close" :aria-label="adminTexts.close" @click="emit('cancel')">✕</button>
        </div>

        <p v-if="appointment" class="form-context">{{ appointment.customerName }} · {{ appointment.serviceName }}</p>

        <!-- Client : recherche ou nouveau client (création seulement) -->
        <p v-if="!appointment && customer" class="form-context">{{ texts.customer }} : {{ customer.firstName }} {{ customer.lastName }}</p>
        <fieldset v-else-if="!appointment" class="form-group">
            <legend class="form-legend">{{ texts.customer }}</legend>
            <div class="form-switch" role="group">
                <button type="button" :aria-pressed="!newCustomer" @click="newCustomer = false">{{ texts.existingCustomer }}</button>
                <button type="button" :aria-pressed="newCustomer" @click="newCustomer = true">{{ texts.newCustomer }}</button>
            </div>
            <template v-if="!newCustomer">
                <FormField v-model="search" :label="texts.search" type="text" autocomplete="off" />
                <ul v-if="results.length" class="form-results">
                    <li v-for="row in results" :key="row.id">
                        <label class="form-result" :class="{ 'is-selected': customerId === row.id }">
                            <input v-model="customerId" type="radio" name="client" :value="row.id" class="sr-only">
                            <span class="form-result-name">{{ row.name }}</span>
                            <span class="form-result-meta">{{ row.email }}<template v-if="row.phone"> · {{ row.phone }}</template></span>
                        </label>
                    </li>
                </ul>
                <p v-else-if="search.trim().length > 1 && !searching" class="form-hint">{{ texts.noMatch }}</p>
            </template>
            <div v-else class="form-grid">
                <FormField v-model="customer.firstName" :label="texts.firstName" autocomplete="off" required />
                <FormField v-model="customer.lastName" :label="texts.lastName" autocomplete="off" />
                <FormField v-model="customer.email" class="form-span" :label="texts.email" type="email" autocomplete="off" required />
                <FormField v-model="customer.phone" class="form-span" :label="texts.phone" type="tel" autocomplete="off" optional />
            </div>
        </fieldset>

        <SelectField v-if="!appointment" v-model="serviceId" :label="texts.service" :options="serviceOptions" placeholder="—" required />
        <SelectField v-model="staffId" :label="texts.staff" :options="staffOptions" placeholder="—" required />
        <div class="form-grid">
            <FormField v-model="day" :label="texts.day" type="date" required />
            <SelectField v-model="time" :label="texts.time" :options="timeOptions" placeholder="—" required />
        </div>
        <FormField v-if="!appointment" v-model="note" :label="texts.note" multiline :rows="3" optional />

        <p class="form-hint">{{ texts.hint }}</p>
        <p v-if="error" class="form-error" role="alert">{{ error }}</p>

        <div class="form-actions">
            <BaseButton type="submit" size="sm" :disabled="busy">{{ appointment ? texts.submitMove : texts.submitCreate }}</BaseButton>
            <BaseButton variant="outline" size="sm" @click="emit('cancel')">{{ texts.cancel }}</BaseButton>
        </div>
    </form>
</template>

<script setup lang="ts">
/* Nouveau rendez-vous saisi par le salon, ou déplacement (jour, heure, coiffeur). */
import { adminTexts, appointmentFormTexts as texts } from '~/data/admin';
import type { AdminAppointment, AdminCustomerRow, CustomerList } from '~/composables/useAdmin';
import { AdminActionError } from '~/composables/useAdminAppointments';

const props = defineProps<{
    /** Rendez-vous à déplacer ; absent : création */
    appointment?: AdminAppointment | null
    /** Valeurs proposées à la création (clic sur le planning) */
    initial?: { day?: string, time?: string, staffId?: string }
    /** Client déjà choisi (depuis sa fiche) */
    customer?: { id: string, firstName: string, lastName: string } | null
    titleId?: string
}>();

const emit = defineEmits<{ saved: [AdminAppointment], cancel: [] }>();

const { session, serviceById } = useAdmin();
const { create, move } = useAdminAppointments();

const newCustomer = ref(false);
const search = ref('');
const searching = ref(false);
const results = ref<AdminCustomerRow[]>([]);
const customerId = ref(props.customer?.id ?? '');
const customer = reactive({ firstName: '', lastName: '', email: '', phone: '' });
const serviceId = ref(props.appointment?.serviceId ?? '');
const staffId = ref(props.appointment?.staffId ?? props.initial?.staffId ?? '');
const day = ref(props.appointment?.day ?? props.initial?.day ?? session.value?.today ?? '');
const time = ref(props.appointment?.time ?? props.initial?.time ?? '');
const note = ref('');
const busy = ref(false);
const error = ref('');

const serviceOptions = computed(() => (session.value?.services ?? [])
    .filter((service) => !service.archived)
    .map((service) => ({ value: service.id, label: `${service.name} · ${formatDuration(service.duration)}` })));

const staffOptions = computed(() => {
    const allowed = serviceById(serviceId.value)?.staffIds;
    return (session.value?.staff ?? [])
        .filter((member) => member.bookable && (!allowed || allowed.includes(member.id)))
        .map((member) => ({ value: member.id, label: member.name }));
});

/* Coiffeur non habilité pour la prestation choisie : on le retire */
watch(staffOptions, (options) => {
    if (staffId.value && !options.some((option) => option.value === staffId.value)) staffId.value = '';
});

const timeOptions = computed(() => {
    const step = session.value?.slotStep ?? 15;
    const options = [];
    for (let minutes = 8 * 60; minutes <= 20 * 60; minutes += Math.min(step, 15)) {
        const value = fromMinutes(minutes);
        options.push({ value, label: value });
    }
    return options;
});

/* Recherche de clients, après une courte pause de frappe */
let timer: ReturnType<typeof setTimeout> | undefined;
watch(search, (value) => {
    clearTimeout(timer);
    if (value.trim().length < 2) {
        results.value = [];
        return;
    }
    timer = setTimeout(async () => {
        searching.value = true;
        try {
            const list = await $fetch<CustomerList>('/api/admin/customers', { query: { q: value.trim(), pageSize: 6 } });
            results.value = list.rows;
        } catch {
            results.value = [];
        } finally {
            searching.value = false;
        }
    }, 250);
});

async function submit() {
    error.value = '';
    if (!staffId.value || !day.value || !time.value || (!props.appointment && !serviceId.value)) {
        error.value = texts.errors.fields;
        return;
    }
    if (!props.appointment && !(newCustomer.value ? customer.firstName.trim() && customer.email.trim() : customerId.value)) {
        error.value = texts.errors.customer;
        return;
    }

    busy.value = true;
    try {
        const saved = props.appointment
            ? await move(props.appointment.id, { day: day.value, time: time.value, staffId: staffId.value })
            : await create({
                ...(newCustomer.value ? { customer: { ...customer } } : { customerId: customerId.value }),
                serviceId: serviceId.value,
                staffId: staffId.value,
                day: day.value,
                time: time.value,
                note: note.value,
            });
        emit('saved', saved);
    } catch (failure) {
        error.value = failure instanceof AdminActionError ? failure.message : adminTexts.error;
    } finally {
        busy.value = false;
    }
}
</script>

<style scoped>
.form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.form-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
}

.form-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
    line-height: 1.08;
}

.form-close {
    padding: 4px;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--color-text-muted);
    cursor: pointer;
}

.form-context {
    margin: -8px 0 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

.form-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
}

.form-legend {
    margin-bottom: 12px;
    padding: 0;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.form-switch {
    display: flex;
    border: var(--line);
    border-radius: var(--radius-button);
    overflow: hidden;
}

.form-switch button {
    flex: 1;
    padding: 9px 12px;
    border: 0;
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-nav);
    color: var(--color-text-muted);
    cursor: pointer;
}

.form-switch button[aria-pressed='true'] {
    background: var(--encre);
    color: var(--ivoire);
}

.form-results {
    display: flex;
    flex-direction: column;
    gap: 6px;
    margin: 0;
    padding: 0;
    list-style: none;
}

.form-result {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 10px 12px;
    border: var(--line);
    border-radius: var(--radius-button);
    cursor: pointer;
    transition: border-color var(--transition), background-color var(--transition);
}

.form-result:hover,
.form-result:has(:focus-visible) {
    border-color: var(--color-accent);
}

.form-result.is-selected {
    border-color: var(--color-accent);
    background: var(--color-selected);
}

.form-result-name {
    font-size: var(--fs-body-s);
}

.form-result-meta {
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.form-span {
    grid-column: span 2;
}

.form-hint {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.5;
    color: var(--color-text-muted);
}

.form-error {
    margin: 0;
    padding: 12px 14px;
    border-radius: var(--radius-button);
    background: var(--terre-cuite-clair);
    font-size: var(--fs-body-s);
    color: var(--terre-cuite-fonce);
}

.form-actions {
    display: flex;
    gap: 10px;
    margin-top: 4px;
}
</style>
