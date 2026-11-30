<template>
    <AuthSent v-if="sent" :message="authTexts.sent.reset(email)" :on-resend="() => sendPasswordReset(email)" @back="navigateTo('/connexion')" />

    <template v-else>
        <div class="auth-head">
            <h1 class="auth-title">{{ choosing ? authTexts.reset.title : authTexts.forgot.title }}</h1>
            <p class="auth-text">{{ choosing ? authTexts.reset.text : authTexts.forgot.text }}</p>
        </div>

        <!-- Lien reçu : choix du nouveau mot de passe -->
        <form v-if="choosing" class="auth-form" novalidate @submit.prevent="save">
            <FormField v-model="password" :label="authTexts.fields.newPassword" type="password" autocomplete="new-password" :placeholder="authTexts.fields.passwordHint" :error="errors.password" required />
            <FormField v-model="confirm" :label="authTexts.fields.confirm" type="password" autocomplete="new-password" :error="errors.confirm" required />
            <p v-if="formError" class="auth-error" role="alert">{{ formError }}</p>
            <BaseButton type="submit" block :disabled="busy">{{ authTexts.reset.submit }}</BaseButton>
        </form>

        <!-- Demande du lien -->
        <form v-else class="auth-form" novalidate @submit.prevent="request">
            <FormField v-model="email" :label="authTexts.fields.email" type="email" autocomplete="email" :error="errors.email" required />
            <p v-if="formError" class="auth-error" role="alert">{{ formError }}</p>
            <BaseButton type="submit" block :disabled="busy">{{ authTexts.forgot.submit }}</BaseButton>
            <NuxtLink to="/connexion" class="auth-link">{{ authTexts.sent.back }}</NuxtLink>
        </form>
    </template>
</template>

<script setup lang="ts">
/* Mot de passe oublié (maquette 12c) et choix du nouveau mot de passe après le lien reçu. */
import { authTexts } from '~/data/account';
import { AuthFailure } from '~/composables/useAuth';

definePageMeta({ layout: 'auth' });
useSeoMeta({ title: 'Mot de passe', robots: 'noindex' });

const route = useRoute();
const { sendPasswordReset, updatePassword, refreshUser, user } = useAuth();

const choosing = computed(() => route.query.etape === 'nouveau');
const email = ref('');
const password = ref('');
const confirm = ref('');
const busy = ref(false);
const sent = ref(false);
const formError = ref('');
const errors = reactive<Partial<Record<'email' | 'password' | 'confirm', string>>>({});

onMounted(async () => {
    if (!choosing.value) return;
    await refreshUser();
    if (!user.value) formError.value = authTexts.reset.expired;
});

function reset() {
    formError.value = '';
    for (const key of Object.keys(errors) as (keyof typeof errors)[]) delete errors[key];
}

async function run(action: () => Promise<void>) {
    busy.value = true;
    try {
        await action();
    } catch (error) {
        formError.value = error instanceof AuthFailure ? error.message : authTexts.errors.generic;
    } finally {
        busy.value = false;
    }
}

async function request() {
    reset();
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.value.trim())) {
        errors.email = authTexts.errors.email;
        return;
    }
    await run(async () => {
        await sendPasswordReset(email.value);
        sent.value = true;
    });
}

async function save() {
    reset();
    if (password.value.length < 12) errors.password = authTexts.errors.password;
    else if (password.value !== confirm.value) errors.confirm = authTexts.errors.confirm;
    if (Object.keys(errors).length) return;
    if (!user.value) {
        formError.value = authTexts.reset.expired;
        return;
    }
    await run(async () => {
        await updatePassword(password.value);
        await navigateTo('/compte');
    });
}
</script>

