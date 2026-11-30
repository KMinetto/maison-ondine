<template>
    <div class="svc">
        <AdminHeader :title="texts.title" :subtitle="texts.subtitle(totals.count, totals.online)">
            <BaseButton size="sm" class="svc-new" @click="openCreate">{{ texts.create }}</BaseButton>
        </AdminHeader>

        <div class="svc-grid">
            <div class="svc-list">
                <div class="svc-row svc-row--head" aria-hidden="true">
                    <span />
                    <span>{{ texts.columns.service }}</span>
                    <span>{{ texts.columns.duration }}</span>
                    <span class="is-right">{{ texts.columns.price }}</span>
                    <span>{{ texts.columns.team }}</span>
                    <span>{{ texts.columns.online }}</span>
                </div>

                <section v-for="category in categories ?? []" :key="category.id" class="svc-category" :aria-labelledby="`cat-${category.id}`">
                    <div class="svc-category-head">
                        <h2 :id="`cat-${category.id}`" class="svc-category-title">{{ category.title }}</h2>
                        <span class="svc-category-count">{{ texts.count(category.services.filter((item) => !item.archived).length) }}</span>
                    </div>
                    <ol class="svc-items">
                        <li
                            v-for="item in category.services"
                            :key="item.id"
                            class="svc-row"
                            :class="{ 'is-selected': selectedId === item.id, 'is-archived': item.archived, 'is-dragging': dragging === item.id }"
                            :draggable="!item.archived"
                            @dragstart="dragging = item.id"
                            @dragend="dragging = null"
                            @dragover.prevent
                            @drop="drop(category, item.id)"
                            @click="select(item.id)"
                        >
                            <button
                                type="button"
                                class="svc-handle"
                                :aria-label="texts.handle(item.name)"
                                :disabled="item.archived"
                                @click.stop
                                @keydown.up.prevent="nudge(category, item.id, -1)"
                                @keydown.down.prevent="nudge(category, item.id, 1)"
                            >⋮⋮</button>
                            <button type="button" class="svc-name" @click.stop="select(item.id)">
                                <span class="svc-title">{{ item.name }}</span>
                                <span class="svc-detail">{{ item.archived ? texts.archived : item.detail }}</span>
                            </button>
                            <span class="svc-duration">{{ formatDuration(item.duration) }}</span>
                            <span class="svc-price">{{ formatServicePrice(item) }}</span>
                            <span class="svc-team" role="img" :aria-label="texts.team(item.staffIds.map((id) => staffById(id)?.name).join(', '))">
                                <span v-for="id in item.staffIds" :key="id" class="svc-dot" :style="{ background: staffById(id)?.color }" />
                            </span>
                            <span class="svc-online" @click.stop>
                                <ToggleSwitch
                                    :model-value="item.bookableOnline"
                                    :disabled="item.archived"
                                    :aria-label="texts.onlineLabel(item.name)"
                                    @update:model-value="(value) => toggleOnline(item, value)"
                                />
                            </span>
                        </li>
                    </ol>
                </section>
                <p class="sr-only" role="status">{{ announcement }}</p>
            </div>

            <aside v-if="wide" class="svc-aside" :aria-label="texts.editOverline">
                <ServiceEditor v-if="editing" :service="selected" :categories="categories ?? []" @saved="onSaved" />
                <p v-else class="svc-hint">{{ texts.hint }}</p>
            </aside>
        </div>

        <AdminDrawer :open="!wide && editing" :labelledby="drawerTitle" @close="closeEditor">
            <ServiceEditor v-if="editing" :service="selected" :categories="categories ?? []" closable :title-id="drawerTitle" @close="closeEditor" @saved="onSaved" />
        </AdminDrawer>
    </div>
</template>

<script setup lang="ts">
/* Prestations (maquette Admin-prestations) : liste par catégorie, ordre réglable, édition à droite. */
import { serviceAdminTexts as texts } from '~/data/admin';
import type { AdminCategory, AdminService } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin', roles: ['owner'] });
useSeoMeta({ title: 'Prestations' });

const request = useRequestFetch();
const { staffById, loadSession } = useAdmin();

const { data: categories, refresh } = await useAsyncData('admin-services', () => request<AdminCategory[]>('/api/admin/services'));

const selectedId = ref<string | null>(null);
const creating = ref(false);
const editing = computed(() => creating.value || selectedId.value !== null);
const selected = computed<AdminService | null>(() => (categories.value ?? []).flatMap((category) => category.services).find((item) => item.id === selectedId.value) ?? null);

const totals = computed(() => {
    const active = (categories.value ?? []).flatMap((category) => category.services).filter((item) => !item.archived);
    return { count: active.length, online: active.filter((item) => item.bookableOnline).length };
});

const wide = ref(true);
onMounted(() => {
    const media = window.matchMedia('(min-width: 1280px)');
    wide.value = media.matches;
    media.addEventListener('change', (event) => (wide.value = event.matches));
});
const drawerTitle = useId();

function select(id: string) {
    creating.value = false;
    selectedId.value = id;
}

function openCreate() {
    selectedId.value = null;
    creating.value = true;
}

function closeEditor() {
    selectedId.value = null;
    creating.value = false;
}

async function onSaved(id: string) {
    await refresh();
    await loadSession(true);
    creating.value = false;
    selectedId.value = id;
}

async function toggleOnline(item: AdminService, value: boolean) {
    item.bookableOnline = value;
    try {
        await $fetch(`/api/admin/services/${item.id}`, { method: 'PATCH', body: { bookableOnline: value } });
    } catch {
        item.bookableOnline = !value;
    }
}

/* Ordre : glisser-déposer, ou flèches haut/bas sur la poignée */
const dragging = ref<string | null>(null);
const announcement = ref('');

async function saveOrder(category: AdminCategory, ids: string[]) {
    category.services.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
    await $fetch('/api/admin/services/order', { method: 'POST', body: { ids } }).catch(() => refresh());
}

function reorder(category: AdminCategory, id: string, target: number) {
    const ids = category.services.map((item) => item.id).filter((value) => value !== id);
    ids.splice(Math.max(0, Math.min(target, ids.length)), 0, id);
    return ids;
}

async function nudge(category: AdminCategory, id: string, direction: number) {
    const index = category.services.findIndex((item) => item.id === id);
    const target = index + direction;
    if (target < 0 || target >= category.services.length) return;
    await saveOrder(category, reorder(category, id, target));
    const name = category.services[target]?.name ?? '';
    announcement.value = texts.moved(name, target + 1);
    nextTick(() => document.querySelectorAll<HTMLButtonElement>(`[aria-label="${CSS.escape(texts.handle(name))}"]`)[0]?.focus());
}

async function drop(category: AdminCategory, targetId: string) {
    const id = dragging.value;
    dragging.value = null;
    if (!id || id === targetId || !category.services.some((item) => item.id === id)) return;
    await saveOrder(category, reorder(category, id, category.services.findIndex((item) => item.id === targetId)));
}
</script>

<style scoped>
.svc {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.svc-new {
    padding: 11px 20px;
}

.svc-grid {
    display: grid;
    flex: 1;
    grid-template-columns: minmax(0, 1fr);
}

.svc-list {
    display: flex;
    flex-direction: column;
    min-width: 0;
    padding-bottom: 24px;
    overflow-x: auto;
}

.svc-row {
    display: grid;
    grid-template-columns: 24px minmax(200px, 1fr) 80px 100px 70px 56px;
    gap: 16px;
    align-items: center;
    min-width: 640px;
    padding: 16px 20px;
    border-top: var(--line-soft);
    cursor: pointer;
    transition: background-color var(--transition);
}

.svc-row:hover {
    background: var(--color-surface);
}

.svc-row.is-selected {
    background: var(--color-selected);
    box-shadow: inset 3px 0 0 var(--color-accent);
}

.svc-row.is-archived {
    opacity: .55;
}

.svc-row.is-dragging {
    opacity: .4;
}

.svc-row--head {
    padding-top: 12px;
    padding-bottom: 12px;
    border-top: 0;
    border-bottom: var(--line);
    font-size: var(--fs-micro);
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    cursor: default;
}

.svc-row--head:hover {
    background: none;
}

.is-right {
    text-align: right;
}

.svc-category-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    min-width: 640px;
    padding: 26px 20px 6px;
}

.svc-category-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 26px;
    font-weight: var(--fw-regular);
    line-height: 1.12;
}

.svc-category-count {
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.svc-items {
    margin: 0;
    padding: 0;
    list-style: none;
}

.svc-handle {
    padding: 0;
    border: 0;
    background: none;
    font-size: var(--fs-body-s);
    letter-spacing: -2px;
    color: var(--gres-deco);
    cursor: grab;
}

.svc-handle:disabled {
    cursor: default;
}

.svc-name {
    display: flex;
    flex-direction: column;
    gap: 3px;
    padding: 0;
    border: 0;
    background: none;
    font-family: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
}

.svc-title {
    font-family: var(--font-display);
    font-size: 21px;
    line-height: 1.1;
}

.svc-detail {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.svc-duration {
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

.svc-price {
    font-family: var(--font-display);
    font-size: 20px;
    text-align: right;
}

.svc-team {
    display: flex;
    gap: 4px;
}

.svc-dot {
    width: 10px;
    height: 10px;
    border-radius: var(--radius-pill);
}

.svc-aside {
    display: flex;
    flex-direction: column;
    padding: 30px 28px;
    border-left: var(--line-soft);
    background: var(--color-paper);
}

.svc-hint {
    margin: 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

@media (min-width: 1024px) {
    .svc-row,
    .svc-category-head {
        padding-inline: 34px;
    }
}

@media (min-width: 1280px) {
    .svc-grid {
        grid-template-columns: minmax(0, 1fr) 400px;
    }
}
</style>
