<template>
    <div>
        <section v-if="!decided" class="banner" role="region" :aria-label="cookieBanner.title">
            <div class="banner-text">
                <h2 class="banner-title">{{ cookieBanner.title }}</h2>
                <p class="banner-body">
                    {{ cookieBanner.text }}
                    <NuxtLink :to="cookieBanner.moreLink">{{ cookieBanner.more }}</NuxtLink>
                </p>
            </div>
            <div class="banner-actions">
                <BaseButton variant="outline" size="sm" @click="rejectAll">{{ cookieBanner.rejectAll }}</BaseButton>
                <BaseButton variant="outline" size="sm" @click="openPreferences">{{ cookieBanner.customize }}</BaseButton>
                <BaseButton size="sm" @click="acceptAll">{{ cookieBanner.acceptAll }}</BaseButton>
            </div>
        </section>

        <dialog ref="dialog" class="prefs" aria-labelledby="prefs-title" @close="preferencesOpen = false">
            <form method="dialog" class="prefs-inner" @submit.prevent="saveChoices">
                <div class="prefs-head">
                    <h2 id="prefs-title" class="prefs-title">{{ cookieBanner.preferencesTitle }}</h2>
                    <button type="button" class="prefs-close" :aria-label="cookieBanner.close" @click="preferencesOpen = false">
                        <span aria-hidden="true">✕</span>
                    </button>
                </div>
                <div class="prefs-list">
                    <div class="prefs-row">
                        <span class="prefs-row-text">
                            <span class="prefs-label">{{ cookieBanner.necessary.label }}</span>
                            <span class="prefs-desc">{{ cookieBanner.necessary.text }}</span>
                        </span>
                        <span class="prefs-state">{{ cookieBanner.necessary.state }}</span>
                    </div>
                    <SwitchField
                        v-model="choices.externalMedia"
                        class="prefs-switch"
                        :label="cookieBanner.externalMedia.label"
                        :description="cookieBanner.externalMedia.text"
                    />
                </div>
                <div class="prefs-actions">
                    <BaseButton variant="outline" size="sm" @click="rejectAll">{{ cookieBanner.rejectAll }}</BaseButton>
                    <BaseButton type="submit" size="sm">{{ cookieBanner.save }}</BaseButton>
                </div>
            </form>
        </dialog>
    </div>
</template>

<script setup lang="ts">
import { cookieBanner } from '~/data/cookies';

const { decided, externalMedia, preferencesOpen, acceptAll, rejectAll, save, openPreferences } = useConsent();

const dialog = ref<HTMLDialogElement | null>(null);
const choices = reactive({ externalMedia: externalMedia.value });

watch(preferencesOpen, (open) => {
    if (!dialog.value) return;
    if (open) {
        choices.externalMedia = externalMedia.value;
        dialog.value.showModal();
    } else if (dialog.value.open) {
        dialog.value.close();
    }
});

function saveChoices() {
    save({ externalMedia: choices.externalMedia });
}
</script>

<style scoped>
.banner {
    position: fixed;
    left: 12px;
    right: 12px;
    bottom: 12px;
    z-index: 200;
    display: flex;
    flex-direction: column;
    gap: 18px;
    padding: 22px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    box-shadow: 0 20px 50px rgb(36 31 27 / .14);
}

.banner-text {
    display: flex;
    flex-direction: column;
    gap: 8px;
    max-width: 760px;
}

.banner-title {
    font-size: 22px;
    line-height: 1.12;
}

.banner-body {
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.banner-body a,
.prefs a {
    color: var(--color-accent);
    border-bottom: var(--line-width) solid currentColor;
}

.banner-actions {
    display: grid;
    grid-template-columns: 1fr;
    gap: 10px;
}

/* Fenêtre de préférences (dialog natif : focus piégé, Échap) */
.prefs {
    width: min(500px, calc(100% - 24px));
    max-height: calc(100% - 24px);
    margin: auto;
    padding: 0;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-paper);
    color: var(--color-text);
    box-shadow: 0 30px 70px rgb(36 31 27 / .18);
}

.prefs::backdrop {
    background-color: rgb(36 31 27 / .4);
}

.prefs-inner {
    display: flex;
    flex-direction: column;
    gap: 16px;
    padding: 28px 24px;
}

.prefs-head {
    display: flex;
    justify-content: space-between;
    align-items: flex-start;
    gap: 16px;
}

.prefs-title {
    font-size: 28px;
    line-height: 1.12;
}

.prefs-close {
    width: 36px;
    height: 36px;
    margin: -6px -8px 0 0;
    border: 0;
    background: transparent;
    font-size: 18px;
    cursor: pointer;
}

.prefs-list {
    border-bottom: var(--line);
}

.prefs-row {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 30px;
    padding: 18px 0;
    border-top: var(--line);
}

.prefs-row-text {
    display: flex;
    flex-direction: column;
    gap: 3px;
}

.prefs-label {
    font-size: var(--fs-input);
}

.prefs-desc {
    font-size: var(--fs-ui);
    line-height: 1.5;
    color: var(--color-text-muted);
}

.prefs-state {
    font-size: var(--fs-small);
    white-space: nowrap;
    color: var(--color-text-muted);
}

.prefs :deep(.prefs-switch) {
    padding: 18px 0;
}

.prefs :deep(.prefs-switch .switch-label) {
    font-size: var(--fs-input);
}

.prefs :deep(.prefs-switch .switch-description) {
    font-size: var(--fs-ui);
}

.prefs-actions {
    display: flex;
    justify-content: space-between;
    gap: 10px;
    margin-top: 6px;
}

@media (min-width: 640px) {
    .banner {
        left: 24px;
        right: 24px;
        bottom: 24px;
        padding: 28px 32px;
    }

    .banner-actions {
        display: flex;
    }

    .prefs-inner {
        padding: 34px 36px;
    }
}

@media (min-width: 1024px) {
    .banner {
        flex-direction: row;
        align-items: center;
        justify-content: space-between;
        gap: 48px;
    }

    .banner-title {
        font-size: 26px;
    }
}
</style>
