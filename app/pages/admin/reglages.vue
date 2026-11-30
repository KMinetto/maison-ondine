<template>
    <div v-if="form" class="set">
        <AdminHeader :title="texts.title" :subtitle="texts.subtitle" />

        <div class="set-grid">
            <nav class="set-nav" :aria-label="texts.nav">
                <a v-for="(label, key) in texts.sections" :key="key" :href="`#${key}`" class="set-nav-link" :aria-current="active === key ? 'true' : undefined">{{ label }}</a>
            </nav>

            <div class="set-sections">
                <AccountSection id="hours" :title="texts.sections.hours" class="set-section">
                    <div class="set-rows">
                        <div v-for="(day, index) in form.openingHours" :key="day.weekday" class="set-row">
                            <span class="set-day">{{ texts.days[index] }}</span>
                            <ToggleSwitch v-model="day.open" :aria-label="texts.open(texts.days[index]!)" />
                            <div v-if="day.open" class="set-times">
                                <input v-model="day.opensAt" type="time" class="set-time" :aria-label="texts.opensAt(texts.days[index]!)">
                                <span class="set-muted" aria-hidden="true">→</span>
                                <input v-model="day.closesAt" type="time" class="set-time" :aria-label="texts.closesAt(texts.days[index]!)">
                            </div>
                            <span v-else class="set-muted">{{ texts.closed }}</span>
                        </div>
                    </div>
                </AccountSection>

                <AccountSection id="rules" :title="texts.sections.rules" class="set-section">
                    <div class="set-fields">
                        <SelectField v-model="rules.bufferMinutes" :label="texts.rules.buffer.label" :options="options(texts.rules.buffer.options)" />
                        <SelectField v-model="rules.minNoticeMinutes" :label="texts.rules.notice.label" :options="options(texts.rules.notice.options)" />
                        <SelectField v-model="rules.horizonWeeks" :label="texts.rules.horizon.label" :options="options(texts.rules.horizon.options)" />
                        <SelectField v-model="rules.freeCancellationHours" :label="texts.rules.cancellation.label" :options="options(texts.rules.cancellation.options)" />
                        <SelectField v-model="rules.slotStepMinutes" :label="texts.rules.step.label" :options="options(texts.rules.step.options)" />
                        <FormField v-model="rules.maxActiveAppointments" :label="texts.rules.maxActive" inputmode="numeric" />
                    </div>
                    <p class="set-note">{{ texts.rulesNote }}</p>
                </AccountSection>

                <AccountSection id="notifications" :title="texts.sections.notifications" class="set-section">
                    <div class="set-switches">
                        <SwitchField v-for="(item, key) in texts.notifications" :key="key" v-model="form[key]" :label="item.label" :description="item.description" />
                    </div>
                    <p class="set-note">{{ texts.notificationsNote }}</p>
                </AccountSection>

                <AccountSection id="closures" :title="texts.sections.closures" class="set-section">
                    <ul class="set-closures">
                        <li v-for="closure in form.closures" :key="closure.id" class="set-closure">
                            <span>{{ rangeLabel(closure.startsOn, closure.endsOn) }}</span>
                            <span class="set-muted">{{ closure.reason }}</span>
                            <button type="button" class="set-remove" :aria-label="texts.removeClosure(rangeLabel(closure.startsOn, closure.endsOn))" @click="removeClosure(closure.id)">✕</button>
                        </li>
                        <li v-if="!form.closures.length" class="set-closure set-muted">{{ texts.noClosure }}</li>
                    </ul>
                    <form v-if="adding" class="set-add" novalidate @submit.prevent="addClosure">
                        <FormField v-model="closure.startsOn" :label="texts.closureFrom" type="date" required />
                        <FormField v-model="closure.endsOn" :label="texts.closureTo" type="date" />
                        <FormField v-model="closure.reason" :label="texts.closureReason" />
                        <BaseButton type="submit" variant="outline" size="sm">{{ texts.closureSubmit }}</BaseButton>
                    </form>
                    <BaseButton v-else variant="outline" size="sm" class="set-add-button" @click="adding = true">{{ texts.addClosure }}</BaseButton>
                </AccountSection>
            </div>
        </div>

        <div class="set-bar">
            <span class="set-status" role="status">{{ message || (dirty ? adminTexts.unsaved : '') }}</span>
            <BaseButton size="sm" :disabled="busy || !dirty" @click="save">{{ texts.save }}</BaseButton>
        </div>
    </div>
</template>

<script setup lang="ts">
/* Réglages (maquette Admin-reglages) : horaires, règles, notifications, fermetures. */
import { adminTexts, settingsTexts as texts } from '~/data/admin';
import type { AdminSettings } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin', roles: ['owner'] });
useSeoMeta({ title: 'Réglages' });

const request = useRequestFetch();
const { loadSession } = useAdmin();
const { data: settings, refresh } = await useAsyncData('admin-settings', () => request<AdminSettings>('/api/admin/settings'));

const pad = (time: string) => (time.length === 4 ? `0${time}` : time);
const clone = (value: AdminSettings) => ({ ...value, openingHours: value.openingHours.map((day) => ({ ...day, opensAt: pad(day.opensAt), closesAt: pad(day.closesAt) })) });
const form = ref(settings.value ? clone(settings.value) : null);

/* Listes déroulantes : valeurs en texte */
const rules = reactive({
    bufferMinutes: '', minNoticeMinutes: '', horizonWeeks: '', freeCancellationHours: '', slotStepMinutes: '', maxActiveAppointments: '',
});
function syncRules(value: AdminSettings) {
    for (const key of Object.keys(rules) as (keyof typeof rules)[]) rules[key] = String(value[key]);
}
if (settings.value) syncRules(settings.value);

const options = (list: readonly (readonly [number, string])[]) => list.map(([value, label]) => ({ value: String(value), label }));

const snapshot = ref('');
const serialize = () => JSON.stringify({ form: form.value && { ...form.value, closures: [] }, rules });
onMounted(() => (snapshot.value = serialize()));
const dirty = computed(() => Boolean(snapshot.value) && serialize() !== snapshot.value);

const busy = ref(false);
const message = ref('');
watch(dirty, (value) => {
    if (value) message.value = '';
});

async function save() {
    if (!form.value) return;
    busy.value = true;
    message.value = '';
    try {
        await $fetch('/api/admin/settings', {
            method: 'PATCH',
            body: {
                ...Object.fromEntries(Object.entries(rules).map(([key, value]) => [key, Number(value)])),
                notifyConfirmation: form.value.notifyConfirmation,
                notifySmsReminder: form.value.notifySmsReminder,
                notifyCancellation: form.value.notifyCancellation,
                notifyTouchUp: form.value.notifyTouchUp,
                openingHours: form.value.openingHours.map((day) => ({ ...day, opensAt: fromMinutes(toMinutes(day.opensAt)), closesAt: fromMinutes(toMinutes(day.closesAt)) })),
            },
        });
        snapshot.value = serialize();
        message.value = texts.saved;
        await loadSession(true);
    } catch {
        message.value = texts.invalid;
    } finally {
        busy.value = false;
    }
}

/* Fermetures : enregistrées immédiatement */
const adding = ref(false);
const closure = reactive({ startsOn: '', endsOn: '', reason: '' });

function rangeLabel(start: string, end: string) {
    return start === end ? dateLong(start) : `${dayNumber(start)} — ${dateLong(end)}`;
}

async function reloadClosures() {
    await refresh();
    if (form.value && settings.value) form.value.closures = settings.value.closures;
}

async function addClosure() {
    if (!closure.startsOn) return;
    try {
        await $fetch('/api/admin/closures', { method: 'POST', body: { ...closure } });
        Object.assign(closure, { startsOn: '', endsOn: '', reason: '' });
        adding.value = false;
        await reloadClosures();
    } catch {
        message.value = adminTexts.error;
    }
}

async function removeClosure(id: string) {
    try {
        await $fetch(`/api/admin/closures/${id}`, { method: 'DELETE' });
        await reloadClosures();
    } catch {
        message.value = adminTexts.error;
    }
}

/* Lien de navigation actif selon la section visible */
const active = ref('hours');
onMounted(() => {
    const observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((entry) => entry.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)[0];
        if (visible) active.value = visible.target.id;
    }, { rootMargin: '0px 0px -60% 0px' });
    for (const key of Object.keys(texts.sections)) {
        const element = document.getElementById(key);
        if (element) observer.observe(element);
    }
    onBeforeUnmount(() => observer.disconnect());
});
</script>

<style scoped>
.set {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.set-grid {
    display: grid;
    flex: 1;
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
    align-items: start;
    padding: 20px;
}

.set-nav {
    display: none;
}

.set-sections {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 900px;
}

.set-section {
    scroll-margin-top: 24px;
}

.set-rows {
    margin-top: -10px;
    border-bottom: var(--line-soft);
}

.set-row {
    display: grid;
    grid-template-columns: 90px 56px 1fr;
    gap: 14px;
    align-items: center;
    padding: 12px 0;
    border-top: var(--line-soft);
}

.set-day {
    font-size: var(--fs-input);
}

.set-times {
    display: flex;
    align-items: center;
    gap: 10px;
}

.set-time {
    width: 100px;
    padding: 9px 10px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: var(--color-bg);
    font-family: var(--font-mono);
    font-size: var(--fs-body-s);
    text-align: center;
}

.set-time:focus {
    outline: var(--focus-ring);
    outline-offset: 1px;
}

.set-muted {
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.set-fields {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

.set-note {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.set-switches {
    margin-top: -10px;
    border-bottom: var(--line);
}

.set-closures {
    margin: -10px 0 0;
    padding: 0;
    border-bottom: var(--line-soft);
    list-style: none;
}

.set-closure {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 13px 0;
    border-top: var(--line-soft);
    font-size: var(--fs-body-s);
}

.set-remove {
    padding: 2px 4px;
    border: 0;
    background: none;
    color: var(--color-text-muted);
    cursor: pointer;
}

.set-remove:hover {
    color: var(--terre-cuite);
}

.set-add {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    align-items: end;
}

.set-add-button {
    align-self: flex-start;
}

.set-bar {
    position: sticky;
    bottom: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 16px 20px;
    border-top: var(--line-soft);
    background: var(--color-bg);
}

.set-status {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

@media (min-width: 640px) {
    .set-fields {
        grid-template-columns: 1fr 1fr;
    }

    .set-row {
        grid-template-columns: 130px 56px 1fr;
    }
}

@media (min-width: 1024px) {
    .set-grid {
        grid-template-columns: 240px minmax(0, 1fr);
        gap: 40px;
        padding: 34px;
    }

    .set-nav {
        position: sticky;
        top: 24px;
        display: flex;
        flex-direction: column;
    }

    .set-nav-link {
        padding: 11px 16px;
        border-left: 2px solid var(--lin);
        font-size: var(--fs-body-s);
        color: var(--color-text-muted);
        transition: color var(--transition), border-color var(--transition);
    }

    .set-nav-link:hover,
    .set-nav-link[aria-current='true'] {
        border-left-color: var(--color-accent);
        color: var(--color-text);
    }

    .set-fields {
        grid-template-columns: 1fr 1fr 1fr;
    }

    .set-bar {
        padding: 16px 34px;
    }
}
</style>
