<template>
    <div class="rec">
        <div class="rec-head">
            <span class="rec-avatar" aria-hidden="true">{{ initialsOf(`${client.firstName} ${client.lastName}`) }}</span>
            <div class="rec-titles">
                <h2 :id="titleId" class="rec-name">{{ client.firstName }} {{ client.lastName }}</h2>
                <span class="rec-since">{{ texts.since(monthLabel(toIsoDay(new Date(client.since))).toLowerCase()) }}<template v-if="client.hasAccount"> · {{ texts.account }}</template></span>
            </div>
            <button v-if="closable" type="button" class="rec-close" :aria-label="adminTexts.close" @click="emit('close')">✕</button>
        </div>

        <dl class="rec-stats">
            <div><dt class="sr-only">{{ texts.visits }}</dt><dd><span class="rec-stat">{{ client.visits }}</span><span class="rec-stat-label">{{ texts.visits }}</span></dd></div>
            <div><dt class="sr-only">{{ texts.spent }}</dt><dd><span class="rec-stat">{{ euros(client.spent) }}</span><span class="rec-stat-label">{{ texts.spent }}</span></dd></div>
            <div><dt class="sr-only">{{ texts.gift }}</dt><dd><span class="rec-stat">{{ euros(client.giftCardBalance) }}</span><span class="rec-stat-label">{{ texts.gift }}</span></dd></div>
        </dl>

        <div class="rec-contact">
            <a v-if="client.phone" :href="`tel:${client.phone.replace(/\s/g, '')}`">{{ client.phone }}</a>
            <a :href="`mailto:${client.email}`">{{ client.email }}</a>
        </div>

        <div class="rec-block rec-block--rule">
            <span class="rec-label">{{ texts.hair }}</span>
            <div class="rec-grid">
                <FormField v-model="form.colorFormula" class="rec-field" :label="texts.color" @change="save" />
                <FormField v-model="form.hairType" class="rec-field" :label="texts.nature" @change="save" />
                <SelectField v-model="form.usualStaffId" class="rec-field rec-span" :label="texts.usual" :options="stylistOptions" @change="save" />
            </div>
        </div>

        <div class="rec-block">
            <label :for="noteId" class="rec-label">{{ texts.note }}</label>
            <textarea :id="noteId" v-model="form.privateNote" rows="3" class="rec-note" @change="save" />
        </div>

        <fieldset class="rec-block rec-block--rule rec-consents">
            <legend class="rec-label">{{ texts.consents }}</legend>
            <CheckField v-model="form.smsReminders" :label="texts.sms" @change="save" />
            <CheckField v-model="form.emailFollowups" :label="texts.followups" @change="save" />
            <CheckField v-model="form.newsletter" :label="texts.newsletter" @change="save" />
        </fieldset>

        <p v-if="message" class="rec-message" role="status">{{ message }}</p>

        <div class="rec-recent">
            <span class="rec-label">{{ texts.recent }}</span>
            <p v-if="!client.recent.length" class="rec-empty">{{ texts.noVisit }}</p>
            <div v-for="visit in client.recent" :key="visit.id" class="rec-visit">
                <span class="rec-muted">{{ dateShort(visit.day) }}</span>
                <span>{{ visit.serviceName }}</span>
                <span class="rec-muted">{{ visit.staffName }}</span>
            </div>
        </div>

        <div class="rec-recent">
            <span class="rec-label">{{ texts.messages }}</span>
            <p v-if="!client.messages.length" class="rec-empty">{{ texts.noMessage }}</p>
            <div v-for="item in client.messages" :key="item.id" class="rec-visit">
                <span class="rec-muted">{{ dateShort(toIsoDay(new Date(item.sentAt))) }}</span>
                <span>{{ texts.channels[item.channel] }} · {{ texts.kinds[item.kind] }}</span>
                <span :class="item.status === 'failed' ? 'rec-failed' : 'rec-muted'">{{ texts.messageStatus[item.status] }}</span>
            </div>
        </div>

        <div class="rec-actions">
            <BaseButton size="sm" @click="emit('book', client)">{{ texts.book }}</BaseButton>
        </div>
    </div>
</template>

<script setup lang="ts">
/* Fiche client (maquette Admin-clients « ClientRecord ») : enregistrement automatique à chaque modification. */
import { adminTexts, clientRecordTexts as texts } from '~/data/admin';
import type { AdminCustomer } from '~/composables/useAdmin';

const props = defineProps<{ client: AdminCustomer, closable?: boolean, titleId?: string }>();
const emit = defineEmits<{ close: [], book: [AdminCustomer], changed: [] }>();

const { session } = useAdmin();
const noteId = useId();
const message = ref('');

const pick = (client: AdminCustomer) => ({
    colorFormula: client.colorFormula,
    hairType: client.hairType,
    usualStaffId: client.usualStaffId ?? '',
    privateNote: client.privateNote,
    smsReminders: client.smsReminders,
    emailFollowups: client.emailFollowups,
    newsletter: client.newsletter,
});
const form = reactive(pick(props.client));
watch(() => props.client, (client, previous) => {
    Object.assign(form, pick(client));
    if (client.id !== previous?.id) message.value = '';
});

const stylistOptions = computed(() => [
    { value: '', label: texts.none },
    ...(session.value?.staff ?? []).filter((member) => member.bookable).map((member) => ({ value: member.id, label: member.name })),
]);

const euros = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} €`;

async function save() {
    await nextTick();
    try {
        await $fetch(`/api/admin/customers/${props.client.id}`, { method: 'PATCH', body: { ...form } });
        message.value = texts.saved;
        emit('changed');
    } catch {
        message.value = adminTexts.error;
    }
}
</script>

<style scoped>
.rec {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 22px;
}

.rec-head {
    display: flex;
    align-items: center;
    gap: 16px;
}

.rec-avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 54px;
    height: 54px;
    border-radius: var(--radius-pill);
    background: var(--color-accent);
    font-size: 19px;
    color: var(--ivoire);
}

.rec-titles {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 4px;
}

.rec-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
    line-height: 1.08;
}

.rec-since {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.rec-close {
    align-self: flex-start;
    padding: 4px;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--color-text-muted);
    cursor: pointer;
}

.rec-stats {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    margin: 0;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-surface);
}

.rec-stats > div {
    padding: 14px;
}

.rec-stats > div + div {
    border-left: var(--line);
}

.rec-stats dd {
    display: flex;
    flex-direction: column;
    gap: 2px;
    margin: 0;
}

.rec-stat {
    font-family: var(--font-display);
    font-size: 26px;
    line-height: 1.1;
}

.rec-stat-label {
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.rec-contact {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: var(--fs-body-s);
    line-height: 1.6;
}

.rec-contact a:hover {
    color: var(--color-accent);
}

.rec-block {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
}

.rec-block--rule {
    padding-top: 18px;
    border-top: var(--line);
}

.rec-label {
    padding: 0;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.rec-consents {
    gap: 10px;
}

.rec-consents legend {
    float: left;
    width: 100%;
    margin-bottom: 2px;
}

.rec-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
}

.rec-span {
    grid-column: span 2;
}

.rec-field :deep(.field-control) {
    background: var(--color-bg);
}

.rec-note {
    padding: 12px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: var(--color-bg);
    font-family: inherit;
    font-size: var(--fs-body-s);
    line-height: 1.5;
    resize: vertical;
}

.rec-note:focus {
    outline: var(--focus-ring);
    outline-offset: 1px;
}

.rec-message {
    margin: -8px 0 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

.rec-recent {
    display: flex;
    flex-direction: column;
}

.rec-recent .rec-label {
    margin-bottom: 8px;
}

.rec-visit {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    padding: 10px 0;
    border-top: var(--line);
    font-size: var(--fs-body-s);
}

.rec-failed {
    color: var(--color-danger);
}

.rec-muted,
.rec-empty {
    color: var(--color-text-muted);
}

.rec-empty {
    margin: 0;
    font-size: var(--fs-body-s);
}

.rec-actions {
    display: flex;
    gap: 10px;
    margin-top: auto;
}

.rec-actions > * {
    flex: 1;
    padding-inline: 10px;
}
</style>
