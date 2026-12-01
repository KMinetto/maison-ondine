/*
 * /robots.txt — généré pour pointer vers le sitemap de l'adresse réelle du site.
 * Espace client, administration et API ne sont pas à indexer.
 */
export default defineEventHandler((event) => {
    const site = (useRuntimeConfig(event).public.siteUrl as string) || getRequestURL(event).origin;
    setHeader(event, 'content-type', 'text/plain; charset=utf-8');
    return [
        'User-Agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /compte',
        'Disallow: /api/',
        'Disallow: /reservation/',
        '',
        `Sitemap: ${site}/sitemap.xml`,
        '',
    ].join('\n');
});
