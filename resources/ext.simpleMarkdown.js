	( function () {
		const config = require( './config.json' );
		const icons = require( './icons.json' );
		const cdnHost = config.cdnHost === 'unpkg' ? 'unpkg' : 'jsdelivr';
		function buildCdnUrl( host, packageName, version ) {
			switch ( host ) {
				case 'unpkg':
					if ( packageName === 'marked' ) {
						return 'https://unpkg.com/marked@' + version + '/lib/marked.esm.js';
					}

					return 'https://unpkg.com/dompurify@' + version + '/dist/purify.es.mjs';
				case 'jsdelivr':
				default:
					return 'https://cdn.jsdelivr.net/npm/' + packageName + '@' + version + '/+esm';
			}
		}
		const markedUrl = buildCdnUrl( cdnHost, 'marked', config.markedVersion );
		const domPurifyUrl = buildCdnUrl( cdnHost, 'dompurify', config.domPurifyVersion );
		const copyStates = {
			idle: { title: 'Copy', icon: icons.cdxIconCopy },
			done: { title: 'Copied', icon: icons.cdxIconCheck }
		};
		let loadP;

	function load() {
		if ( !loadP ) {
			loadP = Promise.all( [
				import( markedUrl ),
				import( domPurifyUrl )
			] ).then( function ( mods ) {
				const marked = mods[ 0 ] && ( mods[ 0 ].marked || mods[ 0 ].parse || mods[ 0 ].default );
				const DOMPurify = mods[ 1 ] && mods[ 1 ].default;

				if ( !marked || typeof marked.parse !== 'function' ) {
					throw new Error( 'marked loaded, but the module API is unavailable.' );
				}

				if ( !DOMPurify || typeof DOMPurify.sanitize !== 'function' ) {
					throw new Error( 'DOMPurify loaded, but the module API is unavailable.' );
				}

				return {
					marked: marked,
					DOMPurify: DOMPurify
				};
			} ).catch( function ( err ) {
				loadP = null;
				throw err;
			} );
		}

		return loadP;
	}

	function list( $content ) {
		const root = $content && $content[ 0 ] ? $content[ 0 ] : document;

		return Array.prototype.slice.call(
			root.querySelectorAll( '.simple-markdown[data-simple-markdown="1"]' )
		).filter( function ( node ) {
			return !node.__simpleMarkdownMounted;
		} );
	}

	function norm( src ) {
		return src.replace( /^(?:\r?\n)+/, '' ).replace( /(?:\r?\n)+$/, '' );
	}

	function el( tag, cls, text ) {
		const node = document.createElement( tag );

		if ( cls ) {
			node.className = cls;
		}

		if ( typeof text === 'string' ) {
			node.textContent = text;
		}

		return node;
	}

	function dir() {
		const value = document.documentElement && document.documentElement.dir;
		return value === 'rtl' || value === 'ltr' ? value : 'ltr';
	}

	function iconData( icon ) {
		const d = dir();
		let markup;
		let flip = false;

		if ( typeof icon === 'string' ) {
			return { markup: icon, flip: false };
		}

		if ( icon && typeof icon === 'object' ) {
			if ( icon.rtl && d === 'rtl' ) {
				markup = icon.rtl;
			} else if ( icon.ltr ) {
				markup = icon.ltr;
				flip = !!icon.shouldFlip && d === 'rtl';
			} else if ( typeof icon.default === 'string' ) {
				markup = icon.default;
			}
		}

		return { markup: markup || '', flip: flip };
	}

	function iconEl( icon ) {
		const data = iconData( icon );
		const svg = document.createElementNS( 'http://www.w3.org/2000/svg', 'svg' );

		svg.setAttribute( 'viewBox', '0 0 20 20' );
		svg.setAttribute( 'aria-hidden', 'true' );
		svg.setAttribute( 'focusable', 'false' );
		svg.setAttribute( 'xmlns:xlink', 'http://www.w3.org/1999/xlink' );
		svg.classList.add( 'simple-markdown-btn__svg' );
		svg.innerHTML = data.markup;

		if ( data.flip ) {
			svg.classList.add( 'simple-markdown-btn__svg--flip' );
		}

		return svg;
	}

	function setBtn( btn, cfg ) {
		const wrap = el( 'span', 'simple-markdown-btn__icon' );

		btn.title = cfg.title;
		btn.setAttribute( 'aria-label', cfg.title );
		btn.textContent = '';
		wrap.appendChild( iconEl( cfg.icon ) );
		btn.appendChild( wrap );
	}

	function copyText( text ) {
		if ( navigator.clipboard && window.isSecureContext !== false ) {
			return navigator.clipboard.writeText( text );
		}

		return new Promise( function ( resolve, reject ) {
			const area = document.createElement( 'textarea' );

			area.value = text;
			area.setAttribute( 'readonly', '' );
			area.style.position = 'fixed';
			area.style.top = '-9999px';
			document.body.appendChild( area );
			area.select();

			try {
				if ( document.execCommand( 'copy' ) ) {
					resolve();
				} else {
					reject( new Error( 'Copy command failed.' ) );
				}
			} catch ( err ) {
				reject( err );
			} finally {
				document.body.removeChild( area );
			}
		} );
	}

	function pulseCopy( state ) {
		clearTimeout( state.copyTimer );
		state.copyBtn.classList.add( 'is-copied' );
		setBtn( state.copyBtn, copyStates.done );
		state.copyTimer = setTimeout( function () {
			state.copyBtn.classList.remove( 'is-copied' );
			setBtn( state.copyBtn, copyStates.idle );
		}, 1200 );
	}

	function copy( state ) {
		copyText( state.source )
			.then( function () {
				pulseCopy( state );
			} )
			.catch( function ( err ) {
				console.error( 'SimpleMarkdown:', err );
			} );
	}

	function showErr( node, err ) {
		node.setAttribute( 'data-markdown-state', 'error' );
		node.textContent = err && err.message ? err.message : 'Failed to render Markdown.';
		console.error( 'SimpleMarkdown:', err );
	}

	function renderNode( libs, node ) {
		const source = norm( node.textContent || '' );
		const rawHtml = libs.marked.parse( source, {
			async: false,
			breaks: false,
			gfm: true,
			silent: false
		} );
		const cleanHtml = libs.DOMPurify.sanitize( rawHtml, {
			FORBID_ATTR: [ 'style' ],
			FORBID_TAGS: [ 'style' ],
			USE_PROFILES: {
				html: true
			}
		} );
		const actions = el( 'div', 'simple-markdown-actions' );
		const copyBtn = el( 'button', 'simple-markdown-btn simple-markdown-btn--icon simple-markdown-copy' );
		const content = el( 'div', 'simple-markdown-content' );
		const state = {
			copyBtn: copyBtn,
			source: source
		};

		copyBtn.type = 'button';
		setBtn( copyBtn, copyStates.idle );
		copyBtn.addEventListener( 'click', function () {
			copy( state );
		} );
		actions.appendChild( copyBtn );
		content.innerHTML = cleanHtml;

		node.textContent = '';
		node.__simpleMarkdownMounted = true;
		node.__simpleMarkdownSource = source;
		node.__simpleMarkdownState = state;
		node.setAttribute( 'data-markdown-state', 'rendered' );
		node.appendChild( actions );
		node.appendChild( content );
	}

	function init( $content ) {
		const nodes = list( $content );

		if ( !nodes.length ) {
			return;
		}

		nodes.forEach( function ( node ) {
			node.setAttribute( 'data-markdown-state', 'loading' );
		} );

		load().then( function ( libs ) {
			nodes.forEach( function ( node ) {
				renderNode( libs, node );
			} );
		} ).catch( function ( err ) {
			nodes.forEach( function ( node ) {
				showErr( node, err );
			} );
		} );
	}

	mw.hook( 'wikipage.content' ).add( init );
}() );
