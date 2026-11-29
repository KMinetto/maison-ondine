/*
 * Consentement aux cookies. Le site ne fait aucune mesure d'audience :
 * seuls les médias externes (carte OpenFreeMap) demandent un accord.
 * Le choix est conservé 6 mois dans le cookie « ondine-consent ».
 */
export interface ConsentChoices {
    externalMedia: boolean
}

interface StoredConsent extends ConsentChoices {
    date: string
}

const SIX_MONTHS = 60 * 60 * 24 * 182;

export function useConsent() {
    const cookie = useCookie<StoredConsent | null>('ondine-consent', {
        maxAge: SIX_MONTHS,
        sameSite: 'lax',
        default: () => null,
    });

    /* Ouverture de la fenêtre de préférences, partagée entre bandeau, footer et carte */
    const preferencesOpen = useState('consent-preferences-open', () => false);

    const decided = computed(() => cookie.value !== null);
    const externalMedia = computed(() => cookie.value?.externalMedia ?? false);

    function save(choices: ConsentChoices) {
        cookie.value = { ...choices, date: new Date().toISOString() };
        preferencesOpen.value = false;
    }

    return {
        decided,
        externalMedia,
        preferencesOpen,
        acceptAll: () => save({ externalMedia: true }),
        rejectAll: () => save({ externalMedia: false }),
        save,
        openPreferences: () => { preferencesOpen.value = true; },
    };
}
