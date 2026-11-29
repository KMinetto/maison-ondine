<template>
    <div class="picker">
        <!-- 1 — Type -->
        <fieldset class="picker-group">
            <legend class="picker-legend">1 — Type de carte</legend>
            <div class="picker-options">
                <label v-for="type in giftCardPage.types" :key="type.value" class="option-card" :class="{ 'is-selected': state.type === type.value }">
                    <input v-model="state.type" type="radio" name="type-carte" :value="type.value" class="sr-only">
                    <span class="option-title">{{ type.title }}</span>
                    <span class="option-text">{{ type.text }}</span>
                </label>
            </div>
        </fieldset>

        <!-- 2 — Montant ou geste -->
        <fieldset v-if="state.type === 'montant'" class="picker-group">
            <legend class="picker-legend">2 — Montant</legend>
            <div class="amounts">
                <label v-for="amount in giftCardPage.amounts" :key="amount" class="amount" :class="{ 'is-selected': !state.custom && state.amount === amount }">
                    <input
                        type="radio"
                        name="montant"
                        class="sr-only"
                        :checked="!state.custom && state.amount === amount"
                        @change="pickAmount(amount)"
                    >
                    {{ formatPrice(amount) }}
                </label>
                <label class="amount" :class="{ 'is-selected': state.custom }">
                    <input type="radio" name="montant" class="sr-only" :checked="state.custom" @change="state.custom = true">
                    Autre
                </label>
            </div>
            <FormField
                v-if="state.custom"
                v-model="customAmount"
                class="picker-custom"
                label="Montant (€)"
                type="number"
                inputmode="numeric"
                :min="giftCardPage.customAmount.min"
                :max="giftCardPage.customAmount.max"
                :hint="`Entre ${giftCardPage.customAmount.min} et ${giftCardPage.customAmount.max} €.`"
            />
        </fieldset>
        <div v-else class="picker-group">
            <p class="picker-legend" aria-hidden="true">2 — Geste</p>
            <SelectField v-model="state.prestationId" label="Geste offert" :options="prestationOptions" />
        </div>

        <!-- 3 — Pour qui -->
        <fieldset class="picker-group">
            <legend class="picker-legend">3 — Pour qui ?</legend>
            <div class="picker-grid">
                <FormField v-model="state.recipient" label="Prénom du bénéficiaire" autocomplete="off" />
                <FormField v-model="state.sender" label="Votre prénom" autocomplete="given-name" />
                <FormField
                    v-model="state.message"
                    class="picker-span"
                    label="Message personnel"
                    optional
                    multiline
                    :rows="3"
                    :maxlength="giftCardPage.messageMaxLength"
                    :placeholder="`Quelques mots (${giftCardPage.messageMaxLength} caractères maximum)`"
                    :hint="`${state.message.length} / ${giftCardPage.messageMaxLength}`"
                />
            </div>
        </fieldset>

        <!-- 4 — Livraison -->
        <fieldset class="picker-group">
            <legend class="picker-legend">4 — Livraison</legend>
            <div class="picker-options">
                <label
                    v-for="delivery in giftCardPage.deliveries"
                    :key="delivery.value"
                    class="option-radio"
                    :class="{ 'is-selected': state.delivery === delivery.value }"
                >
                    <input v-model="state.delivery" type="radio" name="livraison" :value="delivery.value">
                    <span>
                        <strong>{{ delivery.title }}</strong><br>
                        <span class="option-text">{{ delivery.text }}</span>
                    </span>
                </label>
            </div>
        </fieldset>

        <div v-if="state.delivery === 'email'" class="picker-grid">
            <FormField v-model="state.recipientEmail" label="E-mail du bénéficiaire" type="email" placeholder="camille@exemple.fr" />
            <SelectField v-model="state.sendDate" label="Date d'envoi" :options="giftCardPage.sendDates" />
            <FormField v-if="state.sendDate === 'date'" v-model="state.date" class="picker-span" label="Date d'envoi souhaitée" type="date" :min="today" />
        </div>
    </div>
</template>

<script setup lang="ts">
import { giftCardPage } from '~/data/cartes-cadeaux';
import type { GiftCardState } from '~/composables/useGiftCard';
import { allPrestations } from '~/data/prestations';

const state = defineModel<GiftCardState>({ required: true });

const prestationOptions = allPrestations
    .filter((prestation) => prestation.price !== null)
    .map((prestation) => ({ value: prestation.id, label: `${prestation.name} — ${formatPrice(prestation.price)}` }));

const today = new Date().toISOString().slice(0, 10);

const customAmount = computed({
    get: () => (state.value.custom ? String(state.value.amount || '') : ''),
    set: (value: string) => { state.value.amount = Number(value) || 0; },
});

function pickAmount(amount: number) {
    state.value.custom = false;
    state.value.amount = amount;
}
</script>

<style scoped>
.picker {
    display: flex;
    flex-direction: column;
    gap: 34px;
}

.picker-group {
    display: flex;
    flex-direction: column;
    gap: 14px;
    min-width: 0;
    border: 0;
}

.picker-legend {
    padding: 0;
    margin-bottom: 14px;
    font-size: var(--fs-label);
    letter-spacing: var(--tracking-field);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

fieldset > .picker-legend + * {
    margin-top: 0;
}

.picker-options {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.option-card,
.option-radio {
    display: flex;
    flex: 1;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    cursor: pointer;
    transition: border-color var(--transition), background-color var(--transition);
}

.option-card {
    flex-direction: column;
    gap: 5px;
    padding: 18px 20px;
}

.option-radio {
    gap: 12px;
    align-items: flex-start;
    padding: 16px 18px;
    font-size: var(--fs-body-s);
    line-height: 1.45;
}

.option-radio input {
    margin-top: 3px;
    accent-color: var(--color-accent);
}

.option-radio strong {
    font-weight: var(--fw-medium);
}

.option-card:hover,
.option-radio:hover,
.amount:hover {
    border-color: var(--color-accent);
}

.option-card.is-selected,
.option-radio.is-selected {
    border-color: var(--color-accent);
    background-color: var(--color-selected);
}

.option-card:has(:focus-visible),
.amount:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.option-title {
    font-family: var(--font-display);
    font-size: 22px;
    line-height: 1.12;
}

.option-text {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.amounts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 10px;
}

.amount {
    padding: 16px 0;
    border: var(--line);
    border-radius: var(--radius-button);
    background-color: var(--color-paper);
    font-family: var(--font-display);
    font-size: 20px;
    text-align: center;
    cursor: pointer;
    transition:
        background-color var(--transition),
        border-color var(--transition),
        color var(--transition);
}

.amount.is-selected {
    background-color: var(--color-accent);
    border-color: var(--color-accent);
    color: var(--ivoire);
}

.picker-custom {
    max-width: 240px;
}

.picker-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

@media (min-width: 640px) {
    .picker-options {
        flex-direction: row;
    }

    .amounts {
        grid-template-columns: repeat(6, minmax(0, 1fr));
    }

    .picker-grid {
        grid-template-columns: 1fr 1fr;
    }

    .picker-span {
        grid-column: span 2;
    }
}
</style>
