<template>
    <div class="pager">
        <span>{{ total ? adminTexts.range(from, to, total) : adminTexts.results(0) }}</span>
        <span class="pager-buttons">
            <slot />
            <BaseButton variant="outline" size="sm" class="pager-button" :disabled="page <= 1" @click="emit('update:page', page - 1)">{{ adminTexts.previous }}</BaseButton>
            <BaseButton variant="outline" size="sm" class="pager-button" :disabled="to >= total" @click="emit('update:page', page + 1)">{{ adminTexts.next }}</BaseButton>
        </span>
    </div>
</template>

<script setup lang="ts">
import { adminTexts } from '~/data/admin';

const props = defineProps<{ page: number, pageSize: number, total: number }>();
const emit = defineEmits<{ 'update:page': [number] }>();

const from = computed(() => (props.page - 1) * props.pageSize + 1);
const to = computed(() => Math.min(props.total, props.page * props.pageSize));
</script>

<style scoped>
.pager {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding: 18px 20px;
    border-top: var(--line-soft);
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.pager-buttons {
    display: flex;
    align-items: center;
    gap: 8px;
}

.pager-button {
    padding: 8px 14px;
    font-size: var(--fs-label);
}

@media (min-width: 1024px) {
    .pager {
        padding: 18px 34px;
    }
}
</style>
