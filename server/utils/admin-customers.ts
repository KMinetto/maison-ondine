/*
 * Statistiques clients pour l'administration : visites, rythme, étiquettes.
 * Calculées à la volée (quelques milliers de lignes au plus pour un salon).
 */
import type { SupabaseClient } from '@supabase/supabase-js';
import type { CustomerTag } from '#shared/types/admin';
import type { BookingStatus } from '#shared/types/booking';

const DAY = 86_400_000;

/** Lit toutes les lignes d'une requête, par pages de 1000 (limite de l'API Supabase) */
export async function fetchAll<T>(build: (from: number, to: number) => PromiseLike<{ data: T[] | null, error: { message: string } | null }>) {
    const rows: T[] = [];
    for (let from = 0; ; from += 1000) {
        const { data, error } = await build(from, from + 999);
        if (error) throw dbError(error.message);
        rows.push(...(data ?? []));
        if (!data || data.length < 1000) return rows;
    }
}

export interface VisitRow {
    customer_id: string
    starts_at: string
    status: BookingStatus
    price: number | string | null
}

export interface CustomerStats {
    visits: number
    spent: number
    lastVisit: string | null
    nextVisit: string | null
    nextCancelled: boolean
    rhythmWeeks: number | null
}

/** Visite honorée : terminée, ou confirmée et passée */
export const isVisit = (row: VisitRow, now: number) => row.status === 'completed' || (row.status === 'confirmed' && Date.parse(row.starts_at) <= now);

export function statsFor(rows: VisitRow[], now = Date.now()): CustomerStats {
    const visits = rows.filter((row) => isVisit(row, now)).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const upcoming = rows.filter((row) => Date.parse(row.starts_at) > now).sort((a, b) => a.starts_at.localeCompare(b.starts_at));
    const next = upcoming.find((row) => row.status === 'pending' || row.status === 'confirmed');
    let rhythmWeeks: number | null = null;
    if (visits.length >= 2) {
        const span = Date.parse(visits.at(-1)!.starts_at) - Date.parse(visits[0]!.starts_at);
        rhythmWeeks = Math.max(1, Math.round(span / (visits.length - 1) / (7 * DAY)));
    }
    return {
        visits: visits.length,
        spent: visits.reduce((sum, row) => sum + Number(row.price ?? 0), 0),
        lastVisit: visits.length ? toParis(new Date(visits.at(-1)!.starts_at)).day : null,
        nextVisit: next ? toParis(new Date(next.starts_at)).day : null,
        nextCancelled: !next && upcoming.some((row) => row.status === 'cancelled'),
        rhythmWeeks,
    };
}

/**
 * Étiquettes : régulier (3 visites et plus, rythme tenu), nouveau (au plus une visite, fiche de moins de 90 jours),
 * à relancer (aucun rendez-vous prévu et rythme dépassé de 2 semaines, ou 12 semaines sans visite), carte cadeau.
 */
export function tagsFor(stats: CustomerStats, createdAt: string, giftBalance: number, now = Date.now()): CustomerTag[] {
    const tags: CustomerTag[] = [];
    const sinceLast = stats.lastVisit ? (now - Date.parse(stats.lastVisit)) / DAY : null;
    const limit = stats.rhythmWeeks ? (stats.rhythmWeeks + 2) * 7 : 12 * 7;
    const lapsed = !stats.nextVisit && sinceLast !== null && sinceLast > limit;

    if (lapsed) tags.push('lapsed');
    else if (stats.visits >= 3) tags.push('regular');
    if (stats.visits <= 1 && now - Date.parse(createdAt) < 90 * DAY) tags.push('new');
    if (giftBalance > 0) tags.push('gift');
    return tags;
}

/** Couleur de pastille : celle du coiffeur habituel */
export const avatarColor = (staffColor: string | undefined) => staffColor ?? '#8C7A5E';

export type Db = SupabaseClient;
