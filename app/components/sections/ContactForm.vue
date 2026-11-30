<template>
    <div class="contact-form-box" :class="{ 'contact-form-box--sent': sent }">
        <div v-if="sent" ref="successPanel" class="contact-success" tabindex="-1">
            <svg class="contact-success-icon" aria-hidden="true" width="60" height="60" viewBox="0 0 64 64" fill="none">
                <circle cx="32" cy="32" r="30" />
                <path d="M19 33l9 9 17-19" stroke-linecap="round" stroke-linejoin="round" />
            </svg>
            <h2 class="contact-success-title">Message envoyé</h2>
            <p class="contact-success-text">
                Merci {{ firstName }}. Nous vous répondons à {{ form.email }} {{ responseDelay }}.
            </p>
            <div class="contact-success-actions">
                <BaseButton to="/" variant="outline" size="sm">Retour à l'accueil</BaseButton>
                <BaseButton size="sm" @click="reset">Écrire un autre message</BaseButton>
            </div>
        </div>

        <form v-else class="contact-form" novalidate @submit.prevent="submit">
            <div class="contact-form-head">
                <h2 class="contact-form-title">Écrivez-nous</h2>
                <div v-if="errorCount || serverError" ref="summary" class="contact-alert" role="alert" tabindex="-1">
                    {{ errorCount ? errorSummary : serverError }}
                </div>
            </div>

            <FormField v-model="form.name" label="Prénom & nom" placeholder="Camille Réault" autocomplete="name" :error="errors.name" required />
            <FormField
                v-model="form.phone"
                label="Téléphone"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                optional
                placeholder="06 00 00 00 00"
                :error="errors.phone"
            />
            <FormField
                v-model="form.email"
                class="contact-span"
                label="E-mail"
                type="email"
                autocomplete="email"
                placeholder="camille@exemple.fr"
                :error="errors.email"
                required
            />
            <SelectField v-model="form.subject" class="contact-span" label="Sujet" :options="contactSubjects" />
            <FormField
                v-model="form.message"
                class="contact-span"
                label="Votre message"
                multiline
                placeholder="Dites-nous ce que vous imaginez…"
                :error="errors.message"
                required
            />
            <CheckField v-model="form.consent" class="contact-span" :error="errors.consent" required>
                J'accepte que Maison Ondine utilise ces informations pour répondre à ma demande.
                <NuxtLink to="/mentions-legales#confidentialite">Politique de confidentialité</NuxtLink>
            </CheckField>

            <div class="contact-trap" aria-hidden="true">
                <label>Site web <input v-model="form.website" type="text" name="website" tabindex="-1" autocomplete="off"></label>
            </div>

            <div class="contact-span contact-submit">
                <span class="contact-delay">{{ site.responseTime }}</span>
                <BaseButton type="submit" :disabled="sending">{{ sending ? 'Envoi…' : 'Envoyer le message' }}</BaseButton>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
import { contactErrors, contactSubjects } from '~/data/contact';
import { site } from '~/data/site';

/* Validation dans le navigateur, puis envoi au salon par /api/contact (e-mail Brevo). */
const emptyForm = () => ({
    name: '',
    phone: '',
    email: '',
    subject: contactSubjects[0]!.value,
    message: '',
    consent: false,
    /* Champ piège, invisible : rempli seulement par les robots */
    website: '',
});

const form = reactive(emptyForm());
const errors = reactive<Partial<Record<keyof ReturnType<typeof emptyForm>, string>>>({});
const sent = ref(false);
const sending = ref(false);
const serverError = ref('');
const summary = ref<HTMLElement | null>(null);
const successPanel = ref<HTMLElement | null>(null);

const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

const errorCount = computed(() => Object.values(errors).filter(Boolean).length);
const errorSummary = computed(() => {
    const count = errorCount.value;
    const words = ['', 'Un champ est', 'Deux champs sont', 'Trois champs sont', 'Quatre champs sont', 'Cinq champs sont'];
    return `${words[count] ?? `${count} champs sont`} à corriger avant l'envoi.`;
});

const firstName = computed(() => form.name.trim().split(/\s+/)[0]);
const responseDelay = computed(() => site.responseTime.replace(/^Réponse /, '').replace(/\.$/, ''));

function validate() {
    for (const key of Object.keys(errors) as (keyof typeof errors)[]) delete errors[key];

    if (!form.name.trim()) errors.name = contactErrors.name;
    if (form.phone.trim() && form.phone.replace(/\D/g, '').length !== 10) errors.phone = contactErrors.phone;
    if (!form.email.trim()) errors.email = contactErrors.emailMissing;
    else if (!EMAIL.test(form.email.trim())) errors.email = contactErrors.email;
    if (!form.message.trim()) errors.message = contactErrors.message;
    if (!form.consent) errors.consent = contactErrors.consent;

    return errorCount.value === 0;
}

async function submit() {
    if (!validate()) {
        await nextTick();
        summary.value?.focus();
        return;
    }

    sending.value = true;
    serverError.value = '';
    try {
        await $fetch('/api/contact', { method: 'POST', body: { ...form } });
    } catch {
        serverError.value = contactErrors.server;
        await nextTick();
        summary.value?.focus();
        return;
    } finally {
        sending.value = false;
    }

    sent.value = true;
    await nextTick();
    successPanel.value?.focus();
}

function reset() {
    Object.assign(form, emptyForm());
    serverError.value = '';
    sent.value = false;
}
</script>

<style scoped>
.contact-form-box {
    padding: 24px 20px;
    border: var(--line);
    border-radius: var(--radius-card);
    background-color: var(--color-surface);
}

.contact-form {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

.contact-form-head {
    display: flex;
    flex-direction: column;
    gap: 12px;
}

.contact-form-title {
    font-size: 28px;
    line-height: 1.12;
}

.contact-alert {
    padding: 14px 16px;
    border: var(--line-width) solid var(--color-danger);
    border-radius: var(--radius-button);
    background-color: var(--terre-cuite-clair);
    font-size: var(--fs-body-s);
    color: var(--terre-cuite-fonce);
}

.contact-submit {
    display: flex;
    flex-direction: column-reverse;
    align-items: stretch;
    gap: 14px;
}

.contact-delay {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

/* Champ piège hors écran */
.contact-trap {
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
}

/* Succès */
.contact-success {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    padding: 48px 8px;
    text-align: center;
}

.contact-success:focus {
    outline: none;
}

.contact-success-icon {
    stroke: var(--color-accent);
    stroke-width: 1.5;
}

.contact-success-title {
    font-size: 38px;
    line-height: 1.12;
}

.contact-success-text {
    max-width: 360px;
    font-size: var(--fs-input);
    line-height: 1.7;
    color: var(--color-text-soft);
    text-wrap: pretty;
}

.contact-success-actions {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: 12px;
    margin-top: 10px;
}

@media (min-width: 640px) {
    .contact-form-box {
        padding: 40px;
    }

    .contact-form {
        grid-template-columns: 1fr 1fr;
    }

    .contact-form-head,
    .contact-span {
        grid-column: span 2;
    }

    .contact-form-title {
        font-size: 30px;
    }

    .contact-submit {
        flex-direction: row;
        justify-content: space-between;
        align-items: center;
    }

    .contact-success {
        padding: 72px 48px;
    }
}
</style>
