<template>
    <div class="services">
        <fieldset v-for="category in categories" :key="category.id" class="services-group">
            <legend class="services-legend">{{ category.title }}</legend>
            <div class="services-grid">
                <label
                    v-for="prestation in category.items"
                    :key="prestation.id"
                    class="service"
                    :class="{ 'is-selected': model === prestation.id }"
                >
                    <input v-model="model" type="radio" name="prestation" :value="prestation.id" class="sr-only">
                    <span class="service-head">
                        <span class="service-name">{{ prestation.name }}</span>
                        <span class="service-price">{{ formatServicePrice(prestation) }}</span>
                    </span>
                    <span class="service-detail">{{ prestation.detail }}</span>
                    <span class="service-duration">{{ formatDuration(prestation.duration) }}</span>
                </label>
            </div>
        </fieldset>
    </div>
</template>

<script setup lang="ts">
import { categories } from '~/data/prestations';

const model = defineModel<string | null>({ default: null });
</script>

<style scoped>
.services {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

.services-group {
    min-width: 0;
    border: 0;
}

.services-legend {
    margin-bottom: 10px;
    padding: 0;
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-overline);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.services-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
}

.service {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 16px 18px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition),
        transform var(--transition);
}

.service:hover {
    border-color: var(--color-accent);
}

.service:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.service-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
}

.service-name {
    font-family: var(--font-display);
    font-size: 22px;
    line-height: 1.1;
}

.service-price {
    font-family: var(--font-display);
    font-size: 19px;
    white-space: nowrap;
}

.service-detail {
    font-size: var(--fs-ui);
    line-height: 1.45;
    color: var(--color-text-muted);
}

.service-duration {
    font-size: var(--fs-label);
    letter-spacing: .12em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

/* Sélection : Ondine clair sur mobile (Mobile-1), aplat Ondine sur ordinateur (section 04) */
.service.is-selected {
    border-color: var(--color-accent);
    background-color: var(--color-selected);
}

@media (min-width: 640px) {
    .services {
        gap: 30px;
    }

    .services-legend {
        font-size: var(--fs-label);
    }

    .services-grid {
        grid-template-columns: 1fr 1fr;
        gap: 14px;
    }

    .service {
        gap: 9px;
        padding: 22px 24px;
    }

    .service-name {
        font-size: 25px;
    }

    .service-price {
        font-size: 21px;
    }

    .service-detail {
        font-size: var(--fs-body-s);
        line-height: 1.5;
    }

    .service-duration {
        margin-top: 2px;
        font-size: var(--fs-small);
    }

    .service.is-selected {
        background-color: var(--color-accent);
        color: var(--ivoire);
    }

    .service.is-selected .service-detail,
    .service.is-selected .service-duration {
        color: rgb(251 247 241 / .8);
    }
}
</style>
