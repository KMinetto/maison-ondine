/** Page de retour après connexion : chemin interne uniquement (pas de redirection vers un autre site) */
export function safeNext(value: unknown, fallback = '/compte') {
    return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//') ? value : fallback;
}
