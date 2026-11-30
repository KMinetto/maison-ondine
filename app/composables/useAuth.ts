/*
 * Authentification Supabase : mot de passe, lien magique, réinitialisation.
 * Les liens reçus par e-mail reviennent sur /connexion/retour (ou /mot-de-passe pour la
 * réinitialisation) ; le client Supabase échange alors le code contre une session.
 */
import type { AuthError } from '@supabase/supabase-js';
import { authTexts } from '~/data/account';

export interface SignUpInput {
    firstName: string
    lastName: string
    email: string
    phone: string
    password: string
    smsReminders: boolean
}

/** « Rester connecté·e » décoché : la session s'arrête à la fermeture du navigateur */
const SESSION_ONLY = 'ondine-session-only';
const SESSION_ALIVE = 'ondine-session-alive';
/** Prénom affiché sur « Bon retour, … » */
const LAST_NAME_KEY = 'ondine-last-first-name';

export class AuthFailure extends Error {}

function toMessage(error: AuthError | null) {
    const code = error?.code ?? '';
    if (code === 'invalid_credentials') return authTexts.errors.credentials;
    if (code === 'email_not_confirmed') return authTexts.errors.notConfirmed;
    if (code === 'user_already_exists' || code === 'email_exists') return authTexts.errors.exists;
    if (code === 'weak_password') return authTexts.errors.weak;
    if (code.startsWith('over_') || error?.status === 429) return authTexts.errors.rateLimit;
    return authTexts.errors.generic;
}

export function useAuth() {
    const supabase = useSupabaseClient();
    const user = useSupabaseUser();
    const account = useState('account');

    const redirect = (path: string) => `${window.location.origin}${path}`;

    /** Met à jour l'utilisateur courant sans attendre l'événement de Supabase */
    async function refreshUser() {
        const { data } = await supabase.auth.getClaims();
        user.value = data?.claims ?? null;
    }

    async function signIn(email: string, password: string, remember: boolean) {
        const { error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
        if (error) throw new AuthFailure(toMessage(error));
        try {
            if (remember) localStorage.removeItem(SESSION_ONLY);
            else localStorage.setItem(SESSION_ONLY, '1');
            sessionStorage.setItem(SESSION_ALIVE, '1');
        } catch { /* stockage indisponible */ }
        await refreshUser();
    }

    /** Renvoie false si l'adresse a déjà un compte (Supabase ne le dit pas autrement) */
    async function signUp(input: SignUpInput) {
        const { data, error } = await supabase.auth.signUp({
            email: input.email.trim(),
            password: input.password,
            options: {
                emailRedirectTo: redirect('/connexion/retour'),
                data: {
                    first_name: input.firstName.trim(),
                    last_name: input.lastName.trim(),
                    phone: input.phone.trim(),
                    sms_reminders: input.smsReminders,
                },
            },
        });
        if (error) throw new AuthFailure(toMessage(error));
        if (data.user && !data.user.identities?.length) throw new AuthFailure(authTexts.errors.exists);
        rememberFirstName(input.firstName);
    }

    async function sendMagicLink(email: string) {
        const { error } = await supabase.auth.signInWithOtp({
            email: email.trim(),
            options: { emailRedirectTo: redirect('/connexion/retour') },
        });
        if (error) throw new AuthFailure(toMessage(error));
    }

    async function sendPasswordReset(email: string) {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
            redirectTo: redirect('/mot-de-passe?etape=nouveau'),
        });
        if (error) throw new AuthFailure(toMessage(error));
    }

    async function updatePassword(password: string) {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw new AuthFailure(toMessage(error));
    }

    /** Vérifie le mot de passe actuel avant de le changer depuis l'espace client */
    async function checkPassword(password: string) {
        const email = user.value?.email as string | undefined;
        if (!email) return false;
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        return !error;
    }

    async function updateEmail(email: string) {
        const { error } = await supabase.auth.updateUser(
            { email: email.trim() },
            { emailRedirectTo: redirect('/connexion/retour') },
        );
        if (error) throw new AuthFailure(toMessage(error));
    }

    async function signOut() {
        await supabase.auth.signOut();
        user.value = null;
        account.value = null;
        try {
            localStorage.removeItem(SESSION_ONLY);
        } catch { /* stockage indisponible */ }
        await navigateTo('/connexion');
    }

    function rememberFirstName(name: string) {
        try {
            if (name.trim()) localStorage.setItem(LAST_NAME_KEY, name.trim());
        } catch { /* stockage indisponible */ }
    }

    function lastFirstName() {
        try {
            return localStorage.getItem(LAST_NAME_KEY) ?? undefined;
        } catch {
            return undefined;
        }
    }

    return {
        user,
        signIn,
        signUp,
        sendMagicLink,
        sendPasswordReset,
        updatePassword,
        checkPassword,
        updateEmail,
        signOut,
        refreshUser,
        rememberFirstName,
        lastFirstName,
    };
}

export const sessionKeys = { SESSION_ONLY, SESSION_ALIVE };
