<template>
    <NuxtLink v-if="to" :to="to" :class="classes">
        <slot />
    </NuxtLink>
    <a v-else-if="href" :href="href" :class="classes">
        <slot />
    </a>
    <button v-else :type="type" :disabled="disabled" :class="classes">
        <slot />
    </button>
</template>

<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router';

const props = withDefaults(
    defineProps<{
        /** primary : action principale · outline : secondaire · light : sur fond Ondine ou Encre */
        variant?: 'primary' | 'outline' | 'light'
        /** sm : en-tête · md : par défaut · lg : bandeau de réservation */
        size?: 'sm' | 'md' | 'lg'
        /** danger : action destructive (variante outline en Terre cuite) */
        tone?: 'default' | 'danger'
        block?: boolean
        to?: RouteLocationRaw
        href?: string
        type?: 'button' | 'submit' | 'reset'
        disabled?: boolean
    }>(),
    { variant: 'primary', size: 'md', tone: 'default', block: false, type: 'button', disabled: false },
);

const classes = computed(() => [
    'btn',
    `btn--${props.variant}`,
    `btn--${props.size}`,
    { 'btn--danger': props.tone === 'danger', 'btn--block': props.block },
]);
</script>

<style scoped>
.btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 10px;
    border: var(--line-width) solid transparent;
    border-radius: var(--radius-button);
    font-size: var(--fs-ui);
    line-height: 1.2;
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    text-align: center;
    white-space: nowrap;
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition),
        transform var(--transition),
        box-shadow var(--transition);
}

/* Tailles */
.btn--sm {
    padding: 13px 24px;
    font-size: var(--fs-small);
}

.btn--md {
    padding: 16px 32px;
}

.btn--lg {
    padding: 19px 38px;
}

.btn--block {
    display: flex;
    width: 100%;
}

/* Variantes */
.btn--primary {
    background-color: var(--color-accent);
    border-color: var(--color-accent);
    color: var(--papier);
}

.btn--primary:hover {
    background-color: var(--color-accent-hover);
    border-color: var(--color-accent-hover);
}

.btn--outline {
    background-color: transparent;
    border-color: var(--color-text);
    color: var(--color-text);
}

.btn--outline:hover {
    background-color: var(--color-text);
    color: var(--papier);
}

.btn--outline.btn--danger {
    border-color: var(--color-danger);
    color: var(--color-danger);
}

.btn--outline.btn--danger:hover {
    background-color: var(--color-danger);
    color: var(--papier);
}

.btn--light {
    background-color: var(--ivoire);
    color: var(--color-text);
}

.btn--light:hover {
    transform: translateY(var(--lift-sm));
    box-shadow: var(--shadow-hover-dark);
}

.btn--light:focus-visible {
    outline-color: var(--ivoire);
}

.btn:disabled {
    opacity: .5;
    cursor: not-allowed;
    pointer-events: none;
}

@media (prefers-reduced-motion: reduce) {
    .btn {
        transition: none;
    }

    .btn--light:hover {
        transform: none;
    }
}
</style>
