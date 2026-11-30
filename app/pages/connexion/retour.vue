<template>
    <div class="callback" role="status">
        <h1 class="callback-title">{{ failed ? authTexts.sent.title : authTexts.callback.title }}</h1>
        <template v-if="failed">
            <p class="callback-text">{{ authTexts.callback.failed }}</p>
            <BaseButton to="/connexion" variant="outline" size="sm">{{ authTexts.sent.back }}</BaseButton>
        </template>
    </div>
</template>

<script setup lang="ts">
/*
 * Retour d'un lien e-mail (connexion, confirmation d'inscription ou de nouvelle adresse).
 * Le client Supabase échange le code de l'URL contre une session au chargement ; on attend
 * l'utilisateur puis on ouvre l'espace client.
 */
import { authTexts } from '~/data/account';

definePageMeta({ layout: 'auth' });
useSeoMeta({ title: 'Connexion', robots: 'noindex' });

const route = useRoute();
const { refreshUser, user } = useAuth();
const failed = ref(Boolean(route.query.error || route.query.error_description));

onMounted(async () => {
    if (failed.value) return;
    await refreshUser();
    if (user.value) await navigateTo(safeNext(route.query.suite), { replace: true });
    else failed.value = true;
});
</script>

<style scoped>
.callback {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
}

.callback-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(38px, 3.4vw, 48px);
    font-weight: var(--fw-regular);
    line-height: 1.02;
}

.callback-text {
    margin: 0;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
}
</style>
