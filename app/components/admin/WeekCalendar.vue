<template>
    <div class="cal-scroll">
        <div class="cal" :style="{ '--cols': columns.length }">
            <div class="cal-head">
                <div aria-hidden="true" />
                <div
                    v-for="column in columns"
                    :key="column.key"
                    class="cal-head-cell"
                    :class="{ 'is-today': column.today, 'is-closed': column.closed }"
                >
                    <span class="cal-dow">{{ column.overline }}</span>
                    <span class="cal-num">{{ column.title }}</span>
                </div>
            </div>
            <div class="cal-body">
                <div class="cal-hours" aria-hidden="true">
                    <div v-for="hour in hours" :key="hour" class="cal-hour">{{ hour }}</div>
                </div>
                <div
                    v-for="column in columns"
                    :key="column.key"
                    class="cal-col"
                    :class="{ 'is-today': column.today, 'is-closed': column.closed }"
                >
                    <div v-for="hour in hours" :key="hour" class="cal-line" aria-hidden="true" />
                    <!-- Fermeture, repos, pauses -->
                    <div
                        v-for="(block, index) in column.blocks"
                        :key="`b${index}`"
                        class="cal-pause"
                        :style="position(block.start, block.end)"
                        aria-hidden="true"
                    >
                        <span class="cal-pause-label">{{ block.label }}</span>
                        <span v-if="block.detail" class="cal-pause-detail">{{ block.detail }}</span>
                    </div>
                    <!-- Rendez-vous -->
                    <BookingBlock
                        v-for="item in column.items"
                        :key="item.appointment.id"
                        :appointment="item.appointment"
                        :style="{ ...position(item.start, item.end), left: `calc(${item.left}% + 4px)`, width: `calc(${item.width}% - 8px)` }"
                        @open="emit('open', item.appointment)"
                    />
                </div>
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
/*
 * Planning (maquette 06 « WeekCalendar ») : une colonne par jour (semaine) ou par coiffeur (jour).
 * Les rendez-vous qui se chevauchent (coiffeurs différents) se partagent la largeur de la colonne.
 */
import { planningTexts } from '~/data/admin';
import type { AdminAppointment, PlanningDay } from '~/composables/useAdmin';

const props = defineProps<{
    mode: 'week' | 'day'
    days: PlanningDay[]
    appointments: AdminAppointment[]
    opensAt: number
    closesAt: number
    today: string
    /** Coiffeur filtré : ses pauses et jours de repos sont affichés */
    staffId: string | null
}>();

const emit = defineEmits<{ open: [AdminAppointment] }>();

const HOUR = 78;
const { session, staffById } = useAdmin();

/* Plage affichée : horaires d'ouverture, élargie aux rendez-vous saisis hors horaires par le salon */
const origin = computed(() => Math.floor(Math.min(props.opensAt, ...props.appointments.map((item) => toMinutes(item.time))) / 60) * 60);
const lastMinute = computed(() => Math.max(props.closesAt, ...props.appointments.map((item) => toMinutes(item.time) + item.duration)));
const hours = computed(() => {
    const list = [];
    for (let minutes = origin.value; minutes < lastMinute.value; minutes += 60) list.push(fromMinutes(minutes));
    return list;
});

function position(start: number, end: number) {
    return {
        top: `${((start - origin.value) / 60) * HOUR}px`,
        height: `${Math.max(((end - start) / 60) * HOUR - 4, 18)}px`,
    };
}

interface Placed { appointment: AdminAppointment, start: number, end: number, left: number, width: number }
interface Block { start: number, end: number, label: string, detail?: string }

/** Répartit les rendez-vous qui se chevauchent sur des couloirs de largeur égale */
function layout(list: AdminAppointment[]): Placed[] {
    const items = list
        .map((appointment) => ({ appointment, start: toMinutes(appointment.time), end: toMinutes(appointment.time) + appointment.duration }))
        .sort((a, b) => a.start - b.start || b.end - a.end);
    const placed: Placed[] = [];
    let cluster: (typeof items[number] & { lane: number })[] = [];
    let clusterEnd = -1;

    const flush = () => {
        const lanes = Math.max(...cluster.map((item) => item.lane)) + 1;
        for (const item of cluster) placed.push({ ...item, left: (item.lane / lanes) * 100, width: 100 / lanes });
        cluster = [];
    };

    for (const item of items) {
        if (cluster.length && item.start >= clusterEnd) flush();
        const busy = new Set(cluster.filter((other) => other.end > item.start).map((other) => other.lane));
        let lane = 0;
        while (busy.has(lane)) lane++;
        cluster.push({ ...item, lane });
        clusterEnd = Math.max(clusterEnd, item.end);
    }
    if (cluster.length) flush();
    return placed;
}

const fullDay = computed(() => ({ start: origin.value, end: lastMinute.value }));

const columns = computed(() => {
    if (props.mode === 'week') {
        return props.days.map((day) => {
            const blocks: Block[] = [];
            if (!day.open) blocks.push({ ...fullDay.value, label: day.closedReason ?? planningTexts.closed, detail: weekdayLong(day.day) });
            else if (props.staffId) {
                const shift = day.shifts.find((item) => item.staffId === props.staffId);
                if (!shift) blocks.push({ ...fullDay.value, label: planningTexts.off });
                else if (shift.breakStart !== null && shift.breakEnd !== null) blocks.push({ start: shift.breakStart, end: shift.breakEnd, label: planningTexts.pause });
            }
            return {
                key: day.day,
                overline: weekdayShort(day.day),
                title: dayNumber(day.day),
                today: day.day === props.today,
                closed: !day.open,
                blocks,
                items: layout(props.appointments.filter((appointment) => appointment.day === day.day)),
            };
        });
    }

    // Vue jour : une colonne par coiffeur réservable
    const day = props.days[0];
    if (!day) return [];
    const members = (session.value?.staff ?? []).filter((member) => member.bookable && (!props.staffId || member.id === props.staffId));
    return members.map((member) => {
        const shift = day.shifts.find((item) => item.staffId === member.id);
        const blocks: Block[] = [];
        if (!day.open) blocks.push({ ...fullDay.value, label: day.closedReason ?? planningTexts.closed });
        else if (!shift) blocks.push({ ...fullDay.value, label: planningTexts.off });
        else {
            if (shift.start > origin.value) blocks.push({ start: origin.value, end: shift.start, label: '' });
            if (shift.end < lastMinute.value) blocks.push({ start: shift.end, end: lastMinute.value, label: '' });
            if (shift.breakStart !== null && shift.breakEnd !== null) blocks.push({ start: shift.breakStart, end: shift.breakEnd, label: planningTexts.pause });
        }
        return {
            key: member.id,
            overline: shift ? `${fromMinutes(shift.start)}–${fromMinutes(shift.end)}` : planningTexts.off,
            title: staffById(member.id)?.name ?? member.name,
            today: false,
            closed: !day.open || !shift,
            blocks,
            items: layout(props.appointments.filter((appointment) => appointment.staffId === member.id)),
        };
    });
});
</script>

<style scoped>
.cal-scroll {
    overflow-x: auto;
}

.cal {
    display: flex;
    flex-direction: column;
    min-width: calc(64px + var(--cols) * 140px);
}

.cal-head,
.cal-body {
    display: grid;
    grid-template-columns: 64px repeat(var(--cols), minmax(0, 1fr));
}

.cal-head {
    border-bottom: var(--line);
}

.cal-head-cell {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 16px 10px;
    border-left: var(--line-soft);
    text-align: center;
}

.cal-head-cell.is-today {
    background: var(--color-surface);
}

.cal-head-cell.is-closed {
    color: var(--color-text-muted);
}

.cal-dow {
    font-size: var(--fs-micro);
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.cal-num {
    font-family: var(--font-display);
    font-size: 24px;
    line-height: 1.3;
}

.cal-hours {
    display: flex;
    flex-direction: column;
}

.cal-hour {
    height: 78px;
    padding: 4px 10px 0 0;
    text-align: right;
    font-family: var(--font-mono);
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.cal-col {
    position: relative;
    border-left: var(--line-soft);
}

.cal-col.is-today {
    background: #fcf9f4;
}

.cal-col.is-closed {
    background: #f7f2ea;
}

.cal-line {
    height: 78px;
    border-bottom: 1px solid #f0e9de;
}

.cal-pause {
    position: absolute;
    left: 4px;
    right: 4px;
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 7px 9px;
    overflow: hidden;
    border-left: 2px solid var(--desactive);
    border-radius: var(--radius-button);
    background: repeating-linear-gradient(135deg, #ede6db 0 6px, #f5f0e7 6px 12px);
    color: var(--color-text-muted);
}

.cal-pause-label {
    font-size: var(--fs-ui);
}

.cal-pause-detail {
    font-size: var(--fs-label);
}
</style>
