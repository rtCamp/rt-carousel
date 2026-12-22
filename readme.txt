=== rtCarousel – Flexible Carousel & Slider Block for Images, Videos, Testimonials & More ===
Contributors: rtcamp, iamdanih17, immasud, gagan0123, up1512001, mi5t4n, aviral89, vishal4669, imrraaj, aishwarryapande
Tags: carousel, slider, block, interactivity-api, embla
Requires at least: 6.6
Tested up to: 7.2
Requires PHP: 8.2
Stable tag: 3.0.0
License: GPL-2.0-or-later
License URI: https://www.gnu.org/licenses/gpl-2.0.html

A modular, high-performance carousel block for WordPress, powered by the Interactivity API and Embla Carousel.

== Description ==

**rtCarousel** is a flexible, accessible carousel block for the WordPress block editor. Build dynamic carousels for posts, testimonials, images, and more—without writing code.

= Features =

* **Compound Block Architecture** – Mix and match any blocks inside the carousel
* **High Performance** – Powered by Embla Carousel v8
* **Interactivity API** – Reactive state management with zero hydration overhead
* **Query Loop Support** – Each post in a Query Loop becomes a slide automatically
* **Accessibility** – W3C-compliant roles, labels, keyboard navigation, and reduced-motion support
* **RTL Support** – Built-in support for Right-to-Left languages

= Block Components =

1. **Carousel** – The main wrapper and controller
2. **Carousel Viewport** – The visible scrolling area
3. **Carousel Slide** – Container for individual slides
4. **Carousel Controls** – Previous/Next navigation buttons
5. **Carousel Dots** – Pagination indicators
6. **Carousel Progress** – Progress bar for the carousel
7. **Carousel Counter** – Current slide counter for the carousel
8. **Tab List** – Tab navigation for a carousel in tabs mode

= Use Cases =

* Image galleries and sliders
* Testimonial carousels
* Post/product showcases
* Logo showcases
* Hero banners with multiple slides

= Source Code =

This plugin release includes transpiled production assets for performance. The complete, human-readable source code is publicly available at:

* https://github.com/rtCamp/rt-carousel

Build scripts, development files, and original TypeScript/JavaScript/PHP sources are maintained in that repository.

== Installation ==

1. Upload the `rt-carousel` folder to `/wp-content/plugins/`
2. Activate the plugin through the **Plugins** menu in WordPress
3. In the block editor, search for "Carousel" and insert the block

== Frequently Asked Questions ==

= Does it work with Full Site Editing? =

Yes! rtCarousel is fully compatible with FSE. Use it in templates, template parts, and anywhere blocks are supported.

= Can I nest other blocks inside slides? =

Absolutely. Each slide accepts any WordPress block—images, paragraphs, groups, columns, and third-party blocks.

= Does it support the Query Loop block? =

Yes. Add a Query Loop inside the Carousel Viewport, and each post becomes a slide automatically.

= Is it accessible? =

Yes. The carousel follows W3C accessibility guidelines with proper ARIA roles, labels, and full keyboard navigation. It also respects the reduced-motion setting: slides, dots and the progress bar change without animation, and Autoplay / Auto Scroll do not start.

= Can I have multiple carousels on the same page? =

Yes. Each carousel instance maintains its own independent state.

= I am using "Carousel Kit". How do I upgrade to rtCarousel? =

rtCarousel is the successor to Carousel Kit. Simply install and activate rtCarousel — it will automatically migrate all existing carousel blocks in your content. You will see an admin notice prompting you to deactivate the old Carousel Kit plugin. After deactivating it, you can safely delete it.

== Screenshots ==

1. Carousel block in the editor with multiple slides

== Changelog ==

= 3.0.0 =
* New: Add arrow position options (below, overlay, outside) to the Carousel Controls block.
* New: Add Slides per View setting (1–6) to the Carousel block with gap-aware sizing.
* New: Respect `prefers-reduced-motion` in carousel animations, indicators, Autoplay, and Auto Scroll.
* Fix: Fix v2.1.0 upgrade block validation, responsive tablet/mobile layouts for column presets and Slides per View, RTL counter digit ordering, overlay controls slide clearance, and editor state/Tabs wizard sync.
* Fix: Prevent vertical slide overflow and overlap, and observe all slides for resize updates in the editor.
* Fix: Enhance overlay button visibility and alignment in the editor and add an insertion guard for carousel navigation blocks.
* Fix: Add term template columns class for grid layouts in Terms Query carousels.
* Fix: Account for gap in column block style width calculations.
* Fix: Fix carousel tab indexing and improve mobile responsiveness.
* Fix: Allow carousel block markup through KSES for users without `unfiltered_html`.
* Fix: Scroll editor carousel to the snap containing the selected slide.
* Fix: Set `isPlaying` while Auto Scroll is running.
* Security: Update Composer and npm dependencies (including `@types/react`) for security fixes.
* Tweak: Streamline distribution ZIP packaging using `.distignore` exclusions.
* Tweak: Update "Tested up to" WordPress version to 7.2.
* Tweak: Upgrade `@wordpress/scripts` to v37, Node.js to 24, and migrate Jest and ESLint configurations.
* Tweak: Update PHPUnit `PluginTest` block count and add CI workflow for PHPUnit tests.

= 2.1.0 =
* New: add fade transition option.
* New: add Embla Auto Scroll plugin support with editor controls.
* New: Add LazyLoadImages toggle to Carousel block with per-slide override option.
* New: Added carousel tabs mode.
* Tweak: Add logic to reset autoplay and autoscroll on carousel interaction.
* Tweak: Fixes issues with tab not able to edit tab title and also removes tab lists when tabs are toggled off.
* Tweak: Mark query loop slides with the active-slide directives.
* Tweak: Improve Auto Scroll UX and enforce compatible transition settings.
* Tweak: Add logic to reset autoplay and autoscroll on carousel interaction.

= 2.0.3 =
* Tweak: Update plugin display name to a more descriptive title for discoverability.


= 2.0.2 =
* New: Carousel Counter block with an accessible current/total slide indicator
* New: Slide template picker and starter templates for new carousel blocks
* New: Terms Query support and Terms Query carousel pattern
* Tweak: Confirm compatibility with WordPress 7.0
* Tweak: Update JavaScript dependencies for upstream security and maintenance fixes


= 2.0.1 =
* New: Add a11y announcements for carousel slide changes
* Fix: Carousel dot focus loss with VoiceOver activation
* Refactor: Replace automatic plugin deactivation with an admin notice


= 2.0.0 =
* New: Carousel progress bar block
* New: Vertical alignment support for carousel slides
* New: wp-env configuration for local development
* Fix: Navigation buttons and drag not working in vertical Query Loop carousels
* Fix: Block toolbar remaining visible when selected slide scrolls out of view
* Fix: Carousel initialization state not properly tracked
* Fix: Remove development files from distribution package
* Refactor: Rename plugin from "Carousel Kit" to "rtCarousel" with automatic content migration


= 1.0.4 =
* New: Update minimum requirements to PHP 8.2 and WordPress 6.6
* New: Implement PHP class autoloader for better performance and security
* New: Add localization support and updated .pot files
* New: Add uninstall.php for clean data removal upon plugin deletion
* New: Add placeholder logos and updated hero carousel patterns
* New: Add new screenshot images for WordPress.org plugin preview
* New: Add direct access protection for core PHP files and Autoloader
* Fix: Resolve CSS linting issues and remove unnecessary grid properties
* Fix: Improve transition effects and clean up unused style properties
* Fix: Update package dependencies (minimatch, serialize-javascript, svgo, and immutable)
* Fix: Update @wordpress/scripts to allow minor updates and maintain compatibility
* Fix: Refine .distignore and distribution targets to minimize package size
* Fix: Standardize script paths in composer.json to use local binaries
* Fix: Correct release links in documentation and update contributor lists
* Fix: Update PHPCS and PHPStan configurations for better development workflow

= 1.0.3 =
* Fix: (Editor): Prevent ghost slides and state corruption when clicking between slides
* Fix: Swap misplaced editor images and remove hardcoded aspect ratio
* Fix: Outdated plugin version in plugin header

= 1.0.2 =
* Fix: Demo pattern now shows 4 slides per view
* Fix: Replace PNG images with optimized WEBP format
* New: Setup wizard styles
* New: Slide appender and setup wizard

[CHECK THE FULL CHANGELOG](https://github.com/rtCamp/rt-carousel/blob/main/CHANGELOG.md)

== Upgrade Notice ==

= 2.0.0 =
Plugin renamed from "Carousel Kit" to "rtCarousel". Existing carousel blocks are automatically migrated on activation. You will see an admin notice prompting you to deactivate the old Carousel Kit plugin, which can then be safely deleted.
