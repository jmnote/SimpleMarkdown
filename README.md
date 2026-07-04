# SimpleMarkdown

MediaWiki extension for rendering Markdown from CDN-hosted `marked` and `DOMPurify` bundles.

## Installation

`LocalSettings.php`

```php
wfLoadExtension( 'SimpleMarkdown' );
```

Optional CDN package versions:

```php
$wgSmCdnMarkedVersion = '18.0.5';
$wgSmCdnDOMPurifyVersion = '3.4.11';
```

## Usage

```wiki
<markdown>
# Heading

- First item
- Second item

**Bold** and [a link](https://example.org).
</markdown>
```

Optional alignment:

```wiki
<markdown align="center">
## Centered block

This Markdown block is centered as a container.
</markdown>
```

## Notes

- Markdown is rendered in the browser with `marked`.
- Rendered HTML is sanitized with `DOMPurify` before insertion.
- DOMPurify is configured for HTML output and forbids `style` tags/attributes.
- The extension module loads only on pages that use the `<markdown>` tag.

## UI Controls

- Copy button: copies the original Markdown source and shows `Copied` feedback.
