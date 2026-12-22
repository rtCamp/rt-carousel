# rtCarousel – Flexible Carousel & Slider Block for Images, Videos, Testimonials & More

![rtCarousel banner](wp-assets/banner-1544x500.png)

![Build Status](https://github.com/rtCamp/rt-carousel/actions/workflows/release.yml/badge.svg?branch=main)
![Latest Release](https://img.shields.io/github/v/release/rtCamp/rt-carousel)
![WordPress Plugin Version](https://img.shields.io/wordpress/plugin/v/rt-carousel)

**A modular, high-performance carousel block for WordPress, powered by the Interactivity API and Embla Carousel.**

[View on WordPress.org](https://wordpress.org/plugins/rt-carousel/)

Easily create dynamic, accessible, and customizable carousels for any content type—posts, testimonials, images, and more. Designed for speed, flexibility, and seamless integration with the WordPress block editor.

## Features

- **Flexible Compound Block Architecture**: Mix and match any blocks inside the carousel.
- **High Performance**: Viewport & Slide Engine powered by Embla Carousel.
- **Interactivity API**: Reactive state management with `data-wp-interactive`.
- **Dynamic Content**: Full support for WordPress **Query Loop** and **Terms Query** blocks.
- **Accessibility**: W3C-compliant roles, labels, keyboard navigation, and reduced-motion support.
- **RTL Support**: Built-in support for Right-to-Left languages.

## Documentation

- **[Installation](docs/INSTALLATION.md)**: How to install via ZIP or Composer.
- **[Usage Guide](docs/USAGE.md)**: Configuration, Attributes, and Patterns.
- **[Styling & Theming](docs/THEMING.md)**: CSS Variables and Customization.
- **[Developer API](docs/API.md)**: Context, State, and Interactivity API integration.
- **[Contributing](docs/CONTRIBUTING.md)**: Guidelines for contributing to the project.
- **[Command Reference](DEVELOPMENT.md)**: Build commands and tools.

## Requirements

| Requirement | Minimum      | Recommended |
| ----------- | ------------ | ----------- |
| WordPress   | 6.6+         | 7.2+        |
| PHP         | 8.2+         | 8.2+        |
| Gutenberg   | Not required | —           |

> **Note:** This plugin works with WordPress core—no Gutenberg plugin required.

## Browser Support

rtCarousel supports all modern browsers:

| Browser | Minimum Version |
| ------- | --------------- |
| Chrome  | 105+            |
| Firefox | 121+            |
| Safari  | 16.4+           |
| Edge    | 105+            |

> **Note:** Internet Explorer is not supported. The plugin requires ES2020+ features (optional chaining, nullish coalescing), CSS custom properties, and modern CSS selectors (`:has()`, `:dir()`).

## Block Structure

The plugin provides a suite of blocks that work together:

1.  **Carousel (Parent)**: The main wrapper and controller.
2.  **Carousel Viewport**: The visible area that handles scrolling.
3.  **Carousel Slide**: A wrapper for individual slides.
4.  **Carousel Controls**: Previous/Next buttons.
5.  **Carousel Dots**: Pagination indicators.
6.  **Carousel Progress**: Progress bar for the carousel.
7.  **Carousel Counter**: Current slide counter for the carousel.
8.  **Tab List**: Tab navigation for a carousel in tabs mode.

## FAQ

### Does it work with Full Site Editing (FSE)?

Yes! rtCarousel is fully compatible with Full Site Editing. You can use the carousel block in templates, template parts, and anywhere blocks are supported.

### Can I nest other blocks inside slides?

Absolutely. Each slide is a container that accepts any WordPress block—images, paragraphs, groups, columns, and even other third-party blocks.

### How do I add content to an empty Carousel Viewport?

Use **Add Slide** for static/manual slides, **Add Query Loop** for dynamic post slides, or **Add Terms Query** for dynamic taxonomy term slides.

### Does it support the Query Loop and Terms Query blocks?

Yes. Add a Query Loop or Terms Query block inside the Carousel Viewport, and each post or term becomes a slide automatically. You can also start from the bundled Query Loop Carousel or Terms Query Carousel patterns.

Do not place Query Loop or Terms Query inside a Carousel Slide block. Their generated posts or terms are used as the carousel slides automatically; Carousel Slide is intended for static or manually created slide content.

### Is it accessible?

Yes. The carousel follows W3C accessibility guidelines with proper ARIA roles, labels, and full keyboard navigation support. It also respects the reduced-motion setting: slides, dots and the progress bar change without animation, and Autoplay / Auto Scroll do not start.

### Can I have multiple carousels on the same page?

Yes. Each carousel instance maintains its own independent state.

### What data is removed on uninstall?

On uninstall, rtCarousel removes its cached pattern transient (`rt_carousel_patterns_cache`). It does not remove your posts or block content.

## Changelog

See [CHANGELOG.md](CHANGELOG.md) for full release history.

## Live Demo

[**🚀 Try the Interactive Demo in WordPress Playground**](https://playground.wordpress.net/?blueprint-url=https://raw.githubusercontent.com/rtCamp/rt-carousel/main/blueprint.json)

## Feature Request

Have a feature request? [Open an issue](https://github.com/rtCamp/rt-carousel/issues) on GitHub.

## Contributors

- [rtCamp](https://github.com/rtCamp)
- [Danish Shakeel](https://github.com/danish17)
- [Masud Rana](https://github.com/theMasudRana)
- [Gagan Deep Singh](https://github.com/gagan0123)
- [Utsav Patel](https://github.com/up1512001)
- [Sagar Tamang](https://github.com/mi5t4n)
- [Aviral Mittal](https://github.com/aviral-mittal)
- [Vishal Kotak](https://github.com/vishal4669)
- [Raj Patel](https://github.com/imrraaj)
- [Aishwarrya Pande](https://github.com/AishwarryaPande)


## License
GPL-2.0-or-later
