<template>
    <section ref="root" class="method" :aria-labelledby="titleId">
        <div class="method-head" data-animate>
            <p class="overline">{{ overline }}</p>
            <h2 :id="titleId" class="method-title">{{ title }}</h2>
        </div>
        <ol class="method-steps">
            <li v-for="step in steps" :key="step.number" class="method-step" data-animate>
                <span class="method-number" aria-hidden="true">{{ step.number }}</span>
                <h3 class="method-step-title">{{ step.title }}</h3>
                <p class="method-text">{{ step.text }}</p>
            </li>
        </ol>
    </section>
</template>

<script setup lang="ts">
defineProps<{
    overline: string
    title: string
    steps: { number: string, title: string, text: string }[]
}>();

const titleId = useId();
const root = ref<HTMLElement | null>(null);
useSectionAnimation(root);

</script>

<style scoped>
.method {
    border-top: var(--line-soft);
    border-bottom: var(--line-soft);
    background-color: var(--color-surface);
}

.method-head {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 48px 22px 28px;
}

.method-title {
    font-size: 34px;
    line-height: 1.08;
}

.method-steps {
    display: grid;
    grid-template-columns: 1fr;
    border-top: var(--line-soft);
}

.method-step {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 32px 22px;
    border-bottom: var(--line-soft);
}

.method-step:last-child {
    border-bottom: 0;
}

.method-number {
    font-family: var(--font-display);
    font-size: 15px;
    letter-spacing: .2em;
    color: var(--color-accent);
}

.method-step-title {
    font-size: 28px;
    line-height: 1.12;
}

.method-text {
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

@media (min-width: 1024px) {
    .method-head {
        padding: 72px var(--gutter) 40px;
    }

    .method-title {
        font-size: 44px;
    }

    .method-steps {
        grid-template-columns: repeat(3, minmax(0, 1fr));
    }

    .method-step {
        padding: 48px 44px;
        border-bottom: 0;
        border-right: var(--line-soft);
    }

    .method-step:first-child {
        padding-left: var(--gutter);
    }

    .method-step:last-child {
        border-right: 0;
    }

    .method-step-title {
        font-size: 32px;
    }
}
</style>
