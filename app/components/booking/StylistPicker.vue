<template>
    <fieldset class="stylists">
        <legend class="stylists-legend">{{ bookingTexts.step1.stylists }}</legend>
        <div class="stylists-list">
            <label
                v-for="option in options"
                :key="option.id"
                class="stylist"
                :class="{ 'is-selected': model === option.id }"
            >
                <input v-model="model" type="radio" name="coiffeur" :value="option.id" class="sr-only">
                <ImagePlaceholder class="stylist-avatar" :src="option.image" sizes="60px" focus="center 15%" />
                <span>{{ option.name }}</span>
            </label>
        </div>
    </fieldset>
</template>

<script setup lang="ts">
import { ANY_STYLIST, bookingTexts } from '~/data/booking';
import { bookableTeam } from '~/data/equipe';
import { getPrestation } from '~/data/prestations';

const props = defineProps<{
    /** Prestation choisie : seuls les coiffeurs habilités sont proposés */
    prestationId: string | null
}>();

const model = defineModel<string>({ required: true });

const options = computed(() => {
    const allowed = props.prestationId ? getPrestation(props.prestationId).stylists : bookableTeam.map((member) => member.id);
    return [
        ...bookableTeam.filter((member) => allowed.includes(member.id)).map((member) => ({ id: member.id, name: member.name, image: member.image })),
        { id: ANY_STYLIST, name: bookingTexts.step1.anyStylist, image: undefined },
    ];
});
</script>

<style scoped>
.stylists {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
    padding-top: 20px;
    border: 0;
    border-top: var(--line-soft);
}

.stylists-legend {
    float: left;
    width: 100%;
    margin-bottom: 12px;
    font-size: var(--fs-micro);
    letter-spacing: var(--tracking-overline);
    text-transform: uppercase;
    color: var(--color-text-muted);
}

.stylists-list {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
}

.stylist {
    display: flex;
    align-items: center;
    gap: 9px;
    padding: 9px 15px 9px 9px;
    border: var(--line);
    border-radius: var(--radius-pill);
    background-color: var(--color-paper);
    font-size: var(--fs-ui);
    cursor: pointer;
    transition: background-color var(--transition), border-color var(--transition), color var(--transition);
}

.stylist:hover {
    border-color: var(--color-accent);
}

.stylist:has(:focus-visible) {
    outline: var(--focus-ring);
    outline-offset: 3px;
}

.stylist.is-selected {
    border-color: var(--color-accent);
    background-color: var(--color-accent);
    color: var(--ivoire);
}

.stylist-avatar {
    flex: none;
    width: 24px;
    height: 24px;
    border-radius: var(--radius-pill);
}

@media (min-width: 640px) {
    .stylists {
        padding-top: 26px;
    }

    .stylists-legend {
        margin-bottom: 14px;
        font-size: var(--fs-label);
    }

    .stylists-list {
        gap: 10px;
    }

    .stylist {
        gap: 11px;
        padding: 11px 18px 11px 12px;
    }

    .stylist-avatar {
        width: 30px;
        height: 30px;
    }
}
</style>
