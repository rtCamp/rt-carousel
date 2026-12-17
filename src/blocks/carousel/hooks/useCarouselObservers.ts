import { useEffect } from '@wordpress/element';
import type { EmblaCarouselType } from 'embla-carousel';
import {
	CAROUSEL_CONTAINER_SELECTOR,
	CAROUSEL_SLIDE_SELECTOR,
	DYNAMIC_LIST_CONTAINER_SELECTOR,
} from '../dynamic-list-selectors';

const RESIZE_DEBOUNCE_MS = 200;
const MUTATION_DEBOUNCE_MS = 150;

/**
 * Unified observer hook that handles both resize detection and dynamic list
 * DOM mutations through a single coordinated MutationObserver.
 *
 * **Resize detection** (viewport + first slide width changes):
 * Uses `reInit()` because resize only affects measurements — the DOM structure
 * (container + slides) remains unchanged, so Embla's cached references stay valid.
 *
 * **Dynamic list detection** (slide count changes):
 * Uses full destroy/recreate via `initEmblaRef` because Query Loop and Terms
 * Query changes can replace the template element or swap out its children.
 * Embla caches references to container and slide elements, so when those DOM
 * nodes are replaced, a fresh instance is required.
 *
 * @param {HTMLDivElement | null}                                 viewportEl   - The carousel viewport element to observe
 * @param {React.MutableRefObject<EmblaCarouselType | undefined>} emblaRef     - Ref to the Embla instance for calling reInit()
 * @param {React.RefObject<(() => void) | undefined>}             initEmblaRef - Ref to the init function for full Embla recreate
 */
export function useCarouselObservers(
	viewportEl: HTMLDivElement | null,
	emblaRef: React.MutableRefObject<EmblaCarouselType | undefined>,
	initEmblaRef: React.RefObject<( () => void ) | undefined>,
) {
	useEffect( () => {
		if ( ! viewportEl ) {
			return;
		}

		let resizeTimer: ReturnType<typeof setTimeout> | undefined;
		let mutationTimer: ReturnType<typeof setTimeout> | undefined;

		// When a full init is in progress, suppress any resize-triggered reInits
		// that fire due to DOM churn during the init itself.
		let fullInitPending = false;

		const lastSizes = new WeakMap<Element, { width: number; height: number }>();
		let lastSlideCount = 0;
		const observedSlides = new Set<Element>();

		const resizeObserver = new ResizeObserver( ( entries ) => {
			if ( fullInitPending ) {
				return;
			}

			let shouldReInit = false;

			for ( const entry of entries ) {
				const el = entry.target;
				const { width, height } = entry.contentRect;
				const previousSize = lastSizes.get( el );

				lastSizes.set( el, { width, height } );

				// Skip first observation — establish baseline size.
				if ( previousSize === undefined ) {
					continue;
				}

				if (
					Math.abs( width - previousSize.width ) > 1 ||
					Math.abs( height - previousSize.height ) > 1
				) {
					shouldReInit = true;
				}
			}

			if ( shouldReInit ) {
				clearTimeout( resizeTimer );
				resizeTimer = setTimeout( () => {
					emblaRef.current?.reInit();
				}, RESIZE_DEBOUNCE_MS );
			}
		} );

		resizeObserver.observe( viewportEl );

		const updateSlideObservation = () => {
			const container = viewportEl.querySelector( CAROUSEL_CONTAINER_SELECTOR );
			const currentSlides = new Set(
				container
					? Array.from( container.querySelectorAll( CAROUSEL_SLIDE_SELECTOR ) ).filter(
						( slide ) => slide.closest( '.embla' ) === viewportEl,
					)
					: [],
			);

			for ( const slide of observedSlides ) {
				if ( ! currentSlides.has( slide ) ) {
					resizeObserver.unobserve( slide );
					observedSlides.delete( slide );
				}
			}

			for ( const slide of currentSlides ) {
				if ( ! observedSlides.has( slide ) ) {
					observedSlides.add( slide );
					resizeObserver.observe( slide );
				}
			}
		};

		const checkDynamicListChanges = (): boolean => {
			const dynamicListTemplate = viewportEl.querySelector(
				DYNAMIC_LIST_CONTAINER_SELECTOR,
			);
			const currentCount = dynamicListTemplate
				? dynamicListTemplate.children.length
				: 0;

			const changed = currentCount !== lastSlideCount;
			lastSlideCount = currentCount;

			if ( changed && currentCount === 0 ) {
				// Only destroy if the active Embla instance is still bound to the removed
				// dynamic list container; a new slide-based instance may already be active.
				const activeContainer = emblaRef.current?.containerNode?.();
				if ( activeContainer?.matches?.( DYNAMIC_LIST_CONTAINER_SELECTOR ) ) {
					emblaRef.current?.destroy();
					emblaRef.current = undefined;
				}
				return false;
			}

			return changed && currentCount > 0;
		};

		const processMutations = () => {
			const needsFullInit = checkDynamicListChanges();

			if ( needsFullInit ) {
				clearTimeout( resizeTimer );
				fullInitPending = true;

				initEmblaRef.current?.();

				// Keep the flag set for the full resize debounce window so any
				// ResizeObserver callbacks from the init DOM churn are suppressed.
				// Reuses resizeTimer so the cleanup in the return handles it automatically.
				resizeTimer = setTimeout( () => {
					fullInitPending = false;
				}, RESIZE_DEBOUNCE_MS );
			}

			updateSlideObservation();
		};

		const mutationObserver = new MutationObserver( () => {
			clearTimeout( mutationTimer );
			mutationTimer = setTimeout( processMutations, MUTATION_DEBOUNCE_MS );
		} );

		mutationObserver.observe( viewportEl, { childList: true, subtree: true } );

		// Seed the initial slide count so the first mutation doesn't trigger a spurious init.
		const initialTemplate = viewportEl.querySelector(
			DYNAMIC_LIST_CONTAINER_SELECTOR,
		);
		lastSlideCount = initialTemplate ? initialTemplate.children.length : 0;

		updateSlideObservation();

		return () => {
			clearTimeout( resizeTimer );
			clearTimeout( mutationTimer );
			resizeObserver.disconnect();
			mutationObserver.disconnect();
		};
	}, [ viewportEl, emblaRef, initEmblaRef ] );
}
