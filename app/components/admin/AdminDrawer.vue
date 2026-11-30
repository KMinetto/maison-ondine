<template>
    <dialog ref="dialog" class="drawer" :aria-labelledby="labelledby" @close="emit('close')" @click="onBackdrop">
        <div class="drawer-body">
            <slot />
        </div>
    </dialog>
</template>

<script setup lang="ts">
/*
 * Panneau latéral modal (élément <dialog> natif : focus piégé, Échap pour fermer).
 * Ouvert tant que `open` est vrai.
 */
const props = defineProps<{ open: boolean, labelledby?: string }>();
const emit = defineEmits<{ close: [] }>();

const dialog = ref<HTMLDialogElement>();

watch(() => props.open, (open) => {
    if (!dialog.value) return;
    if (open && !dialog.value.open) dialog.value.showModal();
    if (!open && dialog.value.open) dialog.value.close();
}, { flush: 'post' });

onMounted(() => {
    if (props.open) dialog.value?.showModal();
});

/* Clic sur le fond assombri : fermeture */
function onBackdrop(event: MouseEvent) {
    if (event.target === dialog.value) emit('close');
}
</script>

<style scoped>
.drawer {
    width: min(420px, 100vw);
    max-width: 100vw;
    height: 100dvh;
    max-height: 100dvh;
    margin: 0 0 0 auto;
    padding: 0;
    border: 0;
    border-left: var(--line-soft);
    background: var(--color-paper);
    color: var(--color-text);
}

.drawer::backdrop {
    background: rgb(36 31 27 / .28);
}

.drawer[open] {
    animation: drawer-in var(--duration) var(--ease);
}

.drawer-body {
    display: flex;
    flex-direction: column;
    min-height: 100%;
    padding: 30px 28px;
}

@keyframes drawer-in {
    from {
        transform: translateX(24px);
        opacity: 0;
    }
}

@media (prefers-reduced-motion: reduce) {
    .drawer[open] {
        animation: none;
    }
}
</style>
