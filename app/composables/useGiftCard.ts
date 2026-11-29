import { giftCardPage, type GiftCardType, type GiftDelivery } from '~/data/cartes-cadeaux';
import { getPrestation } from '~/data/prestations';

export interface GiftCardState {
    type: GiftCardType
    amount: number
    custom: boolean
    prestationId: string
    recipient: string
    sender: string
    message: string
    delivery: GiftDelivery
    recipientEmail: string
    sendDate: string
    date: string
}

/* État de la carte cadeau composée sur /cartes-cadeaux (sans paiement au lot 2). */
export function useGiftCard() {
    const state = ref<GiftCardState>({
        type: 'montant',
        amount: giftCardPage.defaultAmount,
        custom: false,
        prestationId: 'rituel-ondine',
        recipient: '',
        sender: '',
        message: '',
        delivery: 'email',
        recipientEmail: '',
        sendDate: 'now',
        date: '',
    });

    const prestation = computed(() => (state.value.type === 'geste' ? getPrestation(state.value.prestationId) : null));

    const total = computed(() => prestation.value?.price ?? state.value.amount);

    const delivery = computed(() => giftCardPage.deliveries.find((item) => item.value === state.value.delivery)!);

    const message = computed(() => state.value.message.trim() || giftCardPage.defaultMessage(state.value.recipient.trim()));

    return { state, prestation, total, delivery, message };
}
