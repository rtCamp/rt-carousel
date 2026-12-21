/**
 * Insertion guard for Carousel navigation blocks.
 *
 * Prevents inserting navigation blocks (`controls`, `counter`, `dots`, and
 * `progress`) inside a `rt-carousel/carousel-slide` (directly or nested inside
 * containers such as `core/group`), while still allowing them inside the
 * carousel itself, its navigation `core/group`, and any nested carousel's own
 * navigation area.
 */

type BlockLike = {
	name: string;
};

type CanInsertSelectors = {
	getBlock: ( clientId: string ) => BlockLike | null | undefined;
	getBlockParentsByBlockName: (
		clientId: string,
		blockName: string | string[],
		ascending?: boolean,
	) => string[];
};

const CAROUSEL_BLOCK = 'rt-carousel/carousel';
const SLIDE_BLOCK = 'rt-carousel/carousel-slide';

export const RESTRICTED_NAV_BLOCKS = [
	'rt-carousel/carousel-controls',
	'rt-carousel/carousel-counter',
	'rt-carousel/carousel-dots',
	'rt-carousel/carousel-progress',
] as const;

/**
 * Filter callback for `blockEditor.__unstableCanInsertBlockType`.
 *
 * @param {boolean}            canInsert    Whether WordPress currently allows inserting the block.
 * @param {BlockLike}          blockType    Block type configuration being checked.
 * @param {string|null}        rootClientId Target container block client ID, or null at root.
 * @param {CanInsertSelectors} selectors    Bound block-editor selectors provided by the filter.
 * @return {boolean} Whether the block can be inserted into `rootClientId`.
 */
export function canInsertCarouselNavBlock(
	canInsert: boolean,
	blockType: BlockLike | undefined,
	rootClientId: string | null,
	selectors: CanInsertSelectors,
): boolean {
	if (
		! canInsert ||
		! blockType?.name ||
		! ( RESTRICTED_NAV_BLOCKS as readonly string[] ).includes( blockType.name ) ||
		! rootClientId
	) {
		return canInsert;
	}

	const rootBlock = selectors.getBlock( rootClientId );
	if ( rootBlock?.name === SLIDE_BLOCK ) {
		return false;
	}
	if ( rootBlock?.name === CAROUSEL_BLOCK ) {
		return true;
	}

	const [ nearestAncestorId ] = selectors.getBlockParentsByBlockName(
		rootClientId,
		[ CAROUSEL_BLOCK, SLIDE_BLOCK ],
		true,
	);

	if (
		nearestAncestorId &&
		selectors.getBlock( nearestAncestorId )?.name === SLIDE_BLOCK
	) {
		return false;
	}

	return canInsert;
}
