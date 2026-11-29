import type { Ref } from 'vue';
import { SplitText } from 'gsap/SplitText';

type SplitType = 'words' | 'chars' | 'words, chars' | 'lines' | 'lines, words';
export type Split = (selector: string, type: SplitType) => SplitText;

export interface AnimationTools {
    /** Découpe un texte (titres : aria-label ; autres : copie lisible pour les lecteurs d'écran) */
    split: Split
    /** Marque des éléments [data-animate] comme pris en charge par l'animation de la section */
    claim: (targets: gsap.TweenTarget) => HTMLElement[]
    /** Fait apparaître des éléments au défilement (fondu + montée), par lots */
    reveal: (targets: gsap.TweenTarget, vars?: gsap.TweenVars) => void
    /** Parallaxe douce de la photo (<img>) contenue dans `selector` */
    parallax: (selector: string, start?: string) => void
}

const isHeading = (el: Element) => /^H[1-6]$/.test(el.tagName);

/*
 * Animations GSAP d'une section, côté client uniquement.
 * - mouvement autorisé : `animate` décrit l'animation ; tout [data-animate] de la section
 *   qu'elle n'a pas pris en charge apparaît automatiquement au défilement ;
 * - mouvement réduit : tout est affiché immédiatement ;
 * - nettoyage complet (matchMedia + SplitText) au démontage.
 */
export function useSectionAnimation(
    root: Ref<HTMLElement | null | undefined>,
    animate?: (el: HTMLElement, tools: AnimationTools) => void | (() => void),
) {
    const { $gsap, $ScrollTrigger } = useNuxtApp();
    let mm: gsap.MatchMedia | undefined;

    onMounted(() => {
        const el = root.value;
        if (!el) return;

        useSmoother();
        document.documentElement.classList.add('anim-ready');

        mm = $gsap.matchMedia(el);

        mm.add('(prefers-reduced-motion: no-preference)', () => {
            const copies: HTMLElement[] = [];
            const claimed = new Set<HTMLElement>();

            const claim = (targets: gsap.TweenTarget) => {
                const list = $gsap.utils.toArray<HTMLElement>(targets, el);
                list.forEach((item) => claimed.add(item));
                $gsap.set(list, { autoAlpha: 1 });
                return list;
            };

            const reveal = (targets: gsap.TweenTarget, vars: gsap.TweenVars = {}) => {
                const list = claim(targets);
                if (!list.length) return;
                $gsap.set(list, { autoAlpha: 0, y: 24 });
                $ScrollTrigger.batch(list, {
                    start: 'top 90%',
                    once: true,
                    onEnter: (batch) => $gsap.to(batch, {
                        autoAlpha: 1,
                        y: 0,
                        duration: .8,
                        ease: 'power3.out',
                        stagger: .08,
                        overwrite: true,
                        clearProps: 'transform',
                        ...vars,
                    }),
                });
            };

            const split: Split = (selector, type) => {
                const targets = $gsap.utils.toArray<HTMLElement>(selector, el);
                claim(targets);

                if (targets.every(isHeading)) return SplitText.create(targets, { type, aria: 'auto' });

                for (const target of targets) {
                    const copy = document.createElement('span');
                    copy.className = 'sr-only';
                    copy.textContent = target.textContent?.replace(/\s+/g, ' ').trim() ?? '';
                    target.before(copy);
                    copies.push(copy);
                }

                return SplitText.create(targets, { type, aria: 'hidden' });
            };

            const parallax = (selector: string, start = 'top bottom') => {
                const media = el.querySelector<HTMLElement>(selector);
                const image = media?.querySelector('img');
                if (!media || !image) return;
                $gsap.fromTo(image, { scale: 1.12, yPercent: -5 }, {
                    yPercent: 5,
                    ease: 'none',
                    scrollTrigger: { trigger: media, start, end: 'bottom top', scrub: true },
                });
            };

            const cleanup = animate?.(el, { split, claim, reveal, parallax });

            /* Filet de sécurité : rien ne reste masqué */
            const rest = $gsap.utils.toArray<HTMLElement>('[data-animate]', el).filter((item) => !claimed.has(item));
            if (rest.length) reveal(rest);

            return () => {
                cleanup?.();
                copies.forEach((copy) => copy.remove());
            };
        });

        mm.add('(prefers-reduced-motion: reduce)', () => {
            $gsap.set(el.querySelectorAll('[data-animate]'), { autoAlpha: 1 });
        });
    });

    onBeforeUnmount(() => mm?.revert());
}
