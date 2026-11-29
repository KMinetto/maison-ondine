<template>
    <section ref="root" class="stats" aria-label="La maison en chiffres">
        <dl class="stats-list">
            <div v-for="stat in stats" :key="stat.value" class="stat" data-animate>
                <dt class="stat-label">{{ stat.label }}</dt>
                <dd class="stat-value">{{ stat.value }}</dd>
            </div>
        </dl>
    </section>
</template>

<script setup lang="ts">
defineProps<{
    stats: { value: string, label: string }[]
}>();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.stats {
    border-bottom: var(--line-soft);
    background-color: var(--color-surface);
}

.stats-list {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
}

.stat {
    display: flex;
    flex-direction: column-reverse;
    justify-content: flex-end;
    gap: 6px;
    padding: 28px 22px;
    border-bottom: var(--line-soft);
}

.stat:nth-child(odd) {
    border-right: var(--line-soft);
}

.stat-value {
    font-family: var(--font-display);
    font-size: 44px;
    line-height: 1;
}

.stat-label {
    font-size: var(--fs-body-s);
    line-height: 1.5;
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .stats-list {
        grid-template-columns: repeat(4, minmax(0, 1fr));
    }

    .stat {
        padding: 44px 40px;
        border-bottom: 0;
        border-right: var(--line-soft);
    }

    .stat:first-child {
        padding-left: var(--gutter);
    }

    .stat-value {
        font-size: 60px;
    }
}
</style>
