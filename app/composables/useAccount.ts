/*
 * Données de l'espace client (/api/account), partagées entre les trois pages du compte.
 */
import type { Account, AccountIdentityUpdate, AccountPreferences } from '#shared/types/account';

export type { Account, AccountAppointment, AccountPreferences } from '#shared/types/account';

export function useAccount() {
    const account = useState<Account | null>('account', () => null);
    // Transmet le cookie de session lors du rendu serveur
    const request = useRequestFetch();

    async function loadAccount(force = false) {
        if (!account.value || force) account.value = await request<Account>('/api/account');
        return account.value;
    }

    async function saveIdentity(update: AccountIdentityUpdate) {
        const { updatedAt } = await $fetch<{ updatedAt: string }>('/api/account', { method: 'PATCH', body: update });
        if (account.value) Object.assign(account.value, update, { updatedAt });
    }

    async function savePreferences(preferences: AccountPreferences) {
        await $fetch('/api/account/preferences', { method: 'PATCH', body: preferences });
        if (account.value) account.value.preferences = { ...preferences };
    }

    async function addGiftCard(code: string) {
        await $fetch('/api/account/gift-card', { method: 'POST', body: { code } });
        await loadAccount(true);
    }

    async function deleteAccount() {
        await $fetch('/api/account', { method: 'DELETE' });
        account.value = null;
    }

    return { account, loadAccount, saveIdentity, savePreferences, addGiftCard, deleteAccount };
}
