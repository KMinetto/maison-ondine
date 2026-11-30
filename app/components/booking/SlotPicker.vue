<template>
    <div class="slot-picker" :class="`slot-picker--${variant}`" :aria-busy="loading">
        <div class="days-row">
            <button
                type="button"
                class="days-nav"
                :disabled="!canPrev || loading"
                :aria-label="bookingTexts.step2.previousWeek"
                @click="emit('prev')"
            >
                <span aria-hidden="true">←</span>
            </button>
            <div class="days" role="group" aria-label="Jours">
                <DayButton
                    v-for="item in days"
                    :key="item.day"
                    :dow="weekdayShort(item.day)"
                    :num="dayNumber(item.day)"
                    :count="variant === 'full' ? countLabel(item.freeCount) : undefined"
                    :selected="item.day === day"
                    :full="!item.freeCount"
                    :aria-label="`${dayLong(item.day)}, ${countLabel(item.freeCount)}`"
                    @click="day = item.day"
                />
            </div>
            <button
                type="button"
                class="days-nav"
                :disabled="!canNext || loading"
                :aria-label="bookingTexts.step2.nextWeek"
                @click="emit('next')"
            >
                <span aria-hidden="true">→</span>
            </button>
        </div>

        <div v-if="selectedDay" class="slots" aria-live="polite">
            <p v-if="!selectedDay.slots.length" class="slots-empty">{{ bookingTexts.step2.noSlot }}</p>
            <template v-else-if="variant === 'full'">
                <div v-for="group in groups" :key="group.label" class="slots-group">
                    <p class="slots-label">{{ group.label }}</p>
                    <div class="slots-grid" role="group" :aria-label="`${group.label}, ${dayLong(selectedDay.day)}`">
                        <SlotButton
                            v-for="slot in group.slots"
                            :key="slot.time"
                            class="slots-button"
                            :time="slot.time"
                            :taken="!slot.free"
                            :selected="slot.time === time"
                            @click="pick(slot)"
                        />
                    </div>
                </div>
            </template>
            <div v-else class="slots-grid slots-grid--compact" role="group" :aria-label="dayLong(selectedDay.day)">
                <SlotButton
                    v-for="slot in selectedDay.slots"
                    :key="slot.time"
                    class="slots-button"
                    :time="slot.time"
                    :taken="!slot.free"
                    :selected="slot.time === time"
                    @click="pick(slot)"
                />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
import { bookingRules, bookingTexts } from '~/data/booking';
import type { DayAvailability, Slot } from '~/composables/useBooking';

const props = withDefaults(
    defineProps<{
        days: DayAvailability[]
        loading?: boolean
        canPrev?: boolean
        canNext?: boolean
        /** full : tunnel (compteurs, matin / après-midi) · compact : déplacement */
        variant?: 'full' | 'compact'
    }>(),
    { loading: false, canPrev: false, canNext: true, variant: 'full' },
);

const emit = defineEmits<{
    prev: []
    next: []
    pick: [slot: Slot]
}>();

const day = defineModel<string | null>('day', { default: null });
const time = defineModel<string | null>('time', { default: null });

const selectedDay = computed(() => props.days.find((item) => item.day === day.value));

const groups = computed(() => {
    const split = toMinutes(bookingRules.afternoonFrom);
    const slots = selectedDay.value?.slots ?? [];
    return [
        { label: bookingTexts.step2.morning, slots: slots.filter((slot) => toMinutes(slot.time) < split) },
        { label: bookingTexts.step2.afternoon, slots: slots.filter((slot) => toMinutes(slot.time) >= split) },
    ].filter((group) => group.slots.length);
});

function countLabel(count: number) {
    if (!count) return 'complet';
    return count === 1 ? '1 créneau' : `${count} créneaux`;
}

function pick(slot: Slot) {
    if (!slot.free) return;
    time.value = slot.time;
    emit('pick', slot);
}
</script>

<style scoped>
.slot-picker {
    display: flex;
    flex-direction: column;
    gap: 24px;
    transition: opacity var(--transition);
}

.slot-picker[aria-busy='true'] {
    opacity: .5;
}

.days-row {
    display: flex;
    align-items: stretch;
    gap: 6px;
}

.days {
    display: flex;
    flex: 1;
    gap: 6px;
    min-width: 0;
}

.days-nav {
    flex: none;
    width: 28px;
    border: 0;
    background: transparent;
    font-size: var(--fs-body);
    color: var(--color-text-muted);
    cursor: pointer;
}

.days-nav:disabled {
    opacity: .3;
    cursor: default;
}

.slots {
    display: flex;
    flex-direction: column;
    gap: 16px;
}

.slots-group {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.slots-group + .slots-group {
    margin-top: 6px;
}

.slots-label {
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-overline);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.slots-grid {
    display: grid;
    grid-template-columns: repeat(4, minmax(0, 1fr));
    gap: 8px;
}

.slots-empty {
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

@media (min-width: 640px) {
    .slot-picker--full .slots-grid {
        grid-template-columns: repeat(6, minmax(0, 1fr));
        gap: 10px;
    }

    .slots-grid--compact {
        grid-template-columns: repeat(5, minmax(0, 1fr));
        gap: 10px;
    }

    .days,
    .days-row {
        gap: 10px;
    }

    .slots-label {
        font-size: var(--fs-label);
    }

    .slots .slots-button {
        padding: 14px 0;
        font-size: var(--fs-input);
    }
}
</style>
