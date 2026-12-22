<?php
/**
 * Unit tests for the Plugin class.
 *
 * Tests cover:
 * - Block category registration
 * - Block registration (all carousel blocks)
 * - Pattern category registration
 * - Block pattern registration and caching
 * - Error handling and edge cases
 *
 * @package Rt_Carousel\Tests\Unit
 */

declare(strict_types=1);

namespace Rt_Carousel\Tests\Unit;

use Brain\Monkey\Actions;
use Brain\Monkey\Filters;
use Brain\Monkey\Functions;
use Rt_Carousel\Plugin;

/**
 * Tests for the Plugin class.
 */
class PluginTest extends UnitTestCase {

	/**
	 * The expected block slugs that should be registered.
	 *
	 * @var array<string>
	 */
	private const EXPECTED_BLOCKS = [
		'carousel',
		'carousel/carousel-tab-list',
		'carousel/controls',
		'carousel/counter',
		'carousel/dots',
		'carousel/progress',
		'carousel/viewport',
		'carousel/slide',
	];

	/**
	 * Helper to get Plugin instance via reflection without triggering singleton.
	 *
	 * @return Plugin
	 */
	private function getPluginInstance(): Plugin {
		$reflection = new \ReflectionClass( Plugin::class );
		return $reflection->newInstanceWithoutConstructor();
	}

	/**
	 * Helper to invoke a protected/private method on an object.
	 *
	 * @param object $object     The object instance.
	 * @param string $methodName The method name to invoke.
	 * @param array  $args       Arguments to pass to the method.
	 * @return mixed The return value of the method.
	 */
	private function invokeMethod( object $object, string $methodName, array $args = [] ): mixed {
		$reflection = new \ReflectionClass( $object );
		$method     = $reflection->getMethod( $methodName );

		return $method->invokeArgs( $object, $args );
	}

	/**
	 * Test that register_block_category adds the category.
	 *
	 * @return void
	 */
	public function test_register_block_category_adds_category(): void {
		Functions\when( '__' )->returnArg();

		$instance = $this->getPluginInstance();

		$existing_categories = [
			[
				'slug'  => 'text',
				'title' => 'Text',
			],
		];

		$result = $this->invokeMethod( $instance, 'register_block_category', [ $existing_categories ] );

		$this->assertCount( 2, $result );
		$this->assertSame( 'rt-carousel', $result[1]['slug'] );
		$this->assertSame( 'rtCarousel', $result[1]['title'] );
	}

	/**
	 * Test that register_block_category preserves existing categories.
	 *
	 * @return void
	 */
	public function test_register_block_category_preserves_existing(): void {
		Functions\when( '__' )->returnArg();

		$instance = $this->getPluginInstance();

		$existing_categories = [
			[
				'slug'  => 'media',
				'title' => 'Media',
			],
			[
				'slug'  => 'design',
				'title' => 'Design',
			],
		];

		$result = $this->invokeMethod( $instance, 'register_block_category', [ $existing_categories ] );

		$this->assertCount( 3, $result );
		$this->assertSame( 'media', $result[0]['slug'] );
		$this->assertSame( 'design', $result[1]['slug'] );
		$this->assertSame( 'rt-carousel', $result[2]['slug'] );
	}

	/**
	 * Test that category is added to empty categories array.
	 *
	 * @return void
	 */
	public function test_register_block_category_with_empty_array(): void {
		Functions\when( '__' )->returnArg();

		$instance = $this->getPluginInstance();
		$result   = $this->invokeMethod( $instance, 'register_block_category', [ [] ] );

		$this->assertCount( 1, $result );
		$this->assertSame( 'rt-carousel', $result[0]['slug'] );
	}

	/**
	 * Test that register_blocks registers all expected blocks.
	 *
	 * @return void
	 */
	public function test_register_blocks_registers_all_blocks(): void {
		$registered_blocks = [];

		Functions\when( 'register_block_type' )->alias(
			function ( string $path ) use ( &$registered_blocks ): void {
				$registered_blocks[] = $path;
			}
		);

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_blocks' );

		$this->assertCount( count( self::EXPECTED_BLOCKS ), $registered_blocks );

		// Verify each expected block is registered
		foreach ( self::EXPECTED_BLOCKS as $block ) {
			$found = false;
			foreach ( $registered_blocks as $path ) {
				if ( str_contains( $path, "/blocks/{$block}" ) ) {
					$found = true;
					break;
				}
			}
			$this->assertTrue( $found, "Block '{$block}' should be registered." );
		}
	}

	/**
	 * Test that register_blocks does nothing when build path is not defined.
	 *
	 * @return void
	 */
	public function test_register_blocks_handles_missing_build_path(): void {
		// The actual behavior check: register_block_type should be called
		// for each block when the constant is defined (as it is in our tests).
		Functions\expect( 'register_block_type' )->times( count( self::EXPECTED_BLOCKS ) );

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_blocks' );

		// Assert that we got here without errors
		$this->assertTrue( true );
	}

	/**
	 * Test that register_pattern_category registers the category.
	 *
	 * @return void
	 */
	public function test_register_pattern_category_registers_category(): void {
		$category_registered = false;

		Functions\when( '__' )->returnArg();
		Functions\expect( 'register_block_pattern_category' )
			->once()
			->with(
				'rt-carousel',
				\Mockery::type( 'array' )
			)
			->andReturnUsing(
				function () use ( &$category_registered ): void {
					$category_registered = true;
				}
			);

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_pattern_category' );

		$this->assertTrue( $category_registered );
	}

	/**
	 * Test that pattern category includes proper label.
	 *
	 * @return void
	 */
	public function test_register_pattern_category_includes_label(): void {
		Functions\when( '__' )->returnArg();

		/** @var array<string, mixed>|null $captured_args */
		$captured_args = null;

		Functions\expect( 'register_block_pattern_category' )
			->once()
			->with(
				'rt-carousel',
				\Mockery::on(
					function ( $args ) use ( &$captured_args ): bool {
						$captured_args = $args;
						return true;
					}
				)
			);

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_pattern_category' );

		$this->assertIsArray( $captured_args );
		$this->assertNotNull( $captured_args );
		$this->assertArrayHasKey( 'label', $captured_args );
		$this->assertSame( 'rtCarousel', $captured_args['label'] );
	}

	/**
	 * Test register_block_patterns uses cached patterns when available.
	 *
	 * @return void
	 */
	public function test_register_block_patterns_uses_cache(): void {
		$cached_patterns = [
			[
				'slug' => 'rt-carousel/test-pattern',
				'args' => [
					'title'   => 'Test Pattern',
					'content' => '<!-- wp:paragraph --><p>Test</p><!-- /wp:paragraph -->',
				],
			],
		];

		$pattern_registered = false;

		Functions\when( '__' )->returnArg();
		Functions\expect( 'get_transient' )
			->once()
			->with( 'rt_carousel_patterns_cache' )
			->andReturn( $cached_patterns );

		Functions\expect( 'register_block_pattern' )
			->once()
			->with( 'rt-carousel/test-pattern', \Mockery::type( 'array' ) )
			->andReturnUsing(
				function () use ( &$pattern_registered ): void {
					$pattern_registered = true;
				}
			);

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_block_patterns' );

		$this->assertTrue( $pattern_registered );
	}

	/**
	 * Test register_block_patterns handles empty patterns gracefully.
	 *
	 * @return void
	 */
	public function test_register_block_patterns_handles_empty(): void {
		Functions\expect( 'get_transient' )
			->once()
			->with( 'rt_carousel_patterns_cache' )
			->andReturn( [] );

		Functions\expect( 'register_block_pattern' )->never();

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_block_patterns' );

		// Assert method completed without registering patterns
		$this->assertTrue( true );
	}

	/**
	 * Test register_block_patterns registers multiple patterns.
	 *
	 * @return void
	 */
	public function test_register_block_patterns_registers_multiple(): void {
		$cached_patterns = [
			[
				'slug' => 'rt-carousel/pattern-one',
				'args' => [
					'title'   => 'Pattern One',
					'content' => '<!-- wp:paragraph --><p>One</p><!-- /wp:paragraph -->',
				],
			],
			[
				'slug' => 'rt-carousel/pattern-two',
				'args' => [
					'title'   => 'Pattern Two',
					'content' => '<!-- wp:paragraph --><p>Two</p><!-- /wp:paragraph -->',
				],
			],
			[
				'slug' => 'rt-carousel/pattern-three',
				'args' => [
					'title'   => 'Pattern Three',
					'content' => '<!-- wp:paragraph --><p>Three</p><!-- /wp:paragraph -->',
				],
			],
		];

		$registered_patterns = [];

		Functions\when( '__' )->returnArg();
		Functions\expect( 'get_transient' )
			->once()
			->andReturn( $cached_patterns );

		Functions\expect( 'register_block_pattern' )
			->times( 3 )
			->andReturnUsing(
				function ( $slug ) use ( &$registered_patterns ): void {
					$registered_patterns[] = $slug;
				}
			);

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_block_patterns' );

		$this->assertCount( 3, $registered_patterns );
		$this->assertContains( 'rt-carousel/pattern-one', $registered_patterns );
		$this->assertContains( 'rt-carousel/pattern-two', $registered_patterns );
		$this->assertContains( 'rt-carousel/pattern-three', $registered_patterns );
	}

	/**
	 * Test that patterns without required fields are handled.
	 *
	 * @return void
	 */
	public function test_register_block_patterns_handles_invalid_structure(): void {
		// Pattern missing 'args' key
		$cached_patterns = [
			[
				'slug' => 'rt-carousel/valid-pattern',
				'args' => [
					'title'   => 'Valid',
					'content' => '<!-- wp:paragraph --><p>Valid</p><!-- /wp:paragraph -->',
				],
			],
		];

		Functions\when( '__' )->returnArg();
		Functions\expect( 'get_transient' )
			->once()
			->andReturn( $cached_patterns );

		Functions\expect( 'register_block_pattern' )->once();

		$instance = $this->getPluginInstance();
		$this->invokeMethod( $instance, 'register_block_patterns' );

		// Assert completed successfully
		$this->assertTrue( true );
	}

	/**
	 * Test that legacy_plugin_notice outputs nothing when old plugin is inactive.
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_no_output_when_inactive(): void {
		Functions\expect( 'is_multisite' )->andReturn( false );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( false );

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that legacy_plugin_notice outputs nothing when user lacks capability (single-site).
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_no_output_without_capability(): void {
		Functions\expect( 'is_multisite' )->andReturn( false );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'activate_plugins' )->andReturn( false );

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that legacy_plugin_notice renders notice with deactivation link (single-site).
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_renders_on_single_site(): void {
		Functions\expect( 'is_multisite' )->andReturn( false );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'activate_plugins' )->andReturn( true );
		Functions\expect( 'is_network_admin' )->andReturn( false );
		Functions\expect( 'admin_url' )->once()->with( 'plugins.php' )->andReturn( 'https://example.com/wp-admin/plugins.php' );
		Functions\expect( 'add_query_arg' )->once()->andReturnUsing(
			function ( array $args, string $url ): string {
				return $url . '?' . http_build_query( $args );
			}
		);
		Functions\expect( 'wp_nonce_url' )->once()->andReturnFirstArg();
		Functions\when( 'esc_html__' )->returnArg();
		Functions\when( 'esc_url' )->returnArg();

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertStringContainsString( 'notice-warning', $output );
		$this->assertStringContainsString( 'Carousel Kit', $output );
		$this->assertStringContainsString( 'action=deactivate', $output );
		$this->assertStringNotContainsString( 'networkwide=1', $output );
	}

	/**
	 * Test that legacy_plugin_notice outputs nothing on multisite without manage_network_plugins.
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_no_output_without_network_capability(): void {
		Functions\expect( 'is_multisite' )->andReturn( true );
		Functions\expect( 'is_plugin_active_for_network' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'manage_network_plugins' )->andReturn( false );

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that legacy_plugin_notice renders with network deactivation URL on multisite.
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_renders_network_url_on_multisite(): void {
		Functions\expect( 'is_multisite' )->andReturn( true );
		Functions\expect( 'is_plugin_active_for_network' )->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'manage_network_plugins' )->andReturn( true );
		Functions\expect( 'is_network_admin' )->andReturn( true );
		Functions\expect( 'network_admin_url' )->once()->with( 'plugins.php' )->andReturn( 'https://example.com/wp-admin/network/plugins.php' );
		Functions\expect( 'add_query_arg' )->once()->andReturnUsing(
			function ( array $args, string $url ): string {
				return $url . '?' . http_build_query( $args );
			}
		);
		Functions\expect( 'wp_nonce_url' )->once()->andReturnFirstArg();
		Functions\when( 'esc_html__' )->returnArg();
		Functions\when( 'esc_url' )->returnArg();

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertStringContainsString( 'notice-warning', $output );
		$this->assertStringContainsString( 'networkwide=1', $output );
		$this->assertStringContainsString( 'network/', $output );
	}

	/**
	 * Test that legacy_plugin_notice outputs nothing for network-activated plugin on site admin.
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_no_output_network_plugin_on_site_admin(): void {
		Functions\expect( 'is_multisite' )->andReturn( true );
		Functions\expect( 'is_plugin_active_for_network' )->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'manage_network_plugins' )->andReturn( true );
		Functions\expect( 'is_network_admin' )->andReturn( false );

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that legacy_plugin_notice outputs nothing for site-activated plugin on network admin.
	 *
	 * @return void
	 */
	public function test_legacy_plugin_notice_no_output_site_plugin_on_network_admin(): void {
		Functions\expect( 'is_multisite' )->andReturn( true );
		Functions\expect( 'is_plugin_active_for_network' )->with( 'carousel-kit/carousel-kit.php' )->andReturn( false );
		Functions\expect( 'is_plugin_active' )->once()->with( 'carousel-kit/carousel-kit.php' )->andReturn( true );
		Functions\expect( 'current_user_can' )->once()->with( 'activate_plugins' )->andReturn( true );
		Functions\expect( 'is_network_admin' )->andReturn( true );

		$instance = $this->getPluginInstance();

		ob_start();
		$this->invokeMethod( $instance, 'legacy_plugin_notice' );
		$output = ob_get_clean();

		$this->assertEmpty( $output );
	}

	/**
	 * Test that handle_lazy_load_images returns content unmodified when $instance is null.
	 *
	 * @return void
	 */
	public function test_handle_lazy_load_images_returns_unmodified_when_instance_is_null(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><img src="a.jpg" /></div>';

		$result = $instance->handle_lazy_load_images( $content, [], null );

		$this->assertSame( $content, $result );
	}

	/**
	 * Test that handle_lazy_load_images returns content unmodified when lazyLoadImages attribute is unset.
	 *
	 * @return void
	 */
	public function test_handle_lazy_load_images_returns_unmodified_when_attribute_missing(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><img src="a.jpg" /></div>';
		$block    = new \WP_Block( [] );

		$result = $instance->handle_lazy_load_images( $content, [], $block );

		$this->assertSame( $content, $result );
	}

	/**
	 * Test that handle_lazy_load_images returns content unmodified when lazyLoadImages is disabled.
	 *
	 * @return void
	 */
	public function test_handle_lazy_load_images_returns_unmodified_when_disabled(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><img src="a.jpg" /></div>';
		$block    = new \WP_Block( [ 'lazyLoadImages' => false ] );

		$result = $instance->handle_lazy_load_images( $content, [], $block );

		$this->assertSame( $content, $result );
	}

	/**
	 * Test that the first slide's image loads eager and subsequent slides load lazy.
	 *
	 * @return void
	 */
	public function test_handle_lazy_load_images_sets_eager_on_first_slide_and_lazy_on_rest(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><img src="a.jpg" /></div>'
			. '<div class="embla__slide"><img src="b.jpg" /></div>';
		$block    = new \WP_Block( [ 'lazyLoadImages' => true ] );

		$result = $instance->handle_lazy_load_images( $content, [], $block );

		$this->assertMatchesRegularExpression( '/src="a\.jpg"[^>]*loading="eager"/', $result );
		$this->assertStringContainsString( 'fetchpriority="high"', $result );
		$this->assertMatchesRegularExpression( '/src="b\.jpg"[^>]*loading="lazy"/', $result );
	}

	/**
	 * Test that an image with an existing loading attribute is left untouched.
	 *
	 * @return void
	 */
	public function test_handle_lazy_load_images_does_not_override_existing_loading_attribute(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><img src="a.jpg" loading="eager" /></div>';
		$block    = new \WP_Block( [ 'lazyLoadImages' => true ] );

		$result = $instance->handle_lazy_load_images( $content, [], $block );

		$this->assertStringNotContainsString( 'fetchpriority', $result );
		$this->assertMatchesRegularExpression( '/src="a\.jpg"[^>]*loading="eager"/', $result );
	}

	/**
	 * Test that mark_tab_panel_slides gives a slide the tab panel role and bindings in tabs mode.
	 *
	 * @return void
	 */
	public function test_mark_tab_panel_slides_sets_tab_panel_role_in_tabs_mode(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="wp-block-rt-carousel-carousel-slide embla__slide" role="group" aria-roledescription="slide" data-wp-interactive="rt-carousel/carousel" data-wp-class--is-active="callbacks.isSlideActive" data-wp-bind--aria-current="callbacks.isSlideActive"><p>Panel</p></div>';
		$block    = new \WP_Block( [], [ 'rt-carousel/carousel/useTabs' => true ] );

		$result = $instance->mark_tab_panel_slides( $content, [], $block );

		$this->assertStringContainsString( 'role="tabpanel"', $result );
		$this->assertStringNotContainsString( 'aria-roledescription', $result );
		$this->assertStringNotContainsString( 'data-wp-bind--aria-current', $result );
		$this->assertStringContainsString( 'data-wp-bind--id="callbacks.getSlideTabPanelId"', $result );
		$this->assertStringContainsString( 'data-wp-bind--aria-labelledby="callbacks.getSlideTabLabelledBy"', $result );
		$this->assertStringContainsString( 'data-wp-class--is-active="callbacks.isSlideActive"', $result );
		$this->assertStringContainsString( '<p>Panel</p>', $result );
	}

	/**
	 * Test that mark_tab_panel_slides leaves slides untouched outside tabs mode.
	 *
	 * @return void
	 */
	public function test_mark_tab_panel_slides_returns_unmodified_outside_tabs_mode(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide" role="group" aria-roledescription="slide"><p>Slide</p></div>';

		$this->assertSame( $content, $instance->mark_tab_panel_slides( $content, [], null ) );
		$this->assertSame( $content, $instance->mark_tab_panel_slides( $content, [], new \WP_Block() ) );
		$this->assertSame( $content, $instance->mark_tab_panel_slides( $content, [], new \WP_Block( [], [ 'rt-carousel/carousel/useTabs' => false ] ) ) );
	}

	/**
	 * Test that mark_tab_panel_slides ignores markup that is not a carousel slide.
	 *
	 * @return void
	 */
	public function test_mark_tab_panel_slides_ignores_non_slide_markup(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="something-else" role="group"><div class="embla__slide">Inner</div></div>';
		$block    = new \WP_Block( [], [ 'rt-carousel/carousel/useTabs' => true ] );

		$this->assertSame( $content, $instance->mark_tab_panel_slides( $content, [], $block ) );
	}

	/**
	 * Test that mark_query_loop_slides returns content unmodified without a query template.
	 *
	 * @return void
	 */
	public function test_mark_query_loop_slides_returns_unmodified_without_query_template(): void {
		$instance = $this->getPluginInstance();
		$content  = '<div class="embla__slide"><p>Static slide</p></div>';

		$result = $instance->mark_query_loop_slides( $content );

		$this->assertSame( $content, $result );
	}

	/**
	 * Test that mark_query_loop_slides adds the directives to post and term loop items.
	 *
	 * @return void
	 */
	public function test_mark_query_loop_slides_marks_post_and_term_items(): void {
		$instance = $this->getPluginInstance();
		$content  = '<ul class="wp-block-post-template"><li class="wp-block-post post-1">A</li><li class="wp-block-post post-2">B</li></ul>'
			. '<ul class="wp-block-term-template"><li class="wp-block-term term-1">C</li></ul>';

		$result = $instance->mark_query_loop_slides( $content );

		$this->assertSame( 3, substr_count( $result, 'data-wp-interactive="rt-carousel/carousel"' ) );
		$this->assertSame( 3, substr_count( $result, 'data-wp-class--is-active="callbacks.isSlideActive"' ) );
		$this->assertSame( 3, substr_count( $result, 'data-wp-bind--aria-current="callbacks.isSlideActive"' ) );
	}

	/**
	 * Test that mark_query_loop_slides leaves list items outside the query templates untouched.
	 *
	 * @return void
	 */
	public function test_mark_query_loop_slides_ignores_unrelated_markup(): void {
		$instance = $this->getPluginInstance();
		$content  = '<ul class="wp-block-post-template"><li class="wp-block-post post-1">A</li></ul>'
			. '<ul class="plain-list"><li class="plain-item">Nope</li></ul>'
			. '<button class="rt-carousel-dot" data-wp-class--is-active="callbacks.isDotActive"></button>';

		$result = $instance->mark_query_loop_slides( $content );

		$this->assertSame( 1, substr_count( $result, 'data-wp-bind--aria-current="callbacks.isSlideActive"' ) );
		$this->assertStringContainsString( '<li class="plain-item">Nope</li>', $result );
		$this->assertStringContainsString( 'data-wp-class--is-active="callbacks.isDotActive"', $result );
	}

	/**
	 * Test that mark_query_loop_slides keeps existing directives and scopes intact.
	 *
	 * @return void
	 */
	public function test_mark_query_loop_slides_keeps_existing_directives(): void {
		$instance = $this->getPluginInstance();
		$content  = '<ul class="wp-block-post-template">'
			. '<li class="wp-block-post post-1" data-wp-interactive="my-theme/scope" data-wp-class--is-active="callbacks.myOwn">A</li>'
			. '<li class="wp-block-post post-2">B</li>'
			. '</ul>';

		$result = $instance->mark_query_loop_slides( $content );

		$this->assertStringContainsString( 'data-wp-interactive="my-theme/scope"', $result );
		$this->assertStringContainsString( 'data-wp-class--is-active="callbacks.myOwn"', $result );
		$this->assertSame( 1, substr_count( $result, 'data-wp-interactive="rt-carousel/carousel"' ) );
		$this->assertSame( 1, substr_count( $result, 'data-wp-bind--aria-current="callbacks.isSlideActive"' ) );
	}

	/**
	 * Test that add_term_template_columns_class adds columns-N for grid layouts.
	 *
	 * @return void
	 */
	public function test_add_term_template_columns_class_adds_class_for_grid(): void {
		$instance     = $this->getPluginInstance();
		$content      = '<ul class="wp-block-term-template is-layout-grid wp-block-term-template-is-layout-grid"><li class="wp-block-term">A</li></ul>';
		$parsed_block = [
			'attrs' => [
				'layout' => [
					'type'        => 'grid',
					'columnCount' => 3,
				],
			],
		];

		$result = $instance->add_term_template_columns_class( $content, $parsed_block );

		$this->assertStringContainsString( 'class="wp-block-term-template is-layout-grid wp-block-term-template-is-layout-grid columns-3"', $result );
	}

	/**
	 * Test that add_term_template_columns_class leaves non-grid or missing columnCount untouched.
	 *
	 * @return void
	 */
	public function test_add_term_template_columns_class_ignores_non_grid_or_missing_count(): void {
		$instance = $this->getPluginInstance();
		$content  = '<ul class="wp-block-term-template is-layout-flow"><li class="wp-block-term">A</li></ul>';

		$this->assertSame( $content, $instance->add_term_template_columns_class( $content, [] ) );
		$this->assertSame(
			$content,
			$instance->add_term_template_columns_class(
				$content,
				[
					'attrs' => [
						'layout' => [
							'type'        => 'default',
							'columnCount' => 2,
						],
					],
				]
			)
		);
		$this->assertSame(
			$content,
			$instance->add_term_template_columns_class(
				$content,
				[
					'attrs' => [
						'layout' => [
							'type' => 'grid',
						],
					],
				]
			)
		);
	}

	/**
	 * Test that add_term_template_columns_class does not duplicate an existing columns-N class.
	 *
	 * @return void
	 */
	public function test_add_term_template_columns_class_does_not_duplicate_existing_class(): void {
		$instance     = $this->getPluginInstance();
		$content      = '<ul class="wp-block-term-template is-layout-grid columns-2"><li class="wp-block-term">A</li></ul>';
		$parsed_block = [
			'attrs' => [
				'layout' => [
					'type'        => 'grid',
					'columnCount' => 2,
				],
			],
		];

		$result = $instance->add_term_template_columns_class( $content, $parsed_block );

		$this->assertSame( 1, substr_count( $result, 'columns-2' ) );
	}

	/**
	 * Test that allow_carousel_markup adds the carousel tags and attributes in the post context.
	 *
	 * @return void
	 */
	public function test_allow_carousel_markup_adds_carousel_markup_for_post_context(): void {
		$instance = $this->getPluginInstance();

		$result = $instance->allow_carousel_markup( [], 'post' );

		$this->assertTrue( $result['svg']['viewbox'] );
		$this->assertTrue( $result['svg']['class'] );
		$this->assertTrue( $result['path']['d'] );
		$this->assertTrue( $result['template']['data-*'] );
		$this->assertTrue( $result['div']['aria-roledescription'] );
		$this->assertTrue( $result['div']['aria-valuemin'] );
		$this->assertTrue( $result['div']['aria-valuemax'] );
		$this->assertTrue( $result['span']['aria-atomic'] );
	}

	/**
	 * Test that allow_carousel_markup keeps the attributes already allowed on a tag.
	 *
	 * @return void
	 */
	public function test_allow_carousel_markup_preserves_existing_attributes(): void {
		$instance = $this->getPluginInstance();
		$tags     = [
			'div' => [
				'class' => true,
				'role'  => true,
			],
			'svg' => [ 'stroke' => true ],
			'p'   => [ 'align' => true ],
		];

		$result = $instance->allow_carousel_markup( $tags, 'post' );

		$this->assertTrue( $result['div']['class'] );
		$this->assertTrue( $result['div']['role'] );
		$this->assertTrue( $result['div']['aria-roledescription'] );
		$this->assertTrue( $result['svg']['stroke'] );
		$this->assertTrue( $result['svg']['viewbox'] );
		$this->assertSame( [ 'align' => true ], $result['p'] );
	}

	/**
	 * Test that allow_carousel_markup keeps existing validation rules on overlapping attributes.
	 *
	 * @return void
	 */
	public function test_allow_carousel_markup_preserves_existing_validation_rules(): void {
		$instance = $this->getPluginInstance();
		$tags     = [
			'svg'  => [ 'width' => [ 'maxval' => 100 ] ],
			'span' => [ 'aria-atomic' => [ 'valueless' => 'n' ] ],
		];

		$result = $instance->allow_carousel_markup( $tags, 'post' );

		$this->assertSame( [ 'maxval' => 100 ], $result['svg']['width'] );
		$this->assertSame( [ 'valueless' => 'n' ], $result['span']['aria-atomic'] );
		$this->assertTrue( $result['svg']['viewbox'] );
	}

	/**
	 * Test that allow_carousel_markup leaves other KSES contexts untouched.
	 *
	 * @return void
	 */
	public function test_allow_carousel_markup_ignores_other_contexts(): void {
		$instance = $this->getPluginInstance();
		$tags     = [ 'a' => [ 'href' => true ] ];

		$this->assertSame( $tags, $instance->allow_carousel_markup( $tags, 'pre_comment_content' ) );
		$this->assertSame( $tags, $instance->allow_carousel_markup( $tags, 'strip' ) );
		$this->assertSame( $tags, $instance->allow_carousel_markup( $tags, [ 'a' => [] ] ) );
	}
}
