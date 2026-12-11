import { CAROUSEL_SLIDE_SELECTOR } from './dynamic-list-selectors';

/**
 * Publishes the slides' content box on the `.rt-carousel` root for Overlay / Outside
 * Controls (#143); it spans the slide content only, so trailing margins, vertical
 * alignment and the editor's slide min-height do not shift the arrows.
 *
 * @param {HTMLElement} viewport The `.embla` viewport.
 * @return {() => void} Stops observing.
 */
export const observeViewportBox = ( viewport: HTMLElement ): ( () => void ) => {
	const root = viewport.closest<HTMLElement>( '.rt-carousel' );

	if ( ! root || typeof ResizeObserver === 'undefined' ) {
		return () => {};
	}

	const isContentChild = ( el: Element ) =>
		! el.classList.contains( 'block-list-appender' );

	const getOwnedSlides = () => {
		const slides = Array.from(
			viewport.querySelectorAll<HTMLElement>( CAROUSEL_SLIDE_SELECTOR ),
		).filter( ( slide ) => slide.closest( '.rt-carousel' ) === root );

		if ( root.getAttribute( 'data-is-tabs' ) === 'true' ) {
			const activeSlides = slides.filter( ( slide ) =>
				slide.classList.contains( 'is-active' ),
			);
			if ( activeSlides.length > 0 ) {
				return activeSlides;
			}
		}

		return slides;
	};

	const slideBlocks = ( edge: 'first' | 'last' ) =>
		getOwnedSlides()
			.map( ( slide ) => {
				const children = Array.from( slide.children ).filter( isContentChild );
				return edge === 'first' ? children[ 0 ] : children[ children.length - 1 ];
			} )
			.filter( ( el ): el is Element => !! el );

	const syncOutsideControlsFlag = () => {
		const hasOwnOutsideControls = Array.from(
			root.querySelectorAll( '.rt-carousel-controls.is-style-outside' ),
		).some( ( el ) => el.closest( '.rt-carousel' ) === root );

		if ( hasOwnOutsideControls ) {
			if ( root.getAttribute( 'data-outside-controls' ) !== 'true' ) {
				root.setAttribute( 'data-outside-controls', 'true' );
			}
		} else if ( root.hasAttribute( 'data-outside-controls' ) ) {
			root.removeAttribute( 'data-outside-controls' );
		}
	};

	const observer = new ResizeObserver( () => sync() );

	let frame = 0;
	const mutations = new MutationObserver( () => {
		if ( ! frame ) {
			frame = requestAnimationFrame( () => {
				frame = 0;
				sync();
			} );
		}
	} );

	const sync = () => {
		syncOutsideControlsFlag();
		const top = viewport.getBoundingClientRect().top;
		const firsts = slideBlocks( 'first' );
		const lasts = slideBlocks( 'last' );
		// Hidden slides (the editor's non-active tabs) report an all-zero rect.
		const visibleRects = ( els: Element[] ) =>
			els.map( ( el ) => el.getBoundingClientRect() ).filter( ( rect ) => rect.width || rect.height );
		const contentBottom = Math.max(
			0,
			...visibleRects( lasts ).map( ( rect ) => rect.bottom - top ),
		);
		const contentTop =
			contentBottom > 0
				? Math.min( ...visibleRects( firsts ).map( ( rect ) => rect.top - top ) )
				: 0;
		const size = contentBottom > 0 ? contentBottom - contentTop : viewport.offsetHeight;
		const offset = top - root.getBoundingClientRect().top - root.clientTop + contentTop;

		root.style.setProperty( '--rt-carousel-viewport-offset', `${ offset }px` );
		root.style.setProperty( '--rt-carousel-viewport-block-size', `${ size }px` );
		[ ...firsts, ...lasts ].forEach( ( el ) => observer.observe( el ) );
	};

	observer.observe( viewport );
	observer.observe( root );
	mutations.observe( root, {
		childList: true,
		subtree: true,
		attributes: true,
		attributeFilter: [ 'class' ],
	} );
	sync();

	return () => {
		observer.disconnect();
		mutations.disconnect();
		cancelAnimationFrame( frame );
	};
};
