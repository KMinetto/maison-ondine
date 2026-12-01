/*
 * Titre et description d'une page publique, repris pour les aperçus de partage (Open Graph).
 * L'image, l'URL et le nom du site sont définis une fois dans app.vue.
 */
export function usePageSeo(title: string, description: string) {
    useSeoMeta({
        title,
        description,
        ogTitle: `${title} · Maison Ondine`,
        ogDescription: description,
    });
}
