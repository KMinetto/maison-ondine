<template>
    <div class="resa">
        <AdminHeader :title="reservationTexts.title" :subtitle="subtitle">
            <AdminSearch v-model="search" :label="reservationTexts.search" />
            <BaseButton size="sm" class="resa-new" @click="drawer = { kind: 'create' }">{{ adminTexts.newAppointment }}</BaseButton>
        </AdminHeader>

        <div class="resa-grid">
            <div class="resa-list">
                <div class="resa-tabs" role="group" :aria-label="reservationTexts.title">
                    <button
                        v-for="(label, key) in reservationTexts.tabs"
                        :key="key"
                        type="button"
                        class="resa-tab"
                        :aria-pressed="tab === key"
                        @click="setQuery({ onglet: key === 'upcoming' ? undefined : key, page: undefined })"
                    >
                        {{ label }} <span class="resa-tab-count">{{ list?.counts[key] ?? 0 }}</span>
                    </button>
                </div>

                <div class="resa-filters">
                    <span class="resa-filter-label" aria-hidden="true">{{ adminTexts.filter }}</span>
                    <FilterSelect v-model="period" :label="reservationTexts.period" :options="periodOptions" />
                    <FilterSelect v-model="staff" :label="reservationTexts.columns.staff" :options="staffOptions" />
                    <FilterSelect v-model="service" :label="reservationTexts.columns.service" :options="serviceOptions" />
                    <span class="resa-count">{{ adminTexts.results(list?.total ?? 0) }}</span>
                </div>

                <div class="resa-table-wrap">
                    <table class="resa-table">
                        <thead>
                            <tr>
                                <th scope="col">{{ reservationTexts.columns.date }}</th>
                                <th scope="col">{{ reservationTexts.columns.customer }}</th>
                                <th scope="col">{{ reservationTexts.columns.service }}</th>
                                <th scope="col">{{ reservationTexts.columns.staff }}</th>
                                <th scope="col">{{ reservationTexts.columns.status }}</th>
                                <th scope="col" class="is-right">{{ reservationTexts.columns.amount }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr
                                v-for="row in list?.rows ?? []"
                                :key="row.id"
                                :class="{ 'is-selected': selected?.id === row.id, 'is-cancelled': row.status === 'cancelled' }"
                                @click="select(row)"
                            >
                                <td>
                                    <button type="button" class="resa-date" :aria-label="`${dayLabel(row.day)} ${row.time}, ${row.customerName} : voir le détail`" @click.stop="select(row)">
                                        <span>{{ dayLabel(row.day) }}</span>
                                        <span class="resa-time">{{ row.time }}</span>
                                    </button>
                                </td>
                                <td>
                                    <span class="resa-client">
                                        <span class="resa-avatar" :style="{ background: row.staffColor }" aria-hidden="true">{{ initialsOf(row.customerName) }}</span>
                                        <span class="resa-strike">{{ row.customerName }}</span>
                                    </span>
                                </td>
                                <td><span class="resa-strike">{{ row.serviceName }}</span></td>
                                <td>
                                    <span class="resa-staff"><span class="resa-dot" :style="{ background: row.staffColor }" aria-hidden="true" />{{ row.staffName }}</span>
                                </td>
                                <td><StatusBadge :tone="statusLabels[row.status].tone" dot>{{ statusLabels[row.status].label }}</StatusBadge></td>
                                <td class="is-right"><span class="resa-amount">{{ formatServicePrice({ price: row.price, priceFrom: row.priceFrom }) }}</span></td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-if="list && !list.rows.length" class="resa-empty">{{ reservationTexts.empty }}</p>
                </div>

                <AdminPager v-if="list" :page="list.page" :page-size="list.pageSize" :total="list.total" @update:page="(value) => setQuery({ page: value > 1 ? String(value) : undefined })" />
            </div>

            <!-- Grand écran : détail en colonne ; sinon dans un panneau -->
            <aside v-if="wide && selected" class="resa-aside" :aria-label="appointmentPanelTexts.overline">
                <AppointmentPanel :appointment="selected" @close="selected = null" @move="(appointment) => (drawer = { kind: 'move', appointment })" @changed="onChanged" />
            </aside>
            <aside v-else-if="wide" class="resa-aside resa-aside--empty">
                <p>{{ reservationTexts.hint }}</p>
            </aside>
        </div>

        <AdminDrawer :open="drawer !== null || (!wide && selected !== null)" :labelledby="drawerTitle" @close="closeDrawer">
            <AppointmentForm
                v-if="drawer"
                :appointment="drawer.kind === 'move' ? drawer.appointment : null"
                :title-id="drawerTitle"
                @saved="onSaved"
                @cancel="drawer = null"
            />
            <AppointmentPanel
                v-else-if="selected"
                :appointment="selected"
                :title-id="drawerTitle"
                @close="selected = null"
                @move="(appointment) => (drawer = { kind: 'move', appointment })"
                @changed="onChanged"
            />
        </AdminDrawer>
    </div>
</template>

<script setup lang="ts">
/* Réservations (maquette Admin-reservations) : liste filtrée, détail à droite. */
import { adminTexts, appointmentPanelTexts, reservationTexts, statusLabels } from '~/data/admin';
import type { AdminAppointment, ReservationList, ReservationPeriod, ReservationTab } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin' });
useSeoMeta({ title: 'Réservations' });

const route = useRoute();
const router = useRouter();
const { session } = useAdmin();
const request = useRequestFetch();


function setQuery(patch: Record<string, string | undefined>) {
    router.replace({ query: { ...route.query, ...patch } });
}

const queryValue = (key: string) => (typeof route.query[key] === 'string' ? route.query[key] as string : '');
const tab = computed(() => (queryValue('onglet') || 'upcoming') as ReservationTab);
const period = computed({
    get: () => (queryValue('periode') || 'week') as ReservationPeriod,
    set: (value) => setQuery({ periode: value === 'week' ? undefined : value, page: undefined }),
});
const staff = computed({ get: () => queryValue('coiffeur'), set: (value) => setQuery({ coiffeur: value || undefined, page: undefined }) });
const service = computed({ get: () => queryValue('prestation'), set: (value) => setQuery({ prestation: value || undefined, page: undefined }) });
const page = computed(() => Number(queryValue('page')) || 1);

/* Recherche : URL mise à jour après une courte pause de frappe */
const search = ref(queryValue('q'));
let timer: ReturnType<typeof setTimeout> | undefined;
watch(search, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => setQuery({ q: value.trim() || undefined, page: undefined }), 300);
});

const periodOptions = Object.entries(reservationTexts.periods).map(([value, label]) => ({ value, label }));
const staffOptions = computed(() => [
    { value: '', label: reservationTexts.allStaff },
    ...(session.value?.staff ?? []).filter((member) => member.bookable).map((member) => ({ value: member.id, label: member.name })),
]);
const serviceOptions = computed(() => [
    { value: '', label: reservationTexts.allServices },
    ...(session.value?.services ?? []).map((item) => ({ value: item.id, label: item.name })),
]);

const { data: list, refresh } = await useAsyncData(
    'admin-reservations',
    () => request<ReservationList>('/api/admin/appointments', {
        query: { tab: tab.value, period: period.value, staff: staff.value, service: service.value, q: queryValue('q'), page: page.value },
    }),
    { watch: [() => route.query] },
);

const subtitle = computed(() => reservationTexts.subtitle(reservationTexts.periods[period.value], list.value?.counts.upcoming ?? 0));

/* Détail : colonne à partir de 1280 px, panneau en dessous */
const wide = ref(true);
onMounted(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    wide.value = media.matches;
    media.addEventListener('change', (event) => (wide.value = event.matches));
});

const selected = ref<AdminAppointment | null>(null);
type Drawer = { kind: 'create' } | { kind: 'move', appointment: AdminAppointment };
const drawer = ref<Drawer | null>(null);
const drawerTitle = useId();

const select = (row: AdminAppointment) => (selected.value = row);

function closeDrawer() {
    if (drawer.value) drawer.value = null;
    else selected.value = null;
}

async function onChanged(appointment: AdminAppointment) {
    selected.value = appointment;
    await refresh();
}

async function onSaved(appointment: AdminAppointment) {
    drawer.value = null;
    selected.value = appointment;
    await refresh();
}
</script>

<style scoped>
.resa {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.resa-new {
    padding: 11px 20px;
}

.resa-grid {
    display: grid;
    flex: 1;
    grid-template-columns: minmax(0, 1fr);
}

.resa-list {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.resa-tabs {
    display: flex;
    gap: 24px;
    padding: 0 20px;
    overflow-x: auto;
    border-bottom: var(--line-soft);
}

.resa-tab {
    flex: none;
    padding: 14px 0;
    border: 0;
    border-bottom: 2px solid transparent;
    background: none;
    font-family: inherit;
    font-size: var(--fs-ui);
    letter-spacing: .04em;
    color: var(--color-text-muted);
    cursor: pointer;
}

.resa-tab[aria-pressed='true'] {
    border-bottom-color: var(--color-accent);
    color: var(--color-text);
}

.resa-tab-count {
    margin-left: 4px;
    font-size: var(--fs-label);
    color: var(--color-text-muted);
}

.resa-filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 10px;
    padding: 16px 20px;
    border-bottom: var(--line-soft);
    background: var(--color-surface);
}

.resa-filter-label {
    margin-right: 6px;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.resa-count {
    margin-left: auto;
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.resa-table-wrap {
    overflow-x: auto;
}

.resa-table {
    width: 100%;
    min-width: 760px;
    border-collapse: collapse;
}

.resa-table th {
    padding: 12px 14px;
    border-bottom: var(--line);
    text-align: left;
    font-size: var(--fs-micro);
    font-weight: var(--fw-regular);
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.resa-table td {
    padding: 15px 14px;
    border-bottom: var(--line-soft);
    font-size: var(--fs-body-s);
    vertical-align: middle;
}

.resa-table tbody tr {
    cursor: pointer;
    transition: background-color var(--transition);
}

.resa-table tbody tr:hover {
    background: var(--color-surface);
}

.resa-table tbody tr.is-selected {
    background: var(--color-selected);
    box-shadow: inset 3px 0 0 var(--color-accent);
}

.resa-table .is-right {
    text-align: right;
}

.resa-date {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-size: var(--fs-body-s);
    text-align: left;
    color: inherit;
    cursor: pointer;
}

.resa-time {
    font-family: var(--font-mono);
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.resa-client,
.resa-staff {
    display: inline-flex;
    align-items: center;
    gap: 10px;
}

.resa-staff {
    gap: 8px;
}

.resa-avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-pill);
    font-size: var(--fs-micro);
    color: var(--ivoire);
}

.resa-dot {
    flex: none;
    width: 8px;
    height: 8px;
    border-radius: var(--radius-pill);
}

.is-cancelled .resa-strike {
    text-decoration: line-through;
    color: var(--color-text-muted);
}

.resa-amount {
    font-family: var(--font-display);
    font-size: 20px;
}

.resa-empty {
    margin: 0;
    padding: 24px 20px;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.resa-aside {
    display: flex;
    flex-direction: column;
    padding: 30px 28px;
    border-left: var(--line-soft);
    background: var(--color-paper);
}

.resa-aside--empty p {
    margin: 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

@media (min-width: 1024px) {
    .resa-tabs {
        gap: 30px;
        padding: 0 34px;
    }

    .resa-filters {
        padding: 16px 34px;
    }
}

@media (min-width: 1280px) {
    .resa-grid {
        grid-template-columns: minmax(0, 1fr) 380px;
    }
}
</style>
