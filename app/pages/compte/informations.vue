<template>
    <div v-if="account" class="info">
        <AccountHead :title="informationsTexts.title" :intro="informationsTexts.intro" />

        <div class="info-grid">
            <div class="info-col">
                <AccountSection :title="informationsTexts.identity">
                    <form class="info-form" novalidate @submit.prevent="saveIdentityForm">
                        <div class="info-fields">
                            <FormField v-model="identity.firstName" :label="authTexts.fields.firstName" autocomplete="given-name" :error="errors.firstName" required />
                            <FormField v-model="identity.lastName" :label="authTexts.fields.lastName" autocomplete="family-name" />
                            <FormField v-model="identity.email" :label="authTexts.fields.email" type="email" autocomplete="email" :error="errors.email" required />
                            <FormField v-model="identity.phone" :label="authTexts.fields.phone" type="tel" inputmode="tel" autocomplete="tel" :error="errors.phone" required />
                        </div>
                        <p v-if="identityStatus" class="info-status" role="status">{{ identityStatus }}</p>
                        <div class="info-foot">
                            <span class="info-updated">{{ informationsTexts.updated(dateLong(toIsoDay(new Date(account.updatedAt)))) }}</span>
                            <BaseButton type="submit" size="sm" :disabled="savingIdentity">{{ informationsTexts.save }}</BaseButton>
                        </div>
                    </form>
                </AccountSection>

                <AccountSection :title="informationsTexts.password">
                    <form class="info-form" novalidate @submit.prevent="changePassword">
                        <div class="info-fields info-fields--three">
                            <FormField v-model="passwords.current" :label="authTexts.fields.current" type="password" autocomplete="current-password" :error="errors.current" />
                            <FormField v-model="passwords.next" :label="authTexts.fields.newPassword" type="password" autocomplete="new-password" :placeholder="authTexts.fields.passwordHint" :error="errors.next" />
                            <FormField v-model="passwords.confirm" :label="authTexts.fields.confirm" type="password" autocomplete="new-password" :error="errors.confirm" />
                        </div>
                        <p v-if="passwordStatus" class="info-status" role="status">{{ passwordStatus }}</p>
                        <div class="info-foot info-foot--end">
                            <BaseButton type="submit" variant="outline" size="sm" :disabled="savingPassword">{{ informationsTexts.passwordSubmit }}</BaseButton>
                        </div>
                    </form>
                </AccountSection>
            </div>

            <div class="info-col">
                <ProfileCard :hair="account.hair" full />
                <GiftCardPanel :balance="account.giftCardBalance" editable />
            </div>
        </div>
    </div>
</template>

<script setup lang="ts">
/* Mes informations (maquette 14). */
import { authTexts, informationsTexts } from '~/data/account';
import { AuthFailure } from '~/composables/useAuth';

definePageMeta({ layout: 'account', middleware: 'auth' });
useSeoMeta({ title: 'Mes informations', robots: 'noindex' });

const account = await useAccountPage();
const { saveIdentity } = useAccount();
const { checkPassword, updatePassword, updateEmail } = useAuth();

const identity = reactive({
    firstName: account.value?.firstName ?? '',
    lastName: account.value?.lastName ?? '',
    email: account.value?.email ?? '',
    phone: account.value?.phone ?? '',
});
const passwords = reactive({ current: '', next: '', confirm: '' });
const errors = reactive<Partial<Record<'firstName' | 'email' | 'phone' | 'current' | 'next' | 'confirm', string>>>({});
const identityStatus = ref('');
const passwordStatus = ref('');
const savingIdentity = ref(false);
const savingPassword = ref(false);

function clear(keys: (keyof typeof errors)[]) {
    for (const key of keys) delete errors[key];
}

async function saveIdentityForm() {
    clear(['firstName', 'email', 'phone']);
    identityStatus.value = '';
    if (!identity.firstName.trim()) errors.firstName = authTexts.errors.firstName;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(identity.email.trim())) errors.email = authTexts.errors.email;
    if (identity.phone.replace(/\D/g, '').length !== 10) errors.phone = authTexts.errors.phone;
    if (errors.firstName || errors.email || errors.phone) return;

    savingIdentity.value = true;
    try {
        await saveIdentity({ firstName: identity.firstName.trim(), lastName: identity.lastName.trim(), phone: identity.phone.trim() });
        const email = identity.email.trim().toLowerCase();
        if (email !== account.value?.email) {
            await updateEmail(email);
            identityStatus.value = informationsTexts.emailPending(email);
        } else {
            identityStatus.value = informationsTexts.saved;
        }
    } catch (error) {
        identityStatus.value = error instanceof AuthFailure ? error.message : authTexts.errors.generic;
    } finally {
        savingIdentity.value = false;
    }
}

async function changePassword() {
    clear(['current', 'next', 'confirm']);
    passwordStatus.value = '';
    if (passwords.next.length < 12) errors.next = authTexts.errors.password;
    else if (passwords.next !== passwords.confirm) errors.confirm = authTexts.errors.confirm;
    if (errors.next || errors.confirm) return;

    savingPassword.value = true;
    try {
        if (!(await checkPassword(passwords.current))) {
            errors.current = informationsTexts.passwordWrong;
            return;
        }
        await updatePassword(passwords.next);
        Object.assign(passwords, { current: '', next: '', confirm: '' });
        passwordStatus.value = informationsTexts.passwordSaved;
    } catch (error) {
        passwordStatus.value = error instanceof AuthFailure ? error.message : authTexts.errors.generic;
    } finally {
        savingPassword.value = false;
    }
}
</script>

<style scoped>
.info {
    display: flex;
    flex-direction: column;
    gap: 28px;
}

.info-grid {
    display: grid;
    grid-template-columns: 1fr;
    gap: 24px;
    align-items: start;
}

.info-col {
    display: flex;
    flex-direction: column;
    gap: 24px;
    min-width: 0;
}

.info-form {
    display: flex;
    flex-direction: column;
    gap: 22px;
}

.info-fields {
    display: grid;
    grid-template-columns: 1fr;
    gap: 18px;
}

.info-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    align-items: center;
    gap: 12px;
    padding-top: 20px;
    border-top: var(--line-soft);
}

.info-foot--end {
    justify-content: flex-end;
}

.info-updated {
    font-size: var(--fs-ui);
    color: var(--color-text-muted);
}

.info-status {
    margin: 0;
    font-size: var(--fs-body-s);
    line-height: 1.5;
    color: var(--color-text-soft);
}

@media (min-width: 640px) {
    .info {
        gap: 40px;
    }

    .info-fields {
        grid-template-columns: 1fr 1fr;
    }
}

@media (min-width: 1024px) {
    .info-grid {
        grid-template-columns: 1fr 380px;
        gap: 44px;
    }

    .info-fields--three {
        grid-template-columns: 1fr 1fr 1fr;
    }
}
</style>
