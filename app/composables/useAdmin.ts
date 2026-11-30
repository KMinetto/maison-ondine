/*
 * Session de l'administration (rôle, équipe présente, listes de référence), partagée entre les pages.
 */
import type { AdminSession, StaffRole } from '#shared/types/admin';

export type * from '#shared/types/admin';

export function useAdmin() {
    const session = useState<AdminSession | null>('admin-session', () => null);
    const request = useRequestFetch();

    async function loadSession(force = false) {
        if (!session.value || force) session.value = await request<AdminSession>('/api/admin/session');
        return session.value;
    }

    const can = (...roles: StaffRole[]) => Boolean(session.value && roles.includes(session.value.role));
    const staffById = (id: string | null | undefined) => session.value?.staff.find((member) => member.id === id);
    const serviceById = (id: string | null | undefined) => session.value?.services.find((service) => service.id === id);

    return { session, loadSession, can, staffById, serviceById };
}
