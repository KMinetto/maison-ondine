/*
 * Chargement commun aux pages du compte : session expirée → retour à la connexion.
 */
export async function useAccountPage() {
    const { account, loadAccount } = useAccount();
    const route = useRoute();
    try {
        await loadAccount();
    } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 401 || status === 404) {
            useSupabaseUser().value = null;
            await navigateTo({ path: '/connexion', query: { suite: route.fullPath } });
        } else {
            throw createError({ statusCode: 500, statusMessage: 'Espace client indisponible', fatal: true });
        }
    }
    return account as Ref<NonNullable<typeof account.value>>;
}
