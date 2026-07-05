# SimpleMarkdown

MediaWiki extension for rendering Markdown from CDN-hosted `marked` and `DOMPurify` bundles.

## Installation

`LocalSettings.php`

```php
wfLoadExtension( 'SimpleMarkdown' );
```

Optional CDN host and package versions:

```php
$wgSmCdnHost = 'jsdelivr'; // or 'unpkg'
$wgSmCdnMarkedVersion = '18.0.5'; // or 'latest'
$wgSmCdnDOMPurifyVersion = '3.4.11'; // or 'latest'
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

## Notes

- Markdown is rendered in the browser with `marked`.
- Rendered HTML is sanitized with `DOMPurify` before insertion.
- `jsdelivr` is the default CDN host, but `unpkg` is supported too.
- DOMPurify is configured for HTML output and forbids `style` tags/attributes.
- The extension module loads only on pages that use the `<markdown>` tag.
- Copy button: copies the original Markdown source and shows `Copied` feedback.
