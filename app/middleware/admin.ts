/*
 * Administration : compte connecté avec un rôle (staff_accounts). Pages réservées à « owner » :
 * definePageMeta({ roles: ['owner'] }).
 */
import type { StaffRole } from '#shared/types/admin';

export default defineNuxtRouteMiddleware(async (to) => {
    if (!useSupabaseUser().value) return navigateTo({ path: '/connexion', query: { suite: to.fullPath } });

    const { loadSession } = useAdmin();
    try {
        const session = await loadSession();
        const roles = to.meta.roles as StaffRole[] | undefined;
        if (roles && !roles.includes(session.role)) return navigateTo('/admin');
    } catch (error) {
        const status = (error as { statusCode?: number }).statusCode;
        if (status === 401) return navigateTo({ path: '/connexion', query: { suite: to.fullPath } });
        if (status === 403) return navigateTo('/compte');
        throw createError({ statusCode: 500, statusMessage: 'Administration indisponible', fatal: true });
    }
});
