<template>
    <section class="gift" :class="{ 'gift--editable': editable }" :aria-labelledby="titleId">
        <h2 :id="titleId" :class="editable ? 'gift-title' : 'gift-overline'">{{ accountTexts.giftCard.title }}</h2>
        <div class="gift-balance">
            <span class="gift-label">{{ accountTexts.giftCard.balance }}</span>
            <span class="gift-amount">{{ formatPrice(balance) }}</span>
        </div>
        <form v-if="editable" class="gift-form" novalidate @submit.prevent="add">
            <FormField v-model="code" class="gift-field" :label="accountTexts.giftCard.code" :placeholder="accountTexts.giftCard.placeholder" autocomplete="off" :error="error" />
            <BaseButton type="submit" variant="outline" size="sm" class="gift-add" :disabled="busy">{{ accountTexts.giftCard.add }}</BaseButton>
        </form>
        <p v-if="success" class="gift-success" role="status">{{ accountTexts.giftCard.added }}</p>
    </section>
</template>

<script setup lang="ts">
/* Solde de carte cadeau ; ajout d'un code sur la page Mes informations. */
import { accountTexts } from '~/data/account';

defineProps<{
    balance: number
    editable?: boolean
}>();

const { addGiftCard } = useAccount();
const titleId = useId();
const code = ref('');
const error = ref('');
const success = ref(false);
const busy = ref(false);

async function add() {
    error.value = '';
    success.value = false;
    if (!code.value.trim()) {
        error.value = accountTexts.giftCard.unknown;
        return;
    }
    busy.value = true;
    try {
        await addGiftCard(code.value);
        code.value = '';
        success.value = true;
    } catch {
        error.value = accountTexts.giftCard.unknown;
    } finally {
        busy.value = false;
    }
}
</script>

<style scoped>
.gift {
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 24px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-paper);
}

.gift-overline {
    margin: 0;
    font-size: var(--fs-label);
    font-weight: var(--fw-regular);
    letter-spacing: .2em;
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.gift-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 28px;
    font-weight: var(--fw-regular);
    line-height: 1.12;
}

.gift-balance {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.gift-label {
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.gift-amount {
    font-family: var(--font-display);
    font-size: 34px;
}

.gift--editable {
    gap: 16px;
}

.gift--editable .gift-balance {
    flex-direction: row;
    justify-content: space-between;
    align-items: baseline;
    margin-top: -6px;
}

.gift--editable .gift-label {
    color: var(--color-text-muted);
}

.gift--editable .gift-amount {
    font-size: 38px;
}

.gift-form {
    display: flex;
    gap: 10px;
    align-items: flex-start;
    padding-top: 18px;
    border-top: var(--line-soft);
}

.gift-field {
    flex: 1;
    min-width: 0;
}

/* Aligne le bouton sur le champ, sous le libellé */
.gift-add {
    margin-top: 24px;
    padding: 15px 22px;
}

.gift-success {
    margin: 0;
    font-size: var(--fs-ui);
    color: var(--succes);
}

@media (min-width: 640px) {
    .gift {
        padding: 28px;
    }

    .gift--editable {
        padding: 32px;
    }
}
</style>
