/*
 * Catalogue du tunnel (prestations, coiffeurs, règles), lu dans la base via /api/catalog.
 * Chargé une fois par visite : les pages du tunnel attendent `loadCatalog()` avant leur rendu,
 * les composants utilisent ensuite les accès synchrones.
 * Les pages vitrine prérendues gardent app/data/*.ts jusqu'au lot 5.
 */
import type { Catalog, CatalogCategory, CatalogService, CatalogStylist } from '#shared/types/booking';

export function useCatalog() {
    const catalog = useState<Catalog | null>('catalog', () => null);

    async function loadCatalog() {
        if (!catalog.value) catalog.value = await $fetch<Catalog>('/api/catalog');
        return catalog.value;
    }

    const categories = computed<CatalogCategory[]>(() => catalog.value?.categories ?? []);
    const services = computed<CatalogService[]>(() => categories.value.flatMap((category) => category.items));
    const stylists = computed<CatalogStylist[]>(() => catalog.value?.stylists ?? []);
    const rules = computed(() => catalog.value?.rules ?? { freeCancellationHours: 24, bufferMinutes: 30 });

    const findPrestation = (id: string | null | undefined) => services.value.find((item) => item.id === id);

    function getPrestation(id: string): CatalogService {
        const prestation = findPrestation(id);
        if (!prestation) throw new Error(`Prestation inconnue : ${id}`);
        return prestation;
    }

    function getCategoryOf(prestationId: string): CatalogCategory {
        const category = categories.value.find((item) => item.items.some((prestation) => prestation.id === prestationId));
        if (!category) throw new Error(`Prestation inconnue : ${prestationId}`);
        return category;
    }

    const getStylist = (id: string) => stylists.value.find((member) => member.id === id);

    return { loadCatalog, categories, services, stylists, rules, findPrestation, getPrestation, getCategoryOf, getStylist };
}
