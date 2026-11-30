<template>
    <div class="conflict">
        <p class="conflict-text">
            {{ texts.text(time, prestation.name) }}<strong>{{ prestation.name }} ({{ formatDuration(prestation.duration) }})</strong>.
        </p>
        <p class="conflict-alert" role="alert">
            <span aria-hidden="true">⚠ </span>{{ texts.alert(`${dayLabel(day)} · ${time}`) }}
        </p>

        <div v-if="suggestions.length" class="conflict-list">
            <p class="overline">{{ texts.nearby }}</p>
            <ul class="conflict-items">
                <li v-for="item in suggestions" :key="`${item.day}-${item.time}-${item.stylistId}`" class="conflict-item">
                    <span class="conflict-when">
                        <span class="conflict-day">{{ dayLabel(item.day) }}</span>
                        <span class="conflict-who">avec {{ getStylist(item.stylistId)?.name }}</span>
                    </span>
                    <BaseButton
                        variant="outline"
                        size="sm"
                        :aria-label="`Choisir ${dayLabel(item.day)} à ${item.time} avec ${getStylist(item.stylistId)?.name}`"
                        @click="emit('choose', item)"
                    >
                        {{ texts.choose(item.time) }}
                    </BaseButton>
                </li>
            </ul>
        </div>

        <div class="conflict-footer">
            <button type="button" class="conflict-calendar" @click="emit('calendar')">{{ texts.calendar }}</button>
            <span class="conflict-help">{{ texts.help }} <a :href="site.phone.href">{{ site.phone.label }}</a></span>
        </div>
    </div>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';
import type { CatalogService } from '#shared/types/booking';
import { site } from '~/data/site';
import type { SlotSuggestion } from '~/composables/useBooking';

defineProps<{
    prestation: CatalogService
    day: string
    time: string
    suggestions: SlotSuggestion[]
}>();

const emit = defineEmits<{
    choose: [suggestion: SlotSuggestion]
    calendar: []
}>();

const texts = bookingTexts.conflict;
const { getStylist } = useCatalog();
</script>

<style scoped>
.conflict {
    display: flex;
    flex-direction: column;
    gap: 26px;
}

.conflict-text {
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.conflict-text strong {
    font-weight: var(--fw-medium);
}

.conflict-alert {
    padding: 14px 18px;
    border: var(--line-width) solid #d9b7ae;
    border-radius: var(--radius-button);
    background-color: var(--terre-cuite-clair);
    font-size: var(--fs-body-s);
    color: var(--terre-cuite-fonce);
}

.conflict-list {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.conflict-items {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.conflict-item {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 14px 30px;
    padding: 16px 18px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    transition: border-color var(--transition);
}

.conflict-item:hover {
    border-color: var(--color-accent);
}

.conflict-when {
    display: flex;
    align-items: baseline;
    gap: 16px;
}

.conflict-day {
    font-family: var(--font-display);
    font-size: 22px;
}

.conflict-who {
    font-size: var(--fs-body-s);
    color: var(--color-text-muted);
}

.conflict-footer {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-top: 22px;
    border-top: var(--line-soft);
    font-size: var(--fs-ui);
}

.conflict-calendar {
    padding: 0 0 3px;
    border: 0;
    border-bottom: var(--line-width) solid var(--desactive);
    background: transparent;
    letter-spacing: var(--tracking-link);
    cursor: pointer;
    transition: border-color var(--transition);
}

.conflict-calendar:hover {
    border-color: var(--color-accent);
}

.conflict-help {
    color: var(--color-text-muted);
}

@media (min-width: 640px) {
    .conflict {
        gap: 30px;
    }

    .conflict-text {
        font-size: var(--fs-body);
    }

    .conflict-item {
        padding: 18px 24px;
    }

    .conflict-when {
        gap: 26px;
    }

    .conflict-day {
        font-size: 26px;
    }
}
</style>
