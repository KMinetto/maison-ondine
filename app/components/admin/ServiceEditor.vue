<template>
    <form class="edit" novalidate @submit.prevent="save">
        <div class="edit-head">
            <div class="edit-titles">
                <p class="overline edit-overline">{{ service ? texts.editOverline : texts.createOverline }}</p>
                <h2 :id="titleId" class="edit-title">{{ form.name || texts.createOverline }}</h2>
            </div>
            <button v-if="closable" type="button" class="edit-close" :aria-label="adminTexts.close" @click="emit('close')">✕</button>
        </div>

        <ImagePlaceholder class="edit-photo" :label="texts.photo" />

        <FormField v-model="form.name" class="edit-field" :label="texts.name" required />
        <SelectField v-model="form.categoryId" :label="texts.category" :options="categoryOptions" required />
        <FormField v-model="form.detail" :label="texts.detail" multiline :rows="2" />
        <div class="edit-grid">
            <SelectField v-model="form.duration" :label="texts.duration" :options="durationOptions" />
            <FormField v-model="form.price" class="edit-field" :label="texts.price" inputmode="decimal" :hint="texts.priceHint" />
        </div>
        <CheckField v-model="form.priceFrom" :label="texts.priceFrom" />

        <fieldset class="edit-staff">
            <legend class="edit-label">{{ texts.staff }}</legend>
            <div class="edit-staff-list">
                <CheckField v-for="member in stylists" :key="member.id" :model-value="form.staffIds.includes(member.id)" :label="member.name" @update:model-value="(on) => toggleStaff(member.id, on)" />
            </div>
        </fieldset>

        <SwitchField v-model="form.bookableOnline" class="edit-online" :label="texts.online" />

        <p v-if="message" class="edit-message" role="status">{{ message }}</p>

        <div class="edit-actions">
            <BaseButton type="submit" size="sm" class="edit-save" :disabled="busy">{{ texts.save }}</BaseButton>
            <BaseButton v-if="service" variant="outline" size="sm" :disabled="busy" @click="toggleArchive">{{ service.archived ? texts.unarchive : texts.archive }}</BaseButton>
        </div>
    </form>
</template>

<script setup lang="ts">
/* Modification d'une prestation (maquette Admin-prestations, « ServiceRow » en mode édition). */
import { adminTexts, serviceAdminTexts as texts } from '~/data/admin';
import type { AdminCategory, AdminService } from '~/composables/useAdmin';

const props = defineProps<{
    service: AdminService | null
    categories: AdminCategory[]
    closable?: boolean
    titleId?: string
}>();
const emit = defineEmits<{ close: [], saved: [string] }>();

const { session } = useAdmin();

const empty = () => ({
    name: '',
    categoryId: props.categories[0]?.id ?? '',
    detail: '',
    duration: '60',
    price: '',
    priceFrom: false,
    bookableOnline: true,
    staffIds: [] as string[],
});
const fromService = (service: AdminService) => ({
    name: service.name,
    categoryId: service.categoryId,
    detail: service.detail,
    duration: String(service.duration),
    price: service.price === null ? '' : String(service.price),
    priceFrom: service.priceFrom,
    bookableOnline: service.bookableOnline,
    staffIds: [...service.staffIds],
});

const form = reactive(props.service ? fromService(props.service) : empty());
const busy = ref(false);
const message = ref('');

watch(() => props.service, (service, previous) => {
    Object.assign(form, service ? fromService(service) : empty());
    // Même prestation rechargée après enregistrement : on garde le message
    if (service?.id !== previous?.id) message.value = '';
});

const stylists = computed(() => (session.value?.staff ?? []).filter((member) => member.bookable));
const categoryOptions = computed(() => props.categories.map((category) => ({ value: category.id, label: category.title })));
const durationOptions = computed(() => {
    const options = [];
    for (let minutes = 15; minutes <= 300; minutes += 15) options.push({ value: String(minutes), label: formatDuration(minutes) });
    if (!options.some((option) => option.value === form.duration)) options.push({ value: form.duration, label: formatDuration(Number(form.duration)) });
    return options;
});

function toggleStaff(id: string, on: boolean) {
    form.staffIds = on ? [...form.staffIds, id] : form.staffIds.filter((value) => value !== id);
}

async function save() {
    message.value = '';
    const price = form.price.trim().replace(',', '.');
    if (!form.name.trim() || (price && !Number.isFinite(Number(price)))) {
        message.value = texts.invalid;
        return;
    }
    busy.value = true;
    try {
        const body = { ...form, duration: Number(form.duration), price: price ? Number(price) : null };
        if (props.service) {
            await $fetch(`/api/admin/services/${props.service.id}`, { method: 'PATCH', body });
            emit('saved', props.service.id);
        } else {
            const { id } = await $fetch<{ id: string }>('/api/admin/services', { method: 'POST', body });
            emit('saved', id);
        }
        message.value = texts.saved;
    } catch {
        message.value = texts.invalid;
    } finally {
        busy.value = false;
    }
}

async function toggleArchive() {
    if (!props.service) return;
    if (!props.service.archived && !window.confirm(texts.archiveConfirm(props.service.name))) return;
    busy.value = true;
    try {
        await $fetch(`/api/admin/services/${props.service.id}`, { method: 'PATCH', body: { archived: !props.service.archived } });
        emit('saved', props.service.id);
    } catch {
        message.value = adminTexts.error;
    } finally {
        busy.value = false;
    }
}
</script>

<style scoped>
.edit {
    display: flex;
    flex: 1;
    flex-direction: column;
    gap: 18px;
}

.edit-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 12px;
}

.edit-titles {
    display: flex;
    flex-direction: column;
    gap: 6px;
}

.edit-overline {
    margin: 0;
}

.edit-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 30px;
    font-weight: var(--fw-regular);
    line-height: 1.08;
}

.edit-close {
    padding: 4px;
    border: 0;
    background: transparent;
    font-size: 18px;
    color: var(--color-text-muted);
    cursor: pointer;
}

.edit-photo {
    height: 120px;
    border-radius: var(--radius-button);
}

.edit-field :deep(.field-control) {
    background: var(--color-bg);
}

.edit-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
}

.edit-staff {
    display: flex;
    flex-direction: column;
    gap: 10px;
    margin: 0;
    padding: 16px 0 0;
    border: 0;
    border-top: var(--line);
}

.edit-label {
    float: left;
    width: 100%;
    margin-bottom: 10px;
    padding: 0;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.edit-staff-list {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 16px;
}

.edit-online {
    padding: 16px 0 0;
}

.edit-online :deep(.switch-label) {
    font-size: var(--fs-body-s);
}

.edit-message {
    margin: 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

.edit-actions {
    display: flex;
    gap: 10px;
    margin-top: auto;
}

.edit-save {
    flex: 1;
}
</style>
