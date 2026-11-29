<template>
    <section ref="root" class="faq" :aria-labelledby="titleId">
        <h2 :id="titleId" class="faq-title" data-animate>{{ title }}</h2>
        <div class="faq-list" data-animate>
            <details v-for="(item, index) in items" :key="item.question" class="faq-item" :open="index === 0">
                <summary class="faq-question">
                    {{ item.question }}
                    <span class="faq-sign" aria-hidden="true" />
                </summary>
                <p class="faq-answer">{{ item.answer }}</p>
            </details>
        </div>
    </section>
</template>

<script setup lang="ts">
withDefaults(
    defineProps<{
        items: { question: string, answer: string }[]
        title?: string
    }>(),
    { title: 'Questions fréquentes' },
);

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.faq {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    padding: 48px 22px;
}

.faq-title {
    font-size: 34px;
    line-height: 1.08;
}

.faq-list {
    border-bottom: var(--line);
}

.faq-item {
    padding: 22px 0;
    border-top: var(--line);
}

.faq-question {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 20px;
    list-style: none;
    font-family: var(--font-display);
    font-size: 21px;
    line-height: 1.25;
    cursor: pointer;
}

.faq-question::-webkit-details-marker {
    display: none;
}

.faq-sign::before {
    content: '+';
    font-family: var(--font-text);
    font-size: 20px;
    color: var(--color-accent);
}

.faq-item[open] .faq-sign::before {
    content: '–';
}

.faq-answer {
    max-width: 760px;
    padding-top: 12px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
}

@media (min-width: 1024px) {
    .faq {
        grid-template-columns: .7fr 1.3fr;
        gap: 72px;
        padding: 88px var(--gutter);
    }

    .faq-title {
        font-size: 44px;
    }

    .faq-question {
        font-size: 24px;
    }
}
</style>
