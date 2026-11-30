<template>
    <div v-if="account" class="prefs">
        <AccountHead :title="preferencesTexts.title" :intro="preferencesTexts.intro" />

        <form class="prefs-list" novalidate @submit.prevent="save">
            <AccountSection :title="preferencesTexts.notifications">
                <div class="prefs-switches">
                    <SwitchField v-model="prefs.emailConfirmations" v-bind="switches.emailConfirmations" />
                    <SwitchField v-model="prefs.smsReminders" :label="switches.smsReminders.label" :description="switches.smsReminders.description(account.phone)" />
                    <SwitchField v-model="prefs.emailFollowups" :label="switches.emailFollowups.label" :description="switches.emailFollowups.description(account.hair.averageWeeks)" />
                    <SwitchField v-model="prefs.newsletter" v-bind="switches.newsletter" />
                </div>
            </AccountSection>

            <AccountSection :title="preferencesTexts.stylist">
                <fieldset class="prefs-stylists">
                    <legend class="prefs-intro">{{ preferencesTexts.stylistIntro }}</legend>
                    <div class="prefs-chips">
                        <label v-for="option in stylistOptions" :key="option.id" class="prefs-chip" :class="{ 'is-selected': stylist === option.id }">
                            <input v-model="stylist" type="radio" name="coiffeur-prefere" :value="option.id" class="sr-only">
                            <ImagePlaceholder class="prefs-avatar" :src="option.image" sizes="60px" focus="center 15%" />
                            <span>{{ option.name }}</span>
                        </label>
                    </div>
                </fieldset>
            </AccountSection>

            <AccountSection :title="preferencesTexts.data">
                <div class="prefs-data">
                    <div class="prefs-card">
                        <h3 class="prefs-card-title">{{ preferencesTexts.export.title }}</h3>
                        <p class="prefs-card-text">{{ preferencesTexts.export.text }}</p>
                        <BaseButton href="/api/account/export" variant="outline" size="sm" class="prefs-card-cta" download>{{ preferencesTexts.export.cta }}</BaseButton>
                    </div>
                    <div class="prefs-card prefs-card--danger">
                        <h3 class="prefs-card-title">{{ preferencesTexts.remove.title }}</h3>
                        <p class="prefs-card-text">{{ preferencesTexts.remove.text }}</p>
                        <BaseButton variant="outline" tone="danger" size="sm" class="prefs-card-cta" :disabled="removing" @click="removeAccount">{{ preferencesTexts.remove.cta }}</BaseButton>
                    </div>
                </div>
                <p class="prefs-privacy">
                    {{ preferencesTexts.privacyBefore }}<NuxtLink to="/mentions-legales" class="prefs-privacy-link">{{ preferencesTexts.privacyLink }}</NuxtLink>{{ preferencesTexts.privacyAfter }}
                </p>
            </AccountSection>

            <div class="prefs-foot">
                <p v-if="status" class="prefs-status" role="status">{{ status }}</p>
                <BaseButton type="submit" :disabled="saving">{{ preferencesTexts.save }}</BaseButton>
            </div>
        </form>
    </div>
</template>

<script setup lang="ts">
/* Mes préférences (maquette 15). */
import { accountTexts, preferencesTexts } from '~/data/account';
import { ANY_STYLIST } from '~/data/booking';

definePageMeta({ layout: 'account', middleware: 'auth' });
useSeoMeta({ title: 'Mes préférences', robots: 'noindex' });

const account = await useAccountPage();
const { savePreferences, deleteAccount } = useAccount();
const { stylists, loadCatalog } = useCatalog();
const { signOut } = useAuth();
await loadCatalog();

const switches = preferencesTexts.switches;
const prefs = reactive({ ...account.value!.preferences });
const stylist = ref(prefs.preferredStylistId ?? ANY_STYLIST);
const stylistOptions = computed(() => [
    ...stylists.value.map((member) => ({ id: member.id, name: member.name, image: member.image })),
    { id: ANY_STYLIST, name: preferencesTexts.any, image: undefined },
]);

const status = ref('');
const saving = ref(false);
const removing = ref(false);

async function save() {
    saving.value = true;
    status.value = '';
    try {
        await savePreferences({ ...prefs, preferredStylistId: stylist.value === ANY_STYLIST ? null : stylist.value });
        status.value = preferencesTexts.saved;
    } catch {
        status.value = accountTexts.error;
    } finally {
        saving.value = false;
    }
}

async function removeAccount() {
    if (!window.confirm(preferencesTexts.remove.confirm)) return;
    removing.value = true;
    try {
        await deleteAccount();
        await signOut();
    } catch {
        status.value = accountTexts.error;
        removing.value = false;
    }
}
</script>

<style scoped>
.prefs {
    display: flex;
    flex-direction: column;
    gap: 28px;
}

.prefs-list {
    display: flex;
    flex-direction: column;
    gap: 24px;
    max-width: 960px;
}

.prefs-switches {
    display: flex;
    flex-direction: column;
    border-bottom: var(--line);
}

.prefs-switches :deep(.switch-field) {
    padding: 20px 0;
    border-top: var(--line);
}

.prefs-stylists {
    display: flex;
    flex-direction: column;
    gap: 22px;
    min-width: 0;
    margin: -8px 0 0;
    padding: 0;
    border: 0;
}

.prefs-intro {
    float: left;
    width: 100%;
    margin-bottom: 22px;
    padding: 0;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.prefs-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
}

.prefs-chip {
    display: flex;
    align-items: center;
    gap: 11px;
    padding: 11px 18px 11px 12px;
    border: var(--line);
    border-radius: var(--radius-pill);
    background: var(--color-paper);
    font-size: var(--fs-ui);
    cursor: pointer;
    transition: background-color var(--transition), border-color var(--transition), color var(--transition);
}

.prefs-chip:hover {
    border-color: var(--color-accent);
}

.prefs-chip:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.prefs-chip.is-selected {
    border-color: var(--color-accent);
    background: var(--color-accent);
    color: var(--ivoire);
}

.prefs-avatar {
    flex: none;
    width: 28px;
    height: 28px;
    border-radius: var(--radius-pill);
}

.prefs-data {
    display: grid;
    grid-template-columns: 1fr;
    gap: 20px;
}

.prefs-card {
    display: flex;
    flex-direction: column;
    gap: 12px;
    padding: 24px;
    border: var(--line);
    border-radius: var(--radius-card);
    background: var(--color-surface);
}

.prefs-card--danger {
    border-color: #d9b7ae;
    background: var(--terre-cuite-clair);
    color: var(--terre-cuite-fonce);
}

.prefs-card-title {
    margin: 0;
    font-family: var(--font-display);
    font-size: 22px;
    font-weight: var(--fw-regular);
    line-height: 1.12;
}

.prefs-card-text {
    margin: 0;
    font-size: var(--fs-body-s);
    line-height: 1.6;
    color: var(--color-text-soft);
}

.prefs-card--danger .prefs-card-text {
    color: var(--terre-cuite-fonce);
}

.prefs-card-cta {
    align-self: flex-start;
    margin-top: 4px;
}

.prefs-privacy {
    margin: 0;
    font-size: var(--fs-ui);
    line-height: 1.6;
    color: var(--color-text-muted);
}

.prefs-privacy-link {
    border-bottom: 1px solid var(--color-accent);
    color: var(--color-accent);
}

.prefs-foot {
    display: flex;
    flex-wrap: wrap;
    justify-content: flex-end;
    align-items: center;
    gap: 16px;
}

.prefs-status {
    margin: 0;
    font-size: var(--fs-body-s);
    color: var(--color-text-soft);
}

@media (min-width: 640px) {
    .prefs {
        gap: 40px;
    }

    .prefs-data {
        grid-template-columns: 1fr 1fr;
    }
}
</style>
