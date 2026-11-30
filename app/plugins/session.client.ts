/*
 * « Rester connecté·e » décoché : à la première page d'une nouvelle session du navigateur,
 * la session Supabase est fermée.
 */
import { sessionKeys } from '~/composables/useAuth';

export default defineNuxtPlugin(async () => {
    try {
        const sessionOnly = localStorage.getItem(sessionKeys.SESSION_ONLY);
        const alive = sessionStorage.getItem(sessionKeys.SESSION_ALIVE);
        if (sessionOnly && !alive) {
            localStorage.removeItem(sessionKeys.SESSION_ONLY);
            await useSupabaseClient().auth.signOut({ scope: 'local' });
            useSupabaseUser().value = null;
        }
        sessionStorage.setItem(sessionKeys.SESSION_ALIVE, '1');
    } catch { /* stockage indisponible */ }
});
