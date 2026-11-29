<template>
    <aside class="preview" aria-label="Aperçu et récapitulatif">
        <p class="overline">Aperçu</p>

        <div class="gift" role="img" :aria-label="ariaLabel">
            <span class="gift-frame" aria-hidden="true" />
            <div class="gift-top" aria-hidden="true">
                <span class="gift-brand">{{ site.brand }}</span>
                <span class="gift-kind">Carte cadeau</span>
            </div>
            <div class="gift-middle" aria-hidden="true">
                <p class="gift-value" :class="{ 'gift-value--name': prestationName }">{{ prestationName ?? formatPrice(total) }}</p>
                <p class="gift-message">« {{ message }} »</p>
            </div>
            <div class="gift-bottom" aria-hidden="true">
                <span>De la part de {{ sender || '…' }}</span>
                <span>{{ giftCardPage.validity }}</span>
            </div>
        </div>

        <dl class="summary">
            <div class="summary-row">
                <dt>{{ prestationName ? `Carte cadeau · ${prestationName}` : 'Carte cadeau' }}</dt>
                <dd>{{ formatPrice(total) }}</dd>
            </div>
            <div class="summary-row">
                <dt>{{ deliveryLabel }}</dt>
                <dd>offerte</dd>
            </div>
            <div class="summary-total">
                <dt>Total</dt>
                <dd>{{ formatPrice(total) }}</dd>
            </div>
        </dl>

        <BaseButton block disabled aria-describedby="gift-payment-note">{{ giftCardPage.payment.cta }}</BaseButton>
        <p id="gift-payment-note" class="preview-note">
            <strong>{{ giftCardPage.payment.unavailable }}</strong><br>
            {{ giftCardPage.payment.terms }}
        </p>
    </aside>
</template>

<script setup lang="ts">
import { giftCardPage } from '~/data/cartes-cadeaux';
import { site } from '~/data/site';

const props = defineProps<{
    total: number
    message: string
    sender: string
    deliveryLabel: string
    prestationName?: string
}>();

const ariaLabel = computed(() =>
    `Carte cadeau ${props.prestationName ?? formatPrice(props.total)}, message : ${props.message}, de la part de ${props.sender || 'vous'}, ${giftCardPage.validity.toLowerCase()}.`,
);
</script>

<style scoped>
.preview {
    display: flex;
    flex-direction: column;
    gap: 22px;
    padding: 24px 20px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-surface);
}

.gift {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: space-between;
    gap: 16px;
    width: 100%;
    aspect-ratio: 1.586;
    padding: 24px 26px;
    overflow: hidden;
    border-radius: 10px;
    background-color: var(--color-accent);
    color: var(--ivoire);
    box-shadow: 0 24px 50px rgb(18 65 74 / .28);
}

.gift-frame {
    position: absolute;
    inset: 12px;
    border: 1px solid rgb(251 247 241 / .35);
    border-radius: 6px;
    pointer-events: none;
}

.gift-top,
.gift-middle,
.gift-bottom {
    position: relative;
}

.gift-top {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
}

.gift-brand {
    font-family: var(--font-display);
    font-size: 20px;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.gift-kind {
    font-size: 9px;
    letter-spacing: .3em;
    text-transform: uppercase;
}

.gift-value {
    font-family: var(--font-display);
    font-size: 56px;
    line-height: 1;
}

.gift-value--name {
    font-size: 38px;
}

.gift-message {
    max-width: 380px;
    margin-top: 8px;
    font-family: var(--font-display);
    font-size: 17px;
    font-style: italic;
    line-height: 1.4;
    overflow-wrap: anywhere;
}

.gift-bottom {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    font-size: 9px;
    letter-spacing: .14em;
    text-transform: uppercase;
}

.summary {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 20px;
    border-top: var(--line);
    font-size: var(--fs-body-s);
}

.summary-row,
.summary-total {
    display: flex;
    justify-content: space-between;
    gap: 16px;
}

.summary-row dt {
    color: var(--color-text-muted);
}

.summary-total {
    align-items: baseline;
    padding-top: 16px;
    border-top: var(--line-width) solid var(--color-text);
}

.summary-total dt {
    font-size: var(--fs-small);
    letter-spacing: .14em;
    text-transform: uppercase;
}

.summary-total dd {
    font-family: var(--font-display);
    font-size: 34px;
}

.preview-note {
    font-size: var(--fs-small);
    line-height: 1.6;
    text-align: center;
    color: var(--color-text-muted);
}

.preview-note strong {
    font-weight: var(--fw-medium);
    color: var(--color-text-soft);
}

@media (min-width: 640px) {
    .preview {
        padding: 36px;
    }

    .gift {
        padding: 34px 36px;
    }

    .gift-frame {
        inset: 14px;
    }

    .gift-brand {
        font-size: 26px;
    }

    .gift-kind {
        font-size: var(--fs-micro);
    }

    .gift-value {
        font-size: 84px;
    }

    .gift-value--name {
        font-size: 48px;
    }

    .gift-message {
        margin-top: 10px;
        font-size: 21px;
    }

    .gift-bottom {
        font-size: var(--fs-label);
    }
}
</style>
