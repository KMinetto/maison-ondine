<template>
    <label class="fsel" :class="{ 'is-on': model !== options[0]?.value }">
        <span class="sr-only">{{ label }}</span>
        <select v-model="model" class="fsel-control">
            <option v-for="option in options" :key="option.value" :value="option.value">{{ option.label }}</option>
        </select>
    </label>
</template>

<script setup lang="ts">
/* Puce de filtre (maquette Admin-reservations) : liste déroulante native, active hors valeur par défaut. */
defineProps<{ label: string, options: { value: string, label: string }[] }>();
const model = defineModel<string>({ required: true });
</script>

<style scoped>
.fsel {
    position: relative;
    display: inline-flex;
}

.fsel-control {
    appearance: none;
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

.fsel-control:hover {
    border-color: var(--encre);
}

.fsel-control:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
}

.fsel.is-on .fsel-control {
    border-color: var(--encre);
    background: var(--encre);
    color: var(--ivoire);
}
</style>
