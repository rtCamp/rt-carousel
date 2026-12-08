import type { EmblaOptionsType } from 'embla-carousel';
import {
	applyStackedOverrides,
	REDUCED_MOTION_QUERY,
	withReducedMotion,
} from '../embla-options';

describe( 'applyStackedOverrides', () => {
	const base = { containScroll: 'trimSnaps' as const, slidesToScroll: 'auto' as const, dragFree: true, align: 'start' as const, loop: false };

	it( 'returns options unchanged for a sliding, non-tabs carousel', () => {
		expect( applyStackedOverrides( base, { transition: 'slide', useTabs: false } ) ).toBe( base );
	} );

	it( 'disables snap trimming and grouping in tabs mode, keeping alignment', () => {
		expect( applyStackedOverrides( base, { transition: 'slide', useTabs: true } ) ).toEqual( {
			containScroll: false,
			slidesToScroll: 1,
			dragFree: false,
			align: 'start',
			loop: false,
		} );
	} );

	it( 'also forces center alignment for fade, with or without tabs', () => {
		const expected = {
			containScroll: false,
			slidesToScroll: 1,
			dragFree: false,
			align: 'center',
			loop: false,
		};
		expect( applyStackedOverrides( base, { transition: 'fade', useTabs: false } ) ).toEqual( expected );
		expect( applyStackedOverrides( base, { transition: 'fade', useTabs: true } ) ).toEqual( expected );
	} );
} );

describe( 'withReducedMotion', () => {
	it( 'adds the overrides under the reduced-motion breakpoint', () => {
		const options: EmblaOptionsType = { loop: true };
		const result = withReducedMotion( options, { duration: 0 } );

		expect( result ).toEqual( {
			loop: true,
			breakpoints: { [ REDUCED_MOTION_QUERY ]: { duration: 0 } },
		} );
	} );

	it( 'keeps other breakpoints', () => {
		const result = withReducedMotion(
			{ breakpoints: { '(min-width: 768px)': { loop: true } } },
			{ duration: 0 },
		);

		expect( result.breakpoints ).toEqual( {
			'(min-width: 768px)': { loop: true },
			[ REDUCED_MOTION_QUERY ]: { duration: 0 },
		} );
	} );

	it( 'merges into an existing reduced-motion entry', () => {
		const result = withReducedMotion(
			{ breakpoints: { [ REDUCED_MOTION_QUERY ]: { loop: false } } },
			{ duration: 0 },
		);

		expect( result.breakpoints?.[ REDUCED_MOTION_QUERY ] ).toEqual( {
			loop: false,
			duration: 0,
		} );
	} );

	it( 'puts the reduced-motion entry last so it wins', () => {
		const result = withReducedMotion(
			{
				breakpoints: {
					[ REDUCED_MOTION_QUERY ]: { loop: false },
					'(min-width: 768px)': { duration: 25 },
				},
			},
			{ duration: 0 },
		);

		expect( Object.keys( result.breakpoints ?? {} ).at( -1 ) ).toBe( REDUCED_MOTION_QUERY );
	} );

	it( 'does not mutate its input', () => {
		const input = { breakpoints: { '(min-width: 768px)': { loop: true } } };

		withReducedMotion( input, { duration: 0 } );

		expect( input ).toEqual( {
			breakpoints: { '(min-width: 768px)': { loop: true } },
		} );
	} );
} );
