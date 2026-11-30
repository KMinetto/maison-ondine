<template>
    <button
        type="button"
        class="block"
        :class="{ 'is-pending': appointment.status === 'pending', 'is-faded': faded }"
        :style="staffTint(appointment.staffColor)"
        :title="`${appointment.time} – ${appointment.endTime} · ${appointment.customerName} · ${appointment.serviceName}`"
        @click="emit('open')"
    >
        <span class="block-time">{{ appointment.time }} – {{ appointment.endTime }}</span>
        <span class="block-client">{{ appointment.customerName }}</span>
        <span class="block-service">{{ appointment.serviceName }}<span class="sr-only"> avec {{ appointment.staffName }}, {{ statusLabels[appointment.status].label }}</span></span>
    </button>
</template>

<script setup lang="ts">
/* Rendez-vous dans le planning (maquette 06 « BookingBlock ») : teinte du coiffeur. */
import { statusLabels } from '~/data/admin';
import type { AdminAppointment } from '~/composables/useAdmin';

const props = defineProps<{ appointment: AdminAppointment }>();
const emit = defineEmits<{ open: [] }>();

/* Terminé ou absent : estompé */
const faded = computed(() => props.appointment.status === 'completed' || props.appointment.status === 'no_show');
</script>

<style scoped>
.block {
    position: absolute;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    padding: 7px 9px;
    overflow: hidden;
    border: 0;
    border-radius: var(--radius-button);
    font-family: inherit;
    text-align: left;
    cursor: pointer;
    transition: transform .25s var(--ease), box-shadow .25s var(--ease);
}

.block:hover,
.block:focus-visible {
    z-index: 5;
    transform: scale(1.02);
    box-shadow: 0 8px 20px rgb(36 31 27 / .14);
}

.block:focus-visible {
    outline: var(--focus-ring);
    outline-offset: 2px;
}

.block.is-pending {
    outline: 1px dashed currentColor;
    outline-offset: -3px;
}

.block.is-faded {
    opacity: .6;
}

.block-time {
    font-family: var(--font-mono);
    font-size: var(--fs-label);
    opacity: .75;
}

.block-client {
    margin-top: 2px;
    font-size: var(--fs-ui);
    line-height: 1.25;
}

.block-service {
    font-size: var(--fs-label);
    line-height: 1.3;
    opacity: .8;
}

@media (prefers-reduced-motion: reduce) {
    .block {
        transition: none;
    }

    .block:hover {
        transform: none;
    }
}
</style>
