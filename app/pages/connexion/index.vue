<template>
    <AuthSent
        v-if="sent"
        :message="sent === 'magic' ? authTexts.sent.magic(email) : authTexts.sent.signup(email)"
        :on-resend="resend"
        @back="sent = null"
    />
    <template v-else>
        <nav class="auth-tabs" :aria-label="`${authTexts.tabs.login} ou ${authTexts.tabs.signup}`">
            <NuxtLink :to="{ query: { ...route.query, mode: undefined } }" class="auth-tab" :aria-current="!signup ? 'page' : undefined">
                {{ authTexts.tabs.login }}
            </NuxtLink>
            <NuxtLink :to="{ query: { ...route.query, mode: 'inscription' } }" class="auth-tab" :aria-current="signup ? 'page' : undefined">
                {{ authTexts.tabs.signup }}
            </NuxtLink>
        </nav>

        <div class="auth-head">
            <h1 class="auth-title">{{ signup ? authTexts.signup.title : authTexts.login.title(firstName) }}</h1>
            <p class="auth-text">{{ signup ? authTexts.signup.text : authTexts.login.text }}</p>
        </div>

        <!-- Connexion -->
        <template v-if="!signup">
            <form class="auth-form" novalidate @submit.prevent="login">
                <FormField v-model="email" :label="authTexts.fields.email" type="email" autocomplete="email" :error="errors.email" required />
                <FormField v-model="password" :label="authTexts.fields.password" type="password" autocomplete="current-password" :error="errors.password" required />
                <div class="auth-row">
                    <CheckField v-model="remember" :label="authTexts.login.remember" />
                    <NuxtLink to="/mot-de-passe" class="auth-link">{{ authTexts.login.forgot }}</NuxtLink>
                </div>
                <p v-if="formError" class="auth-error" role="alert">{{ formError }}</p>
                <BaseButton type="submit" block :disabled="busy">{{ authTexts.login.submit }}</BaseButton>
            </form>
            <div class="auth-or" aria-hidden="true">{{ authTexts.login.or }}</div>
            <BaseButton variant="outline" block :disabled="busy" @click="magic">{{ authTexts.login.magic }}</BaseButton>
            <p class="auth-note">{{ authTexts.login.magicNote }}</p>
        </template>

        <!-- Création de compte -->
        <form v-else class="auth-form auth-form--grid" novalidate @submit.prevent="register">
            <FormField v-model="form.firstName" :label="authTexts.fields.firstName" autocomplete="given-name" :error="errors.firstName" required />
            <FormField v-model="form.lastName" :label="authTexts.fields.lastName" autocomplete="family-name" />
            <FormField v-model="email" class="auth-span" :label="authTexts.fields.email" type="email" autocomplete="email" placeholder="camille@exemple.fr" :error="errors.email" required />
            <FormField v-model="form.phone" class="auth-span" :label="authTexts.fields.phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="06 00 00 00 00" :error="errors.phone" required />
            <FormField v-model="password" class="auth-span" :label="authTexts.fields.password" type="password" autocomplete="new-password" :placeholder="authTexts.fields.passwordHint" :error="errors.password" required />
            <div class="auth-span auth-checks">
                <CheckField v-model="form.terms" :error="errors.terms" required>
                    {{ authTexts.signup.termsBefore }}<NuxtLink to="/mentions-legales" class="auth-inline-link">{{ authTexts.signup.termsLink }}</NuxtLink>{{ authTexts.signup.termsAfter }}
                </CheckField>
                <CheckField v-model="form.sms" :label="authTexts.signup.sms" />
            </div>
            <p v-if="formError" class="auth-span auth-error" role="alert">{{ formError }}</p>
            <BaseButton type="submit" class="auth-span" block :disabled="busy">{{ authTexts.signup.submit }}</BaseButton>
        </form>
    </template>
</template>

<script setup lang="ts">
import { authTexts } from '~/data/account';
import { AuthFailure } from '~/composables/useAuth';

definePageMeta({ layout: 'auth', middleware: 'guest' });
useSeoMeta({ title: 'Connexion', robots: 'noindex' });

const route = useRoute();
const { signIn, signUp, sendMagicLink, lastFirstName } = useAuth();

const signup = computed(() => route.query.mode === 'inscription');
const firstName = ref<string>();
onMounted(() => (firstName.value = lastFirstName()));

const email = ref('');
const password = ref('');
const remember = ref(true);
const form = reactive({ firstName: '', lastName: '', phone: '', terms: false, sms: true });

const busy = ref(false);
const formError = ref('');
const sent = ref<'magic' | 'signup' | null>(null);
const errors = reactive<Partial<Record<'email' | 'password' | 'firstName' | 'phone' | 'terms', string>>>({});

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

function reset() {
    formError.value = '';
    for (const key of Object.keys(errors) as (keyof typeof errors)[]) delete errors[key];
}

watch(signup, reset);

function focusInvalid() {
    nextTick(() => document.querySelector<HTMLElement>('.auth-form [aria-invalid="true"]')?.focus());
}

function checkEmail() {
    if (!EMAIL.test(email.value.trim())) errors.email = authTexts.errors.email;
    return !errors.email;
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

async function login() {
    reset();
    checkEmail();
    if (!password.value) errors.password = authTexts.errors.credentials;
    if (Object.keys(errors).length) return focusInvalid();

    await run(async () => {
        await signIn(email.value, password.value, remember.value);
        await navigateTo(safeNext(route.query.suite));
    });
}

async function magic() {
    reset();
    if (!checkEmail()) return focusInvalid();
    await run(async () => {
        await sendMagicLink(email.value);
        sent.value = 'magic';
    });
}

async function register() {
    reset();
    if (!form.firstName.trim()) errors.firstName = authTexts.errors.firstName;
    checkEmail();
    if (form.phone.replace(/\D/g, '').length !== 10) errors.phone = authTexts.errors.phone;
    if (password.value.length < 12) errors.password = authTexts.errors.password;
    if (!form.terms) errors.terms = authTexts.errors.terms;
    if (Object.keys(errors).length) return focusInvalid();

    await run(async () => {
        await signUp({
            firstName: form.firstName,
            lastName: form.lastName,
            email: email.value,
            phone: form.phone,
            password: password.value,
            smsReminders: form.sms,
        });
        sent.value = 'signup';
    });
}

/** Lien magique : nouvel envoi. Inscription : Supabase renvoie le lien de confirmation. */
async function resend() {
    if (sent.value === 'magic') return sendMagicLink(email.value);
    const { error } = await useSupabaseClient().auth.resend({ type: 'signup', email: email.value.trim() });
    if (error) throw new AuthFailure(authTexts.errors.rateLimit);
}
</script>

<style scoped>
.auth-tabs {
    display: flex;
}

.auth-tab {
    flex: 1;
    padding: 14px 0;
    border-bottom: 2px solid var(--lin);
    text-align: center;
    font-size: var(--fs-small);
    letter-spacing: .14em;
    text-transform: uppercase;
    color: var(--color-text-muted);
    transition: color var(--transition), border-color var(--transition);
}

.auth-tab:hover {
    color: var(--color-text);
}

.auth-tab[aria-current='page'] {
    border-bottom-color: var(--color-accent);
    color: var(--color-text);
}

.auth-form.auth-form--grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 16px;
}

.auth-row {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
}

.auth-row .auth-link {
    align-self: auto;
}

.auth-inline-link {
    border-bottom: 1px solid var(--color-accent);
    color: var(--color-accent);
}

.auth-or {
    display: flex;
    align-items: center;
    gap: 14px;
    font-size: var(--fs-small);
    letter-spacing: var(--tracking-button);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.auth-or::before,
.auth-or::after {
    content: '';
    flex: 1;
    height: 1px;
    background: var(--lin);
}

.auth-note {
    margin: 0;
    text-align: center;
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.auth-checks {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 18px;
    border-top: var(--line-soft);
}

@media (min-width: 640px) {
    .auth-form.auth-form--grid {
        grid-template-columns: 1fr 1fr;
    }

    .auth-span {
        grid-column: span 2;
    }
}
</style>
