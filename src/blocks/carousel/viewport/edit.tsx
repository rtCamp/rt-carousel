import {
	useBlockProps,
	useInnerBlocksProps,
	InspectorControls,
	BlockControls,
} from '@wordpress/block-editor';
import { Button, PanelBody, ToolbarButton } from '@wordpress/components';
import { createBlock } from '@wordpress/blocks';
import { useDispatch, useSelect } from '@wordpress/data';
import { __ } from '@wordpress/i18n';
import { plus } from '@wordpress/icons';
import type { CarouselViewportAttributes, BlockEditorSelectors } from '../types';
import { useContext, useEffect, useRef, useCallback, useState } from '@wordpress/element';
import { useMergeRefs } from '@wordpress/compose';
import { EditorCarouselContext } from '../editor-context';
import EmblaCarousel, { type EmblaCarouselType, type EmblaPluginType } from 'embla-carousel';
import Fade from 'embla-carousel-fade';
import { useCarouselObservers } from '../hooks/useCarouselObservers';
import { DYNAMIC_LIST_CONTAINER_SELECTOR } from '../dynamic-list-selectors';
import {
	normalizeContainScroll,
	applyStackedOverrides,
	withReducedMotion,
} from '../embla-options';
import { observeViewportBox } from '../viewport-box';

const EMBLA_KEY = Symbol.for( 'carousel-system.carousel' );

export default function Edit( {
	clientId,
}: {
	clientId: string;
	attributes: CarouselViewportAttributes;
} ) {
	const { setEmblaApi, setCanScrollPrev, setCanScrollNext, carouselOptions, setSelectedIndex, useTabs } = useContext(
		EditorCarouselContext,
	);

	/**
	 * Single store subscription for slide count, IDs, and which slide (if any)
	 * is currently selected — including nested child-block selection.
	 */
	const { slideCount, selectedSlideIndex } = useSelect(
		( select ) => {
			const blockEditor = select( 'core/block-editor' ) as BlockEditorSelectors;
			const childBlocks = blockEditor.getBlocks( clientId );
			const slideClientIds = childBlocks.map( ( block ) => block.clientId );
			const count = slideClientIds.length;

			const selectedBlockId = blockEditor.getSelectedBlockClientId();
			let index = -1;
			if ( selectedBlockId ) {
				index = slideClientIds.indexOf( selectedBlockId );
				if ( index === -1 ) {
					const ancestorIds = blockEditor.getBlockParents( selectedBlockId );
					const parentSlideId = ancestorIds.find( ( id ) => slideClientIds.includes( id ) );
					if ( parentSlideId ) {
						index = slideClientIds.indexOf( parentSlideId );
					}
				}
			}

			return { slideCount: count, selectedSlideIndex: index };
		},
		[ clientId ],
	);

	const hasSlides = slideCount > 0;

	const blockProps = useBlockProps( {
		className: 'embla',
		style: {
			height: carouselOptions?.axis === 'y' ? carouselOptions?.height : undefined,
		},
	} );

	const emblaRef = useRef<HTMLDivElement>( null );
	const emblaApiRef = useRef<EmblaCarouselType | undefined>();
	const initEmblaRef = useRef<() => void>();

	// viewportEl is state so it triggers hook setup after the DOM mounts.
	// initEmblaRef is a ref so the MutationObserver callback always reads
	// the latest init function without re-subscribing.
	const [ viewportEl, setViewportEl ] = useState<HTMLDivElement | null>( null );

	// Set viewportEl once on mount. Skips null to avoid state updates during unmount.
	const viewportCallbackRef = useCallback( ( node: HTMLDivElement | null ) => {
		if ( node ) {
			setViewportEl( node );
		}
	}, [] );

	const ref = useMergeRefs( [ emblaRef, blockProps.ref, viewportCallbackRef ] );

	const { insertBlock } = useDispatch( 'core/block-editor' );

	useCarouselObservers( viewportEl, emblaApiRef, initEmblaRef );

	const addSlide = useCallback( () => {
		const block = createBlock( 'rt-carousel/carousel-slide' );
		insertBlock( block, undefined, clientId );
	}, [ insertBlock, clientId ] );

	const addQueryLoop = useCallback( () => {
		const block = createBlock( 'core/query' );
		insertBlock( block, undefined, clientId );
	}, [ insertBlock, clientId ] );

	const addTermsQuery = useCallback( () => {
		const block = createBlock( 'core/terms-query', {
			termQuery: {
				perPage: 10,
				taxonomy: 'category',
				order: 'asc',
				orderBy: 'name',
				include: [],
				hideEmpty: false,
				showNested: false,
				inherit: false,
			},
		} );
		insertBlock( block, undefined, clientId );
	}, [ insertBlock, clientId ] );

	const EmptyAppender = useCallback(
		() => (
			<div
				className="rt-carousel-viewport-empty"
				data-rt-carousel-empty-appender="true"
				tabIndex={ -1 }
			>
				<div className="rt-carousel-viewport-empty__actions">
					<Button variant="primary" icon={ plus } onClick={ addSlide }>
						{ __( 'Add Slide', 'rt-carousel' ) }
					</Button>
					<Button variant="secondary" onClick={ addQueryLoop }>
						{ __( 'Add Query Loop', 'rt-carousel' ) }
					</Button>
					<Button variant="secondary" onClick={ addTermsQuery }>
						{ __( 'Add Terms Query', 'rt-carousel' ) }
					</Button>
				</div>
			</div>
		),
		[ addSlide, addQueryLoop, addTermsQuery ],
	);

	const innerBlocksProps = useInnerBlocksProps(
		{
			className: 'embla__container',
			style: {
				height: carouselOptions?.axis === 'y' ? 'auto' : undefined,
				minHeight: carouselOptions?.axis === 'y' ? '100%' : undefined,
				flexDirection: carouselOptions?.axis === 'y' ? ( 'column' as const ) : ( 'row' as const ),
			},
		},
		{
			orientation: carouselOptions?.axis === 'y' ? 'vertical' : 'horizontal',
			allowedBlocks: [ 'rt-carousel/carousel-slide', 'core/query', 'core/terms-query' ],
			renderAppender: ! hasSlides ? EmptyAppender : undefined,
		},
	);

	useEffect( () => {
		if ( slideCount === 0 ) {
			if ( emblaApiRef.current ) {
				emblaApiRef.current.destroy();
				emblaApiRef.current = undefined;
				setEmblaApi( undefined );
			}
			return;
		}

		// Defer until after React's commit phase so the new slide DOM is ready.
		const timerId = setTimeout( () => {
			if ( ! emblaApiRef.current ) {
				initEmblaRef.current?.();
			} else {
				emblaApiRef.current.reInit();
			}
		}, 0 );
		return () => clearTimeout( timerId );
	}, [ slideCount, setEmblaApi ] );

	/**
	 * Scroll Embla to the selected slide when the user picks a slide from the
	 * Block Tree (List View) or when a block inside a slide is selected.
	 *
	 * Deferred with rAF because Gutenberg's own scrollIntoView fires
	 * synchronously on selection, setting native scrollLeft on the viewport.
	 * Our scroll-reset listener (see main init effect) clears that, and then
	 * this rAF fires Embla's transform-based scroll.
	 */
	useEffect( () => {
		if ( selectedSlideIndex < 0 ) {
			return;
		}
		// In tabs mode, selectedIndex must be driven directly from tree-view
		// selection because Embla cannot scroll to hidden (0-width) slides.
		// In carousel mode, selectedIndex tracks Embla's scroll position via
		// the 'select' event handler in carousel/edit.tsx — don't override it.
		if ( useTabs ) {
			setSelectedIndex( selectedSlideIndex );
			return; // No Embla scroll in tabs mode — slides are display:none.
		}
		const id = requestAnimationFrame( () => {
			const api = emblaApiRef.current;
			if ( ! api ) {
				return;
			}
			// scrollTo()/selectedScrollSnap() use snap indexes; with slidesToScroll > 1
			// one snap holds several slides, so map the slide to its snap first.
			const snapIndex = api
				.internalEngine()
				.slideRegistry.findIndex( ( slides ) => slides.includes( selectedSlideIndex ) );
			if ( snapIndex > -1 && api.selectedScrollSnap() !== snapIndex ) {
				api.scrollTo( snapIndex );
			}
		} );
		return () => cancelAnimationFrame( id );
	}, [ selectedSlideIndex, setSelectedIndex, useTabs ] );

	/**
	 * Core Embla initialisation effect.
	 * Observer logic (resize + mutation) has been moved to dedicated hooks
	 * to keep this effect focused on Embla lifecycle only.
	 */
	useEffect( () => {
		if ( ! emblaRef.current ) {
			return;
		}

		const viewport = emblaRef.current;
		let embla: EmblaCarouselType | undefined;

		const init = () => {
			if ( embla ) {
				embla.destroy();
			}

			const dynamicListContainer = viewport.querySelector(
				DYNAMIC_LIST_CONTAINER_SELECTOR,
			) as HTMLElement;

			// eslint-disable-next-line @typescript-eslint/no-explicit-any
			const options = carouselOptions as any;

			const emblaOptions = withReducedMotion(
				applyStackedOverrides(
					{
						loop: options?.loop ?? false,
						dragFree: options?.dragFree ?? false,
						containScroll: normalizeContainScroll( options?.containScroll ),
						axis: options?.axis || 'x',
						align: options?.align || 'start',
						direction: options?.direction || 'ltr',
						slidesToScroll: options?.slidesToScroll || 1,
						duration: options?.duration,
						container: dynamicListContainer || undefined,
						watchDrag: false, // Clicks in slide gaps must not trigger Embla scroll in the editor.
						watchSlides: false, // Gutenberg injects block UI nodes into .embla__container; Embla's built-in MutationObserver would call reInit() on those, corrupting slide order and transforms.
						watchResize: false, // Replaced by a manual debounced ResizeObserver in useCarouselObservers.
					},
					{ transition: options?.transition || 'slide', useTabs: !! useTabs },
				),
				{ duration: 0 },
			);

			const plugins: EmblaPluginType[] = options?.transition === 'fade' ? [ Fade() ] : [];

			embla = EmblaCarousel( viewport, emblaOptions, plugins );

			( viewport as { [EMBLA_KEY]?: typeof embla } )[ EMBLA_KEY ] = embla;
			emblaApiRef.current = embla;

			const onSelect = () => {
				setCanScrollPrev( embla!.canScrollPrev() );
				setCanScrollNext( embla!.canScrollNext() );
			};

			embla.on( 'select', onSelect );
			embla.on( 'reInit', onSelect );

			requestAnimationFrame( () => {
				onSelect();
			} );

			setEmblaApi( embla );
		};

		// Run initial setup.
		init();
		const stopViewportBox = observeViewportBox( viewport );

		// Keep ref in sync so observer hooks always call the latest init.
		initEmblaRef.current = init;

		/**
		 * Prevent native scroll offsets from corrupting Embla transforms.
		 * Gutenberg's scrollIntoView (triggered by List View / Block Tree
		 * selection) sets scrollLeft/scrollTop on the overflow:hidden viewport.
		 * Embla assumes these are always 0, so we reset them immediately.
		 *
		 * Uses a passive listener and defers DOM writes to rAF to avoid
		 * blocking the compositor thread and forcing synchronous reflow.
		 */
		let scrollResetRafId: number | undefined;
		const resetNativeScroll = () => {
			if ( scrollResetRafId ) {
				return; // Already scheduled
			}
			scrollResetRafId = requestAnimationFrame( () => {
				scrollResetRafId = undefined;
				if ( viewport.scrollLeft !== 0 ) {
					viewport.scrollLeft = 0;
				}
				if ( viewport.scrollTop !== 0 ) {
					viewport.scrollTop = 0;
				}
			} );
		};

		viewport.addEventListener( 'scroll', resetNativeScroll, { passive: true } );

		return () => {
			if ( scrollResetRafId ) {
				cancelAnimationFrame( scrollResetRafId );
			}
			viewport.removeEventListener( 'scroll', resetNativeScroll );
			stopViewportBox();
			embla?.destroy();
			emblaApiRef.current = undefined;
			delete ( viewport as { [EMBLA_KEY]?: typeof embla } )[ EMBLA_KEY ];
		};
	}, [ setEmblaApi, setCanScrollPrev, setCanScrollNext, carouselOptions, useTabs ] );

	return (
		<>
			<BlockControls>
				<ToolbarButton
					icon={ plus }
					label={ __( 'Add Slide', 'rt-carousel' ) }
					onClick={ addSlide }
				/>
			</BlockControls>
			<InspectorControls>
				<PanelBody title={ __( 'Viewport Actions', 'rt-carousel' ) }>
					<Button variant="secondary" onClick={ addSlide } icon={ plus }>
						{ __( 'Add Slide', 'rt-carousel' ) }
					</Button>
				</PanelBody>
			</InspectorControls>
			<div { ...blockProps } ref={ ref }>
				<div { ...innerBlocksProps } />
			</div>
		</>
	);
}
