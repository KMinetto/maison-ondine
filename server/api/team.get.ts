/*
 * GET /api/team — membres affichés sur la page « L'équipe ».
 */
import { serverSupabaseServiceRole } from '#supabase/server';

interface PublicMember {
    id: string
    name: string
    fullName?: string
    role: string
    specialties: string
    color: string
    image?: string
    bookable: boolean
}

export default defineEventHandler(async (event): Promise<PublicMember[]> => {
    const db = serverSupabaseServiceRole(event);
    const rows = must(await db.from('staff_members')
        .select('id, name, full_name, role, specialties, color, image, bookable')
        .eq('shown_on_team_page', true)
        .order('position')) as { id: string, name: string, full_name: string | null, role: string, specialties: string, color: string, image: string | null, bookable: boolean }[];
    return rows.map((row) => ({
        id: row.id,
        name: row.name,
        fullName: row.full_name ?? undefined,
        role: row.role,
        specialties: row.specialties,
        color: row.color,
        image: row.image ?? undefined,
        bookable: row.bookable,
    }));
});
