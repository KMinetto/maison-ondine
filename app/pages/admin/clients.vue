<template>
    <div class="cli">
        <AdminHeader :title="clientTexts.title" :subtitle="clientTexts.subtitle(list?.counts.all ?? 0)">
            <AdminSearch v-model="search" :label="clientTexts.search" />
            <BaseButton size="sm" class="cli-new" @click="drawer = { kind: 'create' }">{{ clientTexts.create }}</BaseButton>
        </AdminHeader>

        <div class="cli-grid">
            <div class="cli-list">
                <div class="cli-filters" role="group" :aria-label="adminTexts.filter">
                    <button
                        v-for="(label, key) in clientTexts.filters"
                        :key="key"
                        type="button"
                        class="cli-chip"
                        :aria-pressed="filter === key"
                        @click="setQuery({ filtre: key === 'all' ? undefined : key, page: undefined })"
                    >
                        {{ label }} · {{ list?.counts[key] ?? 0 }}
                    </button>
                </div>

                <div class="cli-table-wrap">
                    <table class="cli-table">
                        <thead>
                            <tr>
                                <th scope="col">{{ clientTexts.columns.customer }}</th>
                                <th scope="col">{{ clientTexts.columns.last }}</th>
                                <th scope="col">{{ clientTexts.columns.next }}</th>
                                <th scope="col">{{ clientTexts.columns.rhythm }}</th>
                                <th scope="col">{{ clientTexts.columns.tag }}</th>
                            </tr>
                        </thead>
                        <tbody>
                            <tr v-for="row in list?.rows ?? []" :key="row.id" :class="{ 'is-selected': selectedId === row.id }" @click="select(row.id)">
                                <td>
                                    <button type="button" class="cli-name" @click.stop="select(row.id)">
                                        <span class="cli-avatar" :style="{ background: row.color }" aria-hidden="true">{{ initialsOf(row.name) }}</span>
                                        {{ row.name }}
                                    </button>
                                </td>
                                <td class="cli-soft">{{ row.lastVisit ? shortDate(row.lastVisit) : '—' }}</td>
                                <td class="cli-soft">{{ row.nextVisit ? dayLabel(row.nextVisit) : row.nextCancelled ? clientTexts.cancelled : '—' }}</td>
                                <td class="cli-soft">{{ row.rhythmWeeks ? clientTexts.rhythm(row.rhythmWeeks) : '—' }}</td>
                                <td>
                                    <StatusBadge v-if="row.tags[0]" :tone="clientTexts.tags[row.tags[0]].tone" class="cli-tag">{{ clientTexts.tags[row.tags[0]].label }}</StatusBadge>
                                </td>
                            </tr>
                        </tbody>
                    </table>
                    <p v-if="list && !list.rows.length" class="cli-empty">{{ clientTexts.empty }}</p>
                </div>

                <AdminPager v-if="list" :page="list.page" :page-size="list.pageSize" :total="list.total" @update:page="(value) => setQuery({ page: value > 1 ? String(value) : undefined })">
                    <label class="cli-sort">
                        {{ clientTexts.sortLabel }} :
                        <select v-model="sort" class="cli-sort-select">
                            <option v-for="(label, key) in clientTexts.sorts" :key="key" :value="key">{{ label }}</option>
                        </select>
                    </label>
                </AdminPager>
            </div>

            <aside v-if="wide" class="cli-aside" :aria-label="clientRecordTexts.overline">
                <ClientRecord v-if="client" :client="client" @book="openBooking" @changed="refreshList" />
                <p v-else class="cli-hint">{{ clientTexts.hint }}</p>
            </aside>
        </div>

        <AdminDrawer :open="drawer !== null || (!wide && client !== null)" :labelledby="drawerTitle" @close="closeDrawer">
            <AppointmentForm v-if="drawer?.kind === 'book'" :title-id="drawerTitle" :customer="drawer.customer" @saved="drawer = null" @cancel="drawer = null" />
            <form v-else-if="drawer?.kind === 'create'" class="cli-form" novalidate @submit.prevent="createClient">
                <h2 :id="drawerTitle" class="cli-form-title">{{ newClientTexts.title }}</h2>
                <div class="cli-form-grid">
                    <FormField v-model="draft.firstName" :label="appointmentFormTexts.firstName" required />
                    <FormField v-model="draft.lastName" :label="appointmentFormTexts.lastName" />
                    <FormField v-model="draft.email" class="cli-span" :label="appointmentFormTexts.email" type="email" required />
                    <FormField v-model="draft.phone" class="cli-span" :label="appointmentFormTexts.phone" type="tel" optional />
                </div>
                <p v-if="formError" class="cli-error" role="alert">{{ formError }}</p>
                <div class="cli-form-actions">
                    <BaseButton type="submit" size="sm">{{ newClientTexts.submit }}</BaseButton>
                    <BaseButton variant="outline" size="sm" @click="drawer = null">{{ appointmentFormTexts.cancel }}</BaseButton>
                </div>
            </form>
            <ClientRecord v-else-if="client" :client="client" closable :title-id="drawerTitle" @close="setQuery({ client: undefined })" @book="openBooking" @changed="refreshList" />
        </AdminDrawer>
    </div>
</template>

<script setup lang="ts">
/* Clients (maquette Admin-clients) : liste filtrée et fiche à droite. */
import { adminTexts, appointmentFormTexts, clientRecordTexts, clientTexts, newClientTexts } from '~/data/admin';
import type { AdminCustomer, CustomerList } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin', roles: ['owner'] });
useSeoMeta({ title: 'Clients' });

const route = useRoute();
const router = useRouter();
const request = useRequestFetch();

function setQuery(patch: Record<string, string | undefined>) {
    router.replace({ query: { ...route.query, ...patch } });
}
const queryValue = (key: string) => (typeof route.query[key] === 'string' ? route.query[key] as string : '');

type FilterKey = keyof typeof clientTexts.filters;
const filter = computed(() => (queryValue('filtre') || 'all') as FilterKey);
const sort = computed({
    get: () => queryValue('tri') || 'last',
    set: (value) => setQuery({ tri: value === 'last' ? undefined : value, page: undefined }),
});
const selectedId = computed(() => queryValue('client') || null);

const search = ref(queryValue('q'));
let timer: ReturnType<typeof setTimeout> | undefined;
watch(search, (value) => {
    clearTimeout(timer);
    timer = setTimeout(() => setQuery({ q: value.trim() || undefined, page: undefined }), 300);
});

const { data: list, refresh: refreshList } = await useAsyncData(
    'admin-clients',
    () => request<CustomerList>('/api/admin/customers', {
        query: { filter: filter.value, sort: sort.value, q: queryValue('q'), page: Number(queryValue('page')) || 1 },
    }),
    { watch: [() => [route.query.filtre, route.query.tri, route.query.q, route.query.page]] },
);

const { data: client } = await useAsyncData(
    'admin-client',
    () => (selectedId.value ? request<AdminCustomer>(`/api/admin/customers/${selectedId.value}`) : Promise.resolve(null)),
    { watch: [selectedId] },
);

const select = (id: string) => setQuery({ client: id });
const shortDate = (day: string) => dateShort(day).replace(/ \d{4}$/, '');

const wide = ref(true);
onMounted(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    wide.value = media.matches;
    media.addEventListener('change', (event) => (wide.value = event.matches));
});

type Drawer = { kind: 'create' } | { kind: 'book', customer: AdminCustomer };
const drawer = ref<Drawer | null>(null);
const drawerTitle = useId();

const openBooking = (customer: AdminCustomer) => (drawer.value = { kind: 'book', customer });

function closeDrawer() {
    if (drawer.value) drawer.value = null;
    else setQuery({ client: undefined });
}

/* Nouveau client */
const draft = reactive({ firstName: '', lastName: '', email: '', phone: '' });
const formError = ref('');

async function createClient() {
    formError.value = '';
    if (!draft.firstName.trim() || !/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(draft.email.trim())) {
        formError.value = newClientTexts.invalid;
        return;
    }
    try {
        const { id } = await $fetch<{ id: string }>('/api/admin/customers', { method: 'POST', body: { ...draft } });
        Object.assign(draft, { firstName: '', lastName: '', email: '', phone: '' });
        drawer.value = null;
        await refreshList();
        select(id);
    } catch (error) {
        formError.value = (error as { statusCode?: number }).statusCode === 409 ? newClientTexts.exists : newClientTexts.invalid;
    }
}
</script>

<style scoped>
.cli {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.cli-new {
    padding: 11px 20px;
}

.cli-grid {
    display: grid;
    flex: 1;
    grid-template-columns: minmax(0, 1fr);
}

.cli-list {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.cli-filters {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    padding: 16px 20px;
    border-bottom: var(--line-soft);
    background: var(--color-surface);
}

.cli-chip {
    padding: 8px 16px;
    border: 1px solid var(--lin-fonce);
    border-radius: var(--radius-pill);
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-small);
    letter-spacing: .06em;
    color: var(--color-text-soft);
    cursor: pointer;
    transition: background-color var(--transition), color var(--transition), border-color var(--transition);
}

.cli-chip:hover {
    border-color: var(--encre);
}

.cli-chip[aria-pressed='true'] {
    border-color: var(--encre);
    background: var(--encre);
    color: var(--ivoire);
}

.cli-table-wrap {
    overflow-x: auto;
}

.cli-table {
    width: 100%;
    min-width: 640px;
    border-collapse: collapse;
}

.cli-table th {
    padding: 12px 14px;
    border-bottom: var(--line);
    text-align: left;
    font-size: var(--fs-micro);
    font-weight: var(--fw-regular);
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.cli-table td {
    padding: 15px 14px;
    border-bottom: var(--line-soft);
    font-size: var(--fs-body-s);
    vertical-align: middle;
}

.cli-table tbody tr {
    cursor: pointer;
    transition: background-color var(--transition);
}

.cli-table tbody tr:hover {
    background: var(--color-surface);
}

.cli-table tbody tr.is-selected {
    background: var(--color-selected);
    box-shadow: inset 3px 0 0 var(--color-accent);
}

.cli-name {
    display: inline-flex;
    align-items: center;
    gap: 11px;
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    font-size: var(--fs-body-s);
    color: inherit;
    cursor: pointer;
}

.cli-avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 30px;
    height: 30px;
    border-radius: var(--radius-pill);
    font-size: var(--fs-label);
    color: var(--ivoire);
}

.cli-soft {
    color: var(--color-text-soft);
}

.cli-tag {
    padding: 3px 10px;
    font-size: var(--fs-label);
}

.cli-empty,
.cli-hint {
    margin: 0;
    padding: 24px 20px;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.cli-hint {
    padding: 0;
}

.cli-sort {
    margin-right: 8px;
}

.cli-sort-select {
    padding: 4px 6px;
    border: 0;
    background: transparent;
    font-family: inherit;
    font-size: var(--fs-ui);
    color: var(--color-text);
    cursor: pointer;
}

.cli-aside {
    display: flex;
    flex-direction: column;
    padding: 30px 28px;
    border-left: var(--line-soft);
    background: var(--color-paper);
}

.cli-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.cli-form-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
}

.cli-form-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.cli-span {
    grid-column: span 2;
}

.cli-error {
    margin: 0;
    padding: 12px 14px;
    border-radius: var(--radius-button);
    background: var(--terre-cuite-clair);
    font-size: var(--fs-body-s);
    color: var(--terre-cuite-fonce);
}

.cli-form-actions {
    display: flex;
    gap: 10px;
}

@media (min-width: 1024px) {
    .cli-filters {
        padding: 16px 34px;
    }
}

@media (min-width: 1280px) {
    .cli-grid {
        grid-template-columns: minmax(0, 1fr) 400px;
    }
}
</style>
