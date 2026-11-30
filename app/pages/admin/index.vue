<template>
    <div class="plan">
        <div class="plan-bar">
            <div class="plan-nav">
                <button type="button" class="plan-arrow" :aria-label="planningTexts.previous" @click="shift(-1)">←</button>
                <button type="button" class="plan-arrow" :aria-label="planningTexts.next" @click="shift(1)">→</button>
                <h1 class="plan-title">{{ title }}</h1>
                <button v-if="!showsToday" type="button" class="plan-today" @click="goToday">{{ planningTexts.today }}</button>
                <span v-else class="plan-today plan-today--on">{{ planningTexts.today }}</span>
            </div>
            <div class="plan-tools">
                <div class="plan-views" role="group" aria-label="Affichage">
                    <button type="button" :aria-pressed="view === 'day'" @click="setView('day')">{{ planningTexts.views.day }}</button>
                    <button type="button" :aria-pressed="view === 'week'" @click="setView('week')">{{ planningTexts.views.week }}</button>
                </div>
                <BaseButton size="sm" class="plan-new" @click="openCreate">{{ adminTexts.newAppointment }}</BaseButton>
            </div>
        </div>

        <dl v-if="planning" class="plan-kpis">
            <div class="plan-kpi">
                <dt>{{ view === 'week' ? planningTexts.kpis.count : planningTexts.kpis.countDay }}</dt>
                <dd><span class="plan-kpi-value">{{ planning.kpis.count }}</span><span v-if="view === 'week'" class="plan-kpi-note">{{ planningTexts.kpis.countNote(planning.kpis.countDelta) }}</span></dd>
            </div>
            <div class="plan-kpi">
                <dt>{{ planningTexts.kpis.fill }}</dt>
                <dd><span class="plan-kpi-value">{{ planning.kpis.fillRate }} %</span><span class="plan-kpi-note">{{ planningTexts.kpis.fillNote }}</span></dd>
            </div>
            <div class="plan-kpi">
                <dt>{{ planningTexts.kpis.revenue }}</dt>
                <dd><span class="plan-kpi-value">{{ euros(planning.kpis.revenue) }}</span><span class="plan-kpi-note">{{ planningTexts.kpis.revenueNote(euros(planning.kpis.averageTicket)) }}</span></dd>
            </div>
            <div class="plan-kpi">
                <dt>{{ planningTexts.kpis.cancellations }}</dt>
                <dd><span class="plan-kpi-value">{{ planning.kpis.cancellations }}</span><span class="plan-kpi-note">{{ planningTexts.kpis.cancellationsNote(planning.kpis.lateCancellations) }}</span></dd>
            </div>
        </dl>

        <div class="plan-filters" role="group" :aria-label="adminTexts.filter">
            <span class="plan-filter-label" aria-hidden="true">{{ adminTexts.filter }}</span>
            <button type="button" class="plan-chip" :class="{ 'is-on': !staffFilter }" :aria-pressed="!staffFilter" @click="setStaff(null)">{{ planningTexts.allTeam }}</button>
            <button
                v-for="member in stylists"
                :key="member.id"
                type="button"
                class="plan-chip"
                :class="{ 'is-on': staffFilter === member.id }"
                :style="staffFilter === member.id ? undefined : staffChip(member.color)"
                :aria-pressed="staffFilter === member.id"
                @click="setStaff(member.id)"
            >
                {{ member.name }}
            </button>
            <button type="button" class="plan-chip plan-chip--outline" :class="{ 'is-on': colorOnly }" :aria-pressed="colorOnly" @click="toggleColor">{{ planningTexts.colorOnly }}</button>
        </div>

        <div class="plan-grid">
            <WeekCalendar
                v-if="planning"
                :mode="view"
                :days="planning.days"
                :appointments="visible"
                :opens-at="planning.opensAt"
                :closes-at="planning.closesAt"
                :today="today"
                :staff-id="staffFilter"
                @open="openDetail"
            />
            <p v-if="planning && !visible.length" class="plan-empty">{{ planningTexts.empty }}</p>
        </div>

        <AdminDrawer :open="drawer !== null" :labelledby="drawerTitle" @close="drawer = null">
            <AppointmentPanel
                v-if="drawer?.kind === 'detail'"
                :appointment="drawer.appointment"
                :title-id="drawerTitle"
                @close="drawer = null"
                @move="(appointment) => (drawer = { kind: 'move', appointment })"
                @changed="onChanged"
            />
            <AppointmentForm
                v-else-if="drawer"
                :appointment="drawer.kind === 'move' ? drawer.appointment : null"
                :initial="drawer.kind === 'create' ? { day: view === 'day' ? from : today, staffId: staffFilter ?? undefined } : undefined"
                :title-id="drawerTitle"
                @saved="onSaved"
                @cancel="drawer = null"
            />
        </AdminDrawer>
    </div>
</template>

<script setup lang="ts">
/* Planning de la semaine ou du jour (section 06 de Accueil-et-systeme). */
import { adminTexts, planningTexts } from '~/data/admin';
import type { AdminAppointment, Planning } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin' });
useSeoMeta({ title: 'Planning' });

const route = useRoute();
const router = useRouter();
const { session } = useAdmin();
const request = useRequestFetch();

const today = computed(() => session.value?.today ?? toIsoDay(new Date()));
const view = computed<'week' | 'day'>(() => (route.query.vue === 'jour' ? 'day' : 'week'));
const anchor = computed(() => (typeof route.query.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(route.query.date) ? route.query.date : today.value));
const staffFilter = computed(() => (typeof route.query.coiffeur === 'string' ? route.query.coiffeur : null));
const colorOnly = computed(() => route.query.couleur === '1');

/** Lundi de la semaine affichée, ou le jour affiché */
const from = computed(() => {
    if (view.value === 'day') return anchor.value;
    const weekday = fromIsoDay(anchor.value).getDay();
    return addDays(anchor.value, weekday === 0 ? -6 : 1 - weekday);
});

const { data: planning, refresh } = await useAsyncData(
    'admin-planning',
    () => request<Planning>('/api/admin/planning', { query: { from: from.value, days: view.value === 'week' ? 6 : 1 } }),
    { watch: [from, view] },
);

const stylists = computed(() => (session.value?.staff ?? []).filter((member) => member.bookable));
const visible = computed(() => (planning.value?.appointments ?? []).filter((appointment) =>
    (!staffFilter.value || appointment.staffId === staffFilter.value)
    && (!colorOnly.value || appointment.categoryId === planningTexts.colorCategory)));

const showsToday = computed(() => view.value === 'day'
    ? from.value === today.value
    : from.value <= today.value && today.value <= addDays(from.value, 5));

const title = computed(() => {
    if (view.value === 'day') return dayLong(from.value).replace(/ \d{4}$/, '');
    const end = addDays(from.value, 5);
    const sameMonth = from.value.slice(5, 7) === end.slice(5, 7);
    return planningTexts.week(sameMonth ? dayNumber(from.value) : dateDayMonth(from.value), dateDayMonth(end));
});

const euros = (value: number) => `${new Intl.NumberFormat('fr-FR').format(value)} €`;

function setQuery(patch: Record<string, string | undefined>) {
    router.replace({ query: { ...route.query, ...patch } });
}

const shift = (direction: number) => setQuery({ date: addDays(from.value, direction * (view.value === 'week' ? 7 : 1)) });
const goToday = () => setQuery({ date: undefined });
const setView = (value: 'week' | 'day') => setQuery({ vue: value === 'day' ? 'jour' : undefined, date: value === 'day' && !showsToday.value ? from.value : route.query.date as string | undefined });
const setStaff = (id: string | null) => setQuery({ coiffeur: id ?? undefined });
const toggleColor = () => setQuery({ couleur: colorOnly.value ? undefined : '1' });

/* Tiroir : détail, déplacement ou création */
type Drawer = { kind: 'detail' | 'move', appointment: AdminAppointment } | { kind: 'create' };
const drawer = ref<Drawer | null>(null);
const drawerTitle = useId();

const openDetail = (appointment: AdminAppointment) => (drawer.value = { kind: 'detail', appointment });
const openCreate = () => (drawer.value = { kind: 'create' });

async function onChanged(appointment: AdminAppointment) {
    if (drawer.value?.kind === 'detail') drawer.value = { kind: 'detail', appointment };
    await refresh();
}

async function onSaved(appointment: AdminAppointment) {
    drawer.value = { kind: 'detail', appointment };
    await refresh();
}
</script>

<style scoped>
.plan {
    display: flex;
    flex-direction: column;
}

.plan-bar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 20px;
    border-bottom: var(--line-soft);
}

.plan-nav,
.plan-tools {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 12px;
}

.plan-arrow {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    border: var(--line);
    border-radius: var(--radius-button);
    background: transparent;
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
    cursor: pointer;
    transition: border-color var(--transition), color var(--transition);
}

.plan-arrow:hover {
    border-color: var(--color-text);
    color: var(--color-text);
}

.plan-title {
    margin: 0 6px;
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: var(--fw-regular);
}

.plan-today {
    padding: 5px 12px;
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-pill);
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-label);
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--color-accent);
    cursor: pointer;
}

.plan-today--on {
    cursor: default;
}

.plan-views {
    display: flex;
    border: var(--line);
    border-radius: var(--radius-button);
    overflow: hidden;
}

.plan-views button {
    padding: 9px 16px;
    border: 0;
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-nav);
    color: var(--color-text-muted);
    cursor: pointer;
}

.plan-views button[aria-pressed='true'] {
    background: var(--encre);
    color: var(--ivoire);
}

.plan-new {
    padding: 11px 20px;
}

.plan-kpis {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin: 0;
    border-bottom: var(--line-soft);
    background: var(--color-surface);
}

.plan-kpi {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 18px 20px;
    border-right: var(--line-soft);
    border-bottom: var(--line-soft);
}

.plan-kpi dt {
    font-size: var(--fs-micro);
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.plan-kpi dd {
    display: flex;
    flex-wrap: wrap;
    align-items: baseline;
    gap: 4px 9px;
    margin: 0;
}

.plan-kpi-value {
    font-family: var(--font-display);
    font-size: 30px;
    line-height: 1;
}

.plan-kpi-note {
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.plan-filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 18px 20px;
    border-bottom: var(--line-soft);
}

.plan-filter-label {
    margin-right: 6px;
    font-size: var(--fs-micro);
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.plan-chip {
    padding: 7px 15px;
    border: 1px solid transparent;
    border-radius: var(--radius-pill);
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-small);
    cursor: pointer;
    transition: background-color var(--transition), color var(--transition), border-color var(--transition);
}

.plan-chip--outline {
    border-color: var(--lin-fonce);
    color: var(--color-text-muted);
}

.plan-chip.is-on {
    border-color: var(--encre);
    background: var(--encre);
    color: var(--ivoire);
}

.plan-chip:hover:not(.is-on) {
    border-color: var(--encre);
}

.plan-grid {
    padding: 0 20px 34px;
}

.plan-empty {
    margin: 16px 0 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

@media (min-width: 1024px) {
    .plan-bar {
        padding: 24px 34px;
    }

    .plan-title {
        font-size: 30px;
    }

    .plan-kpis {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .plan-kpi {
        padding: 22px 28px;
        border-bottom: 0;
    }

    .plan-kpi-value {
        font-size: 34px;
    }

    .plan-filters {
        padding: 18px 34px;
    }

    .plan-grid {
        padding: 0 34px 34px;
    }
}
</style>
