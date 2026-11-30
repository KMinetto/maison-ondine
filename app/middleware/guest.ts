/*
 * Connexion et inscription : un compte déjà connecté va directement à son espace.
 */
export default defineNuxtRouteMiddleware((to) => {
    const user = useSupabaseUser();
    if (user.value && to.query.etape !== 'nouveau') return navigateTo(safeNext(to.query.suite));
});
