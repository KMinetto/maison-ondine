<template>
    <div class="customer">
        <div class="customer-grid">
            <FormField
                v-model="customer.name"
                label="Prénom & nom"
                placeholder="Camille Réault"
                autocomplete="name"
                :error="errors.name"
                required
            />
            <FormField
                v-model="customer.phone"
                label="Téléphone"
                type="tel"
                inputmode="tel"
                autocomplete="tel"
                placeholder="06 00 00 00 00"
                :error="errors.phone"
                required
            />
            <FormField
                v-model="customer.email"
                class="customer-span"
                label="E-mail"
                type="email"
                autocomplete="email"
                placeholder="camille@exemple.fr"
                :error="errors.email"
                required
            />
            <FormField
                v-model="customer.notes"
                class="customer-span"
                :label="bookingTexts.step3.notes"
                optional
                multiline
                :rows="3"
                :placeholder="bookingTexts.step3.notesPlaceholder"
            />
        </div>
        <div class="customer-checks">
            <CheckField v-model="acceptTerms" :error="errors.terms" required>
                <span class="hide-mobile">{{ bookingTexts.step3.terms }}</span>
                <span class="only-mobile">{{ bookingTexts.step3.termsShort }}</span>
            </CheckField>
            <CheckField v-model="customer.smsReminder" :label="bookingTexts.step3.sms" />
        </div>
        <!-- Champ piège : invisible et hors du parcours clavier, seuls les robots le remplissent -->
        <div class="customer-trap" aria-hidden="true">
            <label>Site web <input v-model="website" type="text" name="website" tabindex="-1" autocomplete="off"></label>
        </div>
    </div>
</template>

<script setup lang="ts">
import { bookingTexts } from '~/data/booking';
import { contactErrors } from '~/data/contact';
import type { Customer } from '~/composables/useBooking';

const customer = defineModel<Customer>('customer', { required: true });
const acceptTerms = defineModel<boolean>('acceptTerms', { required: true });
const website = defineModel<string>('website', { default: '' });

const errors = reactive<Partial<Record<'name' | 'phone' | 'email' | 'terms', string>>>({});
const EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;

/** Vérifie les champs ; renvoie false et affiche les erreurs si besoin */
function validate() {
    for (const key of Object.keys(errors) as (keyof typeof errors)[]) delete errors[key];
    const value = customer.value;

    if (!value.name.trim()) errors.name = contactErrors.name;
    if (value.phone.replace(/\D/g, '').length !== 10) errors.phone = contactErrors.phone;
    if (!value.email.trim()) errors.email = contactErrors.emailMissing;
    else if (!EMAIL.test(value.email.trim())) errors.email = contactErrors.email;
    if (!acceptTerms.value) errors.terms = bookingTexts.step3.termsError;

    const valid = !Object.values(errors).some(Boolean);
    if (!valid) nextTick(() => document.querySelector<HTMLElement>('.customer [aria-invalid="true"]')?.focus());
    return valid;
}

defineExpose({ validate });
</script>

<style scoped>
.customer {
    display: flex;
    flex-direction: column;
    gap: 24px;
}

.customer-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

.customer-checks {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding-top: 24px;
    border-top: var(--line-soft);
}

.customer-trap {
    position: absolute;
    left: -10000px;
    width: 1px;
    height: 1px;
    overflow: hidden;
}

@media (min-width: 640px) {
    .customer-grid {
        grid-template-columns: 1fr 1fr;
    }

    .customer-span {
        grid-column: span 2;
    }
}
</style>
