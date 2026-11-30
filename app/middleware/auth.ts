/*
 * Pages réservées aux comptes connectés : sinon, connexion puis retour à la page demandée.
 */
export default defineNuxtRouteMiddleware((to) => {
    const user = useSupabaseUser();
    if (!user.value) return navigateTo({ path: '/connexion', query: { suite: to.fullPath } });
});
