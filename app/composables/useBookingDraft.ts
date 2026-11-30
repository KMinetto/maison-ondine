/*
 * Choix en cours dans le tunnel : partagés entre les étapes et conservés
 * pendant la session (sessionStorage), pour survivre à un rechargement.
 */
import { ANY_STYLIST } from '~/data/booking';
import type { Customer } from './useBooking';

export interface BookingDraft {
    prestationId: string | null
    stylistId: string
    day: string | null
    time: string | null
    /** Coiffeur attribué au créneau (différent de stylistId avec « Peu importe ») */
    assignedStylistId: string | null
    customer: Customer
    acceptTerms: boolean
}

const STORAGE_KEY = 'ondine-tunnel';

const emptyDraft = (): BookingDraft => ({
    prestationId: null,
    stylistId: ANY_STYLIST,
    day: null,
    time: null,
    assignedStylistId: null,
    customer: { name: '', phone: '', email: '', notes: '', smsReminder: true },
    acceptTerms: false,
});

export function useBookingDraft() {
    const draft = useState<BookingDraft>('booking-draft', emptyDraft);
    const restored = useState('booking-draft-restored', () => false);

    if (import.meta.client && !restored.value) {
        restored.value = true;
        try {
            const saved = sessionStorage.getItem(STORAGE_KEY);
            if (saved) draft.value = { ...emptyDraft(), ...JSON.parse(saved) };
        } catch { /* stockage indisponible */ }

        watch(draft, (value) => {
            try {
                sessionStorage.setItem(STORAGE_KEY, JSON.stringify(value));
            } catch { /* stockage indisponible */ }
        }, { deep: true });
    }

    function clearSlot() {
        draft.value.day = null;
        draft.value.time = null;
        draft.value.assignedStylistId = null;
    }

    function reset() {
        draft.value = emptyDraft();
    }

    return { draft, clearSlot, reset };
}
