/**
 * Unit tests for the carousel navigation blocks insertion guard.
 */

import { canInsertCarouselNavBlock, RESTRICTED_NAV_BLOCKS } from '../can-insert';

type TreeNode = {
	name: string;
	parentId?: string;
};

function createSelectors( tree: Record<string, TreeNode> ) {
	const getBlock = ( clientId: string ) =>
		tree[ clientId ] ? { name: tree[ clientId ].name } : null;

	const getBlockParentsByBlockName = (
		clientId: string,
		blockName: string | string[],
		ascending = false,
	) => {
		const names = Array.isArray( blockName ) ? blockName : [ blockName ];
		const parents: string[] = [];
		let currentParent = tree[ clientId ]?.parentId;

		while ( currentParent ) {
			const node = tree[ currentParent ];
			if ( node && names.includes( node.name ) ) {
				parents.push( currentParent );
			}
			currentParent = node?.parentId;
		}

		return ascending ? parents : parents.reverse();
	};

	return { getBlock, getBlockParentsByBlockName };
}

describe( 'canInsertCarouselNavBlock', () => {
	const tree: Record<string, TreeNode> = {
		carousel: { name: 'rt-carousel/carousel' },
		navGroup: { name: 'core/group', parentId: 'carousel' },
		viewport: { name: 'rt-carousel/carousel-viewport', parentId: 'carousel' },
		slide: { name: 'rt-carousel/carousel-slide', parentId: 'viewport' },
		slideGroup: { name: 'core/group', parentId: 'slide' },
		nestedCarousel: { name: 'rt-carousel/carousel', parentId: 'slide' },
		nestedNavGroup: { name: 'core/group', parentId: 'nestedCarousel' },
		nestedViewport: { name: 'rt-carousel/carousel-viewport', parentId: 'nestedCarousel' },
		nestedSlide: { name: 'rt-carousel/carousel-slide', parentId: 'nestedViewport' },
		nestedSlideGroup: { name: 'core/group', parentId: 'nestedSlide' },
	};
	const selectors = createSelectors( tree );

	describe.each( RESTRICTED_NAV_BLOCKS )( '%s', ( blockName ) => {
		const block = { name: blockName };

		it( 'allows inserting directly into the carousel', () => {
			expect( canInsertCarouselNavBlock( true, block, 'carousel', selectors ) ).toBe( true );
		} );

		it( 'allows inserting into the nav core/group inside the carousel', () => {
			expect( canInsertCarouselNavBlock( true, block, 'navGroup', selectors ) ).toBe( true );
		} );

		it( 'blocks inserting directly into a carousel slide', () => {
			expect( canInsertCarouselNavBlock( true, block, 'slide', selectors ) ).toBe( false );
		} );

		it( 'blocks inserting into a nested container inside a carousel slide', () => {
			expect( canInsertCarouselNavBlock( true, block, 'slideGroup', selectors ) ).toBe( false );
		} );

		it( 'allows inserting into a nested carousel and its own nav core/group', () => {
			expect( canInsertCarouselNavBlock( true, block, 'nestedCarousel', selectors ) ).toBe( true );
			expect( canInsertCarouselNavBlock( true, block, 'nestedNavGroup', selectors ) ).toBe( true );
		} );

		it( 'blocks inserting into a nested carousel slide or its inner container', () => {
			expect( canInsertCarouselNavBlock( true, block, 'nestedSlide', selectors ) ).toBe( false );
			expect( canInsertCarouselNavBlock( true, block, 'nestedSlideGroup', selectors ) ).toBe( false );
		} );

		it( 'preserves false when WordPress already disallows insertion', () => {
			expect( canInsertCarouselNavBlock( false, block, 'carousel', selectors ) ).toBe( false );
		} );

		it( 'preserves canInsert when rootClientId is null', () => {
			expect( canInsertCarouselNavBlock( true, block, null, selectors ) ).toBe( true );
		} );
	} );

	it( 'does not affect other block types', () => {
		expect(
			canInsertCarouselNavBlock( true, { name: 'core/paragraph' }, 'slide', selectors ),
		).toBe( true );
	} );
} );
