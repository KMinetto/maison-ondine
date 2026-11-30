<template>
    <div class="sent">
        <svg aria-hidden="true" width="56" height="56" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.5" class="sent-icon">
            <circle cx="32" cy="32" r="30" />
            <path d="M19 33l9 9 17-19" stroke-linecap="round" stroke-linejoin="round" />
        </svg>
        <div class="sent-head">
            <h1 ref="heading" class="sent-title" tabindex="-1">{{ authTexts.sent.title }}</h1>
            <p class="sent-text">{{ message.before }}<strong>{{ message.email }}</strong>{{ message.after }}</p>
        </div>
        <div class="sent-actions">
            <BaseButton variant="outline" size="sm" @click="emit('back')">{{ authTexts.sent.back }}</BaseButton>
            <BaseButton size="sm" :disabled="resending" @click="resend">{{ authTexts.sent.resend }}</BaseButton>
        </div>
        <p v-if="status" class="sent-status" role="status">{{ status }}</p>
        <p class="sent-help">{{ authTexts.sent.help }}</p>
    </div>
</template>

<script setup lang="ts">
/* Écran « Vérifiez votre boîte mail » (maquette 12c), commun au lien magique, à l'inscription et au mot de passe oublié. */
import { authTexts } from '~/data/account';

const props = defineProps<{
    message: { before: string, email: string, after: string }
    /** Renvoie le lien ; lève une erreur avec un message à afficher en cas d'échec */
    onResend: () => Promise<void>
}>();

const emit = defineEmits<{ back: [] }>();

const heading = ref<HTMLElement>();
const resending = ref(false);
const status = ref('');

onMounted(() => heading.value?.focus());

async function resend() {
    resending.value = true;
    status.value = '';
    try {
        await props.onResend();
        status.value = authTexts.sent.resent;
    } catch (error) {
        status.value = error instanceof Error ? error.message : authTexts.errors.generic;
    } finally {
        resending.value = false;
    }
}
</script>

<style scoped>
.sent {
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    gap: 20px;
}

.sent-icon {
    color: var(--color-accent);
}

.sent-head {
    display: flex;
    flex-direction: column;
    gap: 10px;
}

.sent-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: clamp(38px, 3.4vw, 48px);
    font-weight: var(--fw-regular);
    line-height: 1.02;
    letter-spacing: -.015em;
}

.sent-title:focus {
    outline: none;
}

.sent-text {
    margin: 0;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.sent-text strong {
    font-weight: var(--fw-medium);
}

.sent-actions {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
    margin-top: 4px;
}

.sent-status {
    margin: 0;
    font-size: var(--fs-ui);
    color: var(--color-text-soft);
}

.sent-help {
    max-width: 420px;
    margin: 8px 0 0;
    padding-top: 18px;
    border-top: var(--line-soft);
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}
</style>
