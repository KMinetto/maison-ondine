<template>
    <div class="sched">
        <div class="sched-head">
            <div class="sched-who">
                <span class="sched-avatar" :style="{ background: form.color }" aria-hidden="true">{{ initialsOf(member.fullName ?? member.name) }}</span>
                <div class="sched-titles">
                    <h2 :id="titleId" class="sched-name">{{ member.fullName ?? member.name }}</h2>
                    <span class="sched-role">{{ [member.role, texts.services(member.serviceCount)].filter(Boolean).join(' · ') }}</span>
                </div>
            </div>
            <div class="sched-head-actions">
                <BaseButton size="sm" :disabled="busy" @click="save">{{ texts.save }}</BaseButton>
                <button v-if="closable" type="button" class="sched-close" :aria-label="adminTexts.close" @click="emit('close')">✕</button>
            </div>
        </div>
        <p v-if="message" class="sched-message" role="status">{{ message }}</p>

        <section class="sched-section" :aria-labelledby="`${uid}-week`">
            <h3 :id="`${uid}-week`" class="sched-label">{{ texts.schedule }}</h3>
            <div class="sched-days">
                <div v-for="(day, index) in form.schedule.slice(0, 6)" :key="day.weekday" class="sched-day">
                    <span class="sched-day-name">{{ texts.days[index] }}</span>
                    <ToggleSwitch v-model="day.working" :aria-label="texts.works(texts.daysLong[index]!)" />
                    <div v-if="day.working" class="sched-times">
                        <input v-model="day.start" type="time" class="sched-time" :aria-label="texts.start(texts.daysLong[index]!)">
                        <span class="sched-arrow" aria-hidden="true">→</span>
                        <input v-model="day.end" type="time" class="sched-time" :aria-label="texts.end(texts.daysLong[index]!)">
                        <span class="sched-pause">{{ texts.pause }}</span>
                        <input v-model="day.breakStart" type="time" class="sched-time sched-time--small" :aria-label="texts.breakStart(texts.daysLong[index]!)">
                        <span class="sched-arrow" aria-hidden="true">–</span>
                        <input v-model="day.breakEnd" type="time" class="sched-time sched-time--small" :aria-label="texts.breakEnd(texts.daysLong[index]!)">
                    </div>
                    <span v-else class="sched-rest">{{ texts.rest }}</span>
                </div>
            </div>
        </section>

        <div class="sched-columns">
            <section class="sched-section" :aria-labelledby="`${uid}-abs`">
                <h3 :id="`${uid}-abs`" class="sched-label">{{ texts.absences }}</h3>
                <ul class="sched-absences">
                    <li v-for="absence in member.absences" :key="absence.id" class="sched-absence">
                        <span>{{ rangeLabel(absence.startsOn, absence.endsOn) }}</span>
                        <span class="sched-muted">{{ absence.reason }}</span>
                        <button type="button" class="sched-remove" :aria-label="texts.removeAbsence(rangeLabel(absence.startsOn, absence.endsOn))" @click="removeAbsence(absence.id)">✕</button>
                    </li>
                    <li v-if="!member.absences.length" class="sched-absence sched-muted">{{ texts.noAbsence }}</li>
                </ul>
                <form v-if="adding" class="sched-add" novalidate @submit.prevent="addAbsence">
                    <FormField v-model="absence.startsOn" :label="texts.absenceFrom" type="date" required />
                    <FormField v-model="absence.endsOn" :label="texts.absenceTo" type="date" />
                    <FormField v-model="absence.reason" class="sched-add-reason" :label="texts.absenceReason" />
                    <BaseButton type="submit" variant="outline" size="sm">{{ texts.absenceSubmit }}</BaseButton>
                </form>
                <BaseButton v-else variant="outline" size="sm" class="sched-add-button" @click="adding = true">{{ texts.addAbsence }}</BaseButton>
            </section>

            <section class="sched-section sched-section--visual" :aria-labelledby="`${uid}-color`">
                <h3 :id="`${uid}-color`" class="sched-label">{{ texts.color }}</h3>
                <div class="sched-palette" role="radiogroup" :aria-labelledby="`${uid}-color`">
                    <label v-for="color in texts.palette" :key="color" class="sched-swatch" :class="{ 'is-on': form.color.toLowerCase() === color.toLowerCase() }" :style="{ background: color }">
                        <input v-model="form.color" type="radio" :name="`${uid}-color`" :value="color" class="sr-only" :aria-label="texts.colorLabel(color)">
                    </label>
                </div>
                <SwitchField v-model="form.bookable" class="sched-switch" :label="texts.bookable" />
                <SwitchField v-model="form.shownOnTeamPage" class="sched-switch" :label="texts.shown" />
            </section>
        </div>
    </div>
</template>

<script setup lang="ts">
/* Horaires, absences et visibilité d'un membre (maquette Admin-equipe « ScheduleEditor »). */
import { adminTexts, teamAdminTexts as texts } from '~/data/admin';
import type { AdminMember } from '~/composables/useAdmin';

const props = defineProps<{ member: AdminMember, closable?: boolean, titleId?: string }>();
const emit = defineEmits<{ close: [], changed: [] }>();

const uid = useId();
const busy = ref(false);
const message = ref('');
const adding = ref(false);

const pad = (time: string) => (time && time.length === 4 ? `0${time}` : time);
const fromMember = (member: AdminMember) => ({
    color: member.color,
    bookable: member.bookable,
    shownOnTeamPage: member.shownOnTeamPage,
    schedule: member.schedule.map((day) => ({ ...day, start: pad(day.start), end: pad(day.end), breakStart: pad(day.breakStart), breakEnd: pad(day.breakEnd) })),
});
const form = reactive(fromMember(props.member));
const absence = reactive({ startsOn: '', endsOn: '', reason: '' });

watch(() => props.member, (member, previous) => {
    Object.assign(form, fromMember(member));
    if (member.id !== previous?.id) {
        message.value = '';
        adding.value = false;
    }
});

/** « 12 — 20 oct. 2026 » ou « 3 déc. 2026 » */
function rangeLabel(start: string, end: string) {
    if (start === end) return dateShort(start);
    return `${dayNumber(start)} — ${dateShort(end)}`;
}

/* Heures « 09:00 » → « 9:00 » pour l'API */
const clock = (time: string) => (time ? fromMinutes(toMinutes(time)) : '');

async function save() {
    busy.value = true;
    message.value = '';
    try {
        await $fetch(`/api/admin/staff/${props.member.id}`, {
            method: 'PATCH',
            body: {
                color: form.color,
                bookable: form.bookable,
                shownOnTeamPage: form.shownOnTeamPage,
                schedule: form.schedule.map((day) => ({ ...day, start: clock(day.start), end: clock(day.end), breakStart: clock(day.breakStart), breakEnd: clock(day.breakEnd) })),
            },
        });
        message.value = texts.saved;
        emit('changed');
    } catch {
        message.value = texts.invalid;
    } finally {
        busy.value = false;
    }
}

async function addAbsence() {
    if (!absence.startsOn) return;
    try {
        await $fetch(`/api/admin/staff/${props.member.id}/absences`, { method: 'POST', body: { ...absence } });
        Object.assign(absence, { startsOn: '', endsOn: '', reason: '' });
        adding.value = false;
        emit('changed');
    } catch {
        message.value = adminTexts.error;
    }
}

async function removeAbsence(id: string) {
    try {
        await $fetch(`/api/admin/staff/${props.member.id}/absences/${id}`, { method: 'DELETE' });
        emit('changed');
    } catch {
        message.value = adminTexts.error;
    }
}
</script>

<style scoped>
.sched {
    display: flex;
    flex-direction: column;
    gap: 26px;
}

.sched-head {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
}

.sched-who {
    display: flex;
    align-items: center;
    gap: 18px;
}

.sched-avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 60px;
    height: 60px;
    border-radius: var(--radius-pill);
    font-size: 21px;
    color: var(--ivoire);
}

.sched-titles {
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.sched-name {
    margin: 0;
    font-family: var(--font-display);
    font-size: 34px;
    font-weight: var(--fw-regular);
    line-height: 1.08;
}

.sched-role {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.sched-head-actions {
    display: flex;
    align-items: center;
    gap: 12px;
}

.sched-close {
    padding: 4px;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--color-text-muted);
    cursor: pointer;
}

.sched-message {
    margin: -12px 0 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

.sched-section {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.sched-label {
    margin: 0 0 8px;
    font-size: var(--fs-label);
    font-weight: var(--fw-regular);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.sched-days {
    border-bottom: var(--line-soft);
}

.sched-day {
    display: grid;
    grid-template-columns: 50px 56px 1fr;
    gap: 14px;
    align-items: center;
    padding: 12px 0;
    border-top: var(--line-soft);
}

.sched-day-name {
    font-size: var(--fs-body-s);
}

.sched-times {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 8px 10px;
}

.sched-time {
    width: 96px;
    padding: 8px 10px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: var(--color-bg);
    font-family: var(--font-mono);
    font-size: var(--fs-body-s);
    text-align: center;
}

.sched-time--small {
    width: 92px;
}

.sched-time:focus {
    outline: var(--focus-ring);
    outline-offset: 1px;
}

.sched-arrow,
.sched-pause,
.sched-rest,
.sched-muted {
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.sched-pause {
    margin-left: 8px;
}

.sched-columns {
    display: grid;
    grid-template-columns: 1fr;
    gap: 32px;
}

.sched-absences {
    margin: 0;
    padding: 0;
    border-bottom: var(--line-soft);
    list-style: none;
}

.sched-absence {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 13px 0;
    border-top: var(--line-soft);
    font-size: var(--fs-body-s);
}

.sched-remove {
    padding: 2px 4px;
    border: 0;
    background: none;
    color: var(--color-text-muted);
    cursor: pointer;
}

.sched-remove:hover {
    color: var(--terre-cuite);
}

.sched-add {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 12px;
    align-items: end;
    margin-top: 14px;
}

.sched-add-reason {
    grid-column: span 2;
}

.sched-add-button {
    align-self: flex-start;
    margin-top: 14px;
}

.sched-section--visual {
    gap: 14px;
}

.sched-palette {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
}

.sched-swatch {
    width: 30px;
    height: 30px;
    border-radius: var(--radius-pill);
    cursor: pointer;
}

.sched-swatch.is-on {
    outline: 2px solid var(--encre);
    outline-offset: 3px;
}

.sched-swatch:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.sched-switch {
    padding: 16px 0 0;
    border-top: var(--line-soft);
}

.sched-switch :deep(.switch-label) {
    font-size: var(--fs-body-s);
}

@media (min-width: 1280px) {
    .sched-columns {
        grid-template-columns: 1fr 1fr;
    }
}
</style>
