<template>
    <div class="auth-layout">
        <SkipLink />
        <header class="auth-header">
            <NuxtLink to="/" class="auth-brand" :aria-label="`${site.name} — accueil`">{{ site.brand }}</NuxtLink>
            <NuxtLink to="/" class="auth-back">{{ authTexts.backToSite }}</NuxtLink>
        </header>
        <div class="auth-grid">
            <div class="auth-photo" aria-hidden="true">
                <ImagePlaceholder class="auth-photo-media" src="/images/connexion/salon-vertical.webp" :label="authPhotoLabel" sizes="50vw" loading="eager" />
                <p class="auth-quote">{{ authQuote }}</p>
            </div>
            <main id="contenu" class="auth-main" tabindex="-1">
                <slot />
            </main>
        </div>
        <ClientOnly>
            <CookieBanner />
        </ClientOnly>
    </div>
</template>

<script setup lang="ts">
/* Connexion, inscription, mot de passe : photo à gauche, formulaire à droite (maquette Connexion). */
import { authPhotoLabel, authQuote, authTexts } from '~/data/account';
import { site } from '~/data/site';
</script>

<style scoped>
.auth-layout {
    display: flex;
    flex-direction: column;
    min-height: 100dvh;
    background-color: var(--color-bg);
}

.auth-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 20px;
    border-bottom: var(--line-soft);
}

.auth-brand {
    font-family: var(--font-display);
    font-size: 17px;
    letter-spacing: var(--tracking-logo);
    text-transform: uppercase;
}

.auth-back {
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-text-muted);
    transition: color var(--transition);
}

.auth-back:hover {
    color: var(--color-text);
}

.auth-grid {
    flex: 1;
    display: grid;
    grid-template-columns: minmax(0, 1fr);
}

.auth-photo {
    display: none;
}

.auth-main {
    display: flex;
    flex-direction: column;
    justify-content: center;
    gap: 28px;
    width: 100%;
    max-width: 560px;
    margin: 0 auto;
    padding: 40px 20px 56px;
}

@media (min-width: 1024px) {
    .auth-header {
        padding: 20px 56px;
    }

    .auth-brand {
        font-size: 20px;
    }

    .auth-grid {
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
    }

    .auth-photo {
        position: relative;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
        min-height: 680px;
        padding: 48px;
    }

    .auth-photo-media {
        position: absolute;
        inset: 0;
    }

    .auth-quote {
        position: relative;
        max-width: 380px;
        margin: 0;
        padding: 26px 30px;
        border-radius: var(--radius-button);
        background: var(--color-bg);
        font-family: var(--font-display);
        font-style: italic;
        font-size: 26px;
        line-height: 1.35;
    }

    .auth-main {
        max-width: none;
        padding: 84px clamp(56px, 8.3vw, 120px);
    }
}
</style>

<style>
/* Éléments communs aux pages de connexion et de mot de passe */

/* Libellés longs (« Recevoir un lien de connexion par e-mail ») : retour à la ligne sur mobile */
.auth-main .btn--block {
    white-space: normal;
}

.auth-main .auth-head {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.auth-main .auth-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(38px, 3.4vw, 48px);
    font-weight: var(--fw-regular);
    line-height: 1.02;
    letter-spacing: -.015em;
}

.auth-main .auth-text {
    margin: 0;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.auth-main .auth-form {
    display: flex;
    flex-direction: column;
    gap: 18px;
}

.auth-main .auth-error {
    margin: 0;
    padding: 12px 14px;
    border-radius: var(--radius-button);
    background: var(--terre-cuite-clair);
    font-size: var(--fs-body-s);
    line-height: 1.5;
    color: var(--terre-cuite-fonce);
}

.auth-main .auth-link {
    align-self: center;
    padding-bottom: 3px;
    border-bottom: 1px solid var(--desactive);
    font-size: var(--fs-ui);
    letter-spacing: var(--tracking-link);
    color: var(--color-text-muted);
    transition: border-color var(--transition), color var(--transition);
}

.auth-main .auth-link:hover {
    border-color: var(--color-accent);
    color: var(--color-text);
}
</style>
