<template>
    <article class="appt" :aria-labelledby="titleId">
        <div class="appt-date">
            <span class="appt-weekday">
                <span class="hide-mobile">{{ weekday }}</span>
                <span class="only-mobile">{{ weekdayShort(appointment.day) }}.</span>
            </span>
            <span class="appt-day">{{ dayNumber(appointment.day).padStart(2, '0') }}</span>
            <span class="appt-month">{{ monthShort(appointment.day) }} · {{ appointment.time }}</span>
        </div>
        <div class="appt-body">
            <p class="appt-overline">{{ accountTexts.next.overline }}</p>
            <h2 :id="titleId" class="appt-title">{{ appointment.serviceName }}</h2>
            <p class="appt-meta">
                {{ formatDuration(appointment.duration) }} · {{ accountTexts.history.with(appointment.stylistName) }} · {{ price }}<span class="hide-mobile"> — {{ accountTexts.next.paid }}</span>
            </p>
        </div>
        <div class="appt-foot">
            <div v-if="appointment.canChange" class="appt-actions">
                <BaseButton :to="`/reservation/${appointment.token}`" size="sm" class="appt-move">{{ accountTexts.next.move }}</BaseButton>
                <button type="button" class="appt-link appt-calendar" @click="emit('calendar')">
                    <span class="hide-mobile">{{ accountTexts.next.calendar }}</span>
                    <span class="only-mobile">{{ accountTexts.next.calendarShort }}</span>
                </button>
                <button type="button" class="appt-link appt-cancel" :disabled="busy" @click="emit('cancel')">{{ accountTexts.next.cancel }}</button>
            </div>
            <template v-else>
                <div class="appt-actions">
                    <button type="button" class="appt-link appt-calendar" @click="emit('calendar')">{{ accountTexts.next.calendar }}</button>
                </div>
                <p class="appt-locked">{{ accountTexts.next.locked(freeHours) }}</p>
            </template>
        </div>
    </article>
</template>

<script setup lang="ts">
/* Prochain rendez-vous (section 05 « AppointmentCard » et Mobile-2). */
import { accountTexts } from '~/data/account';
import type { AccountAppointment } from '~/composables/useAccount';

const props = defineProps<{
    appointment: AccountAppointment
    freeHours: number
    busy?: boolean
}>();

const emit = defineEmits<{ calendar: [], cancel: [] }>();

const titleId = useId();
const weekday = computed(() => {
    const value = weekdayLong(props.appointment.day);
    return value.charAt(0).toUpperCase() + value.slice(1);
});
const price = computed(() => formatServicePrice({ price: props.appointment.price, priceFrom: props.appointment.priceFrom }));
</script>

<style scoped>
.appt {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    grid-template-areas: "date body" "foot foot";
    gap: 14px 16px;
    align-items: center;
    padding: 20px;
    border: 1px solid var(--color-accent);
    border-radius: var(--radius-card);
    background: var(--color-selected);
}

.appt-date {
    grid-area: date;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 70px;
    padding-right: 16px;
    border-right: 1px solid rgb(29 91 99 / .25);
}

.appt-weekday,
.appt-overline {
    margin: 0;
    font-size: var(--fs-micro);
    letter-spacing: .18em;
    text-transform: uppercase;
    color: var(--color-accent);
}

.appt-day {
    font-family: var(--font-display);
    font-size: 40px;
    line-height: 1.05;
}

.appt-month {
    font-size: var(--fs-micro);
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--color-text-soft);
    white-space: nowrap;
}

.appt-body {
    grid-area: body;
    display: flex;
    flex-direction: column;
    gap: 4px;
}

.appt-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 24px;
    font-weight: var(--fw-regular);
    line-height: 1.1;
}

.appt-meta {
    margin: 0;
    font-size: var(--fs-small);
    color: var(--color-text-soft);
}

.appt-foot {
    grid-area: foot;
}

.appt-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px 18px;
    align-items: center;
}

.appt-link {
    padding: 0 0 2px;
    border: 0;
    border-bottom: 1px solid transparent;
    background: none;
    font-family: inherit;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    cursor: pointer;
    transition: border-color var(--transition), color var(--transition);
}

.appt-calendar {
    border-bottom-color: var(--desactive);
    color: var(--color-text-soft);
}

.appt-calendar:hover {
    border-bottom-color: var(--color-accent);
}

.appt-cancel {
    color: var(--color-text-muted);
}

.appt-cancel:hover {
    color: var(--terre-cuite);
}

.appt-locked {
    margin: 4px 0 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

/* Mobile : boutons pleine largeur sous la date (maquette Mobile-2) */
@media (max-width: 639px) {
    .appt-move,
    .appt-calendar {
        flex: 1;
    }

    .appt-calendar {
        padding: 12px 8px;
        border: 1px solid var(--color-text);
        border-radius: var(--radius-button);
        color: var(--color-text);
        text-align: center;
    }

    .appt-calendar:hover {
        background: var(--color-text);
        color: var(--color-paper);
    }

    .appt-cancel {
        flex-basis: 100%;
        text-align: center;
    }
}

@media (min-width: 640px) {
    .appt {
        grid-template-areas: "date body" "date foot";
        gap: 0 36px;
        padding: 34px 36px;
    }

    .appt-date {
        min-width: 110px;
        padding-right: 36px;
    }

    .appt-weekday,
    .appt-overline {
        font-size: var(--fs-label);
        letter-spacing: .2em;
    }

    .appt-day {
        font-size: 56px;
    }

    .appt-month {
        font-size: var(--fs-small);
        letter-spacing: .14em;
    }

    .appt-date {
        align-self: stretch;
    }

    .appt-body {
        gap: 8px;
        align-self: end;
    }

    .appt-foot {
        align-self: start;
        margin-top: 20px;
    }

    .appt-title {
        font-size: 32px;
    }

    .appt-meta {
        font-size: var(--fs-body-s);
    }
}
</style>
