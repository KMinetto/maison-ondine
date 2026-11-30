<template>
    <div class="team">
        <AdminHeader :title="texts.title" :subtitle="texts.subtitle(members?.length ?? 0, present)">
            <BaseButton size="sm" class="team-new" @click="creating = true">{{ texts.create }}</BaseButton>
        </AdminHeader>

        <div class="team-grid">
            <ul class="team-list">
                <li v-for="member in members ?? []" :key="member.id">
                    <button type="button" class="team-member" :aria-pressed="selectedId === member.id" @click="select(member.id)">
                        <span class="team-avatar" :style="{ background: member.color }" aria-hidden="true">{{ initialsOf(member.fullName ?? member.name) }}</span>
                        <span class="team-titles">
                            <span class="team-name">{{ member.fullName ?? member.name }}</span>
                            <span class="team-role">{{ member.role }}</span>
                        </span>
                        <span class="team-hours">{{ member.todayHours ?? texts.off }}</span>
                    </button>
                </li>
            </ul>

            <div v-if="wide" class="team-editor">
                <ScheduleEditor v-if="selected" :member="selected" @changed="onChanged" />
                <p v-else class="team-hint">{{ texts.hint }}</p>
            </div>
        </div>

        <AdminDrawer :open="creating || (!wide && selected !== null)" :labelledby="drawerTitle" @close="closeDrawer">
            <form v-if="creating" class="team-form" novalidate @submit.prevent="createMember">
                <h2 :id="drawerTitle" class="team-form-title">{{ texts.newTitle }}</h2>
                <FormField v-model="draft.name" :label="texts.newName" required />
                <FormField v-model="draft.role" :label="texts.newRole" />
                <p class="team-form-note">{{ texts.newNote }}</p>
                <p v-if="formError" class="team-form-error" role="alert">{{ formError }}</p>
                <div class="team-form-actions">
                    <BaseButton type="submit" size="sm">{{ texts.newSubmit }}</BaseButton>
                    <BaseButton variant="outline" size="sm" @click="creating = false">{{ appointmentFormTexts.cancel }}</BaseButton>
                </div>
            </form>
            <ScheduleEditor v-else-if="selected" :member="selected" closable :title-id="drawerTitle" @close="selectedId = null" @changed="onChanged" />
        </AdminDrawer>
    </div>
</template>

<script setup lang="ts">
/* Équipe (maquette Admin-equipe) : liste des membres, horaires et absences à droite. */
import { adminTexts, appointmentFormTexts, teamAdminTexts as texts } from '~/data/admin';
import type { AdminMember } from '~/composables/useAdmin';

definePageMeta({ layout: 'admin', middleware: 'admin', roles: ['owner'] });
useSeoMeta({ title: 'Équipe' });

const request = useRequestFetch();
const { loadSession } = useAdmin();
const { data: members, refresh } = await useAsyncData('admin-staff', () => request<AdminMember[]>('/api/admin/staff'));

const selectedId = ref<string | null>(members.value?.[0]?.id ?? null);
const selected = computed(() => members.value?.find((member) => member.id === selectedId.value) ?? null);
const present = computed(() => (members.value ?? []).filter((member) => member.todayHours).length);

const wide = ref(true);
onMounted(() => {
    const media = window.matchMedia('(min-width: 1024px)');
    wide.value = media.matches;
    media.addEventListener('change', (event) => (wide.value = event.matches));
});
const drawerTitle = useId();

const select = (id: string) => (selectedId.value = id);

async function onChanged() {
    await refresh();
    await loadSession(true);
}

const creating = ref(false);
const draft = reactive({ name: '', role: '' });
const formError = ref('');

function closeDrawer() {
    if (creating.value) creating.value = false;
    else selectedId.value = null;
}

async function createMember() {
    formError.value = '';
    if (!draft.name.trim()) {
        formError.value = appointmentFormTexts.errors.invalid;
        return;
    }
    try {
        const { id } = await $fetch<{ id: string }>('/api/admin/staff', { method: 'POST', body: { ...draft } });
        Object.assign(draft, { name: '', role: '' });
        creating.value = false;
        await onChanged();
        selectedId.value = id;
    } catch {
        formError.value = adminTexts.error;
    }
}
</script>

<style scoped>
.team {
    display: flex;
    flex: 1;
    flex-direction: column;
}

.team-new {
    padding: 11px 20px;
}

.team-grid {
    display: grid;
    flex: 1;
    grid-template-columns: minmax(0, 1fr);
}

.team-list {
    margin: 0;
    padding: 0;
    list-style: none;
}

.team-member {
    display: flex;
    align-items: center;
    gap: 14px;
    width: 100%;
    padding: 18px 24px;
    border: 0;
    border-bottom: var(--line-soft);
    background: none;
    font-family: inherit;
    text-align: left;
    color: inherit;
    cursor: pointer;
    transition: background-color var(--transition);
}

.team-member:hover {
    background: var(--color-surface);
}

.team-member[aria-pressed='true'] {
    background: var(--color-selected);
    box-shadow: inset 3px 0 0 var(--color-accent);
}

.team-avatar {
    display: flex;
    flex: none;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    border-radius: var(--radius-pill);
    font-size: var(--fs-body-s);
    color: var(--ivoire);
}

.team-titles {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 2px;
}

.team-name {
    font-family: var(--font-display);
    font-size: 22px;
    line-height: 1.1;
}

.team-role,
.team-hours {
    font-size: var(--fs-small);
    color: var(--color-text-muted);
}

.team-editor {
    padding: 30px 34px;
}

.team-hint {
    margin: 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.team-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.team-form-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
}

.team-form-note {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.5;
    color: var(--color-text-muted);
}

.team-form-error {
    margin: 0;
    font-size: var(--fs-body-s);
    color: var(--terre-cuite-fonce);
}

.team-form-actions {
    display: flex;
    gap: 10px;
}

@media (min-width: 1024px) {
    .team-grid {
        grid-template-columns: 340px minmax(0, 1fr);
    }

    .team-list {
        border-right: var(--line-soft);
    }
}
</style>
