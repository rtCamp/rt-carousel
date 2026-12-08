import type { EmblaOptionsType } from 'embla-carousel';

export const normalizeContainScroll = (
	value: unknown,
): NonNullable<EmblaOptionsType['containScroll']> => {
	if ( value === 'trimSnaps' || value === 'keepSnaps' ) {
		return value;
	}

	if ( value === '' ) {
		return false;
	}

	return 'trimSnaps';
};

/**
 * Fade and tabs mode both stack every slide in one grid cell, so all slides
 * share the same offset. Embla's default trimSnaps would then merge them into
 * a single snap (e.g. on reInit after a window resize), collapsing the tab
 * list to one tab, and dragFree/multi-slide slidesToScroll are meaningless.
 * Fade additionally requires align: 'center'.
 * See https://www.embla-carousel.com/docs/plugins/fade
 *
 * @param {EmblaOptionsType} options         Base Embla options.
 * @param {Object}           mode            Carousel mode.
 * @param {'slide'|'fade'}   mode.transition Active transition style.
 * @param {boolean}          mode.useTabs    Whether the carousel is in tabs mode.
 */
export const applyStackedOverrides = (
	options: EmblaOptionsType,
	{ transition, useTabs }: { transition: 'slide' | 'fade'; useTabs: boolean },
): EmblaOptionsType => {
	const isFade = transition === 'fade';
	if ( ! isFade && ! useTabs ) {
		return options;
	}

	return {
		...options,
		...( isFade ? { align: 'center' as const } : {} ),
		containScroll: false,
		dragFree: false,
		slidesToScroll: 1,
	};
};

export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)';

type WithBreakpoints = { breakpoints?: Record<string, object> };

/**
 * Embla applies `breakpoints` at runtime, including when the visitor changes the setting.
 *
 * @param {Object} options   Embla core or plugin options.
 * @param {Object} overrides Options to use when reduced motion is requested.
 */
export const withReducedMotion = <T extends WithBreakpoints>(
	options: T,
	overrides: NonNullable<T[ 'breakpoints' ]>[ string ],
): T => {
	const { [ REDUCED_MOTION_QUERY ]: existing, ...others } = options.breakpoints ?? {};

	return {
		...options,
		breakpoints: {
			...others,
			[ REDUCED_MOTION_QUERY ]: { ...existing, ...overrides },
		},
	};
};
