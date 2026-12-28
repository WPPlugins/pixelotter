/**
 * PixelOtter: folder tree in the WordPress media window.
 * Plain JavaScript on purpose (no build step): it only extends wp.media.
 */
( function ( wp ) {
	'use strict';

	if ( ! wp || ! wp.media || ! wp.media.view || ! wp.media.view.AttachmentsBrowser ) {
		return;
	}
	var __ = wp.i18n.__;
	var _n = wp.i18n._n;
	var sprintf = wp.i18n.sprintf;
	var NUMBER = new Intl.NumberFormat( document.documentElement.lang || undefined );

	// Folder that is open: used to file what the person uploads from the window.
	var current = '';

	function load() {
		return wp.apiFetch( { path: '/pixelotter/v1/folders' } );
	}

	function el( tag, cls, text ) {
		var node = document.createElement( tag );
		if ( cls ) { node.className = cls; }
		if ( text !== undefined ) { node.textContent = text; }
		return node;
	}

	/** One row of the tree. */
	function row( label, count, value, depth, opts ) {
		var li = el( 'li', 'pp-m-item' );
		var line = el( 'div', 'pp-m-line' );
		line.style.paddingInlineStart = ( 8 + depth * 14 ) + 'px';
		if ( opts.toggle ) {
			var t = el( 'button', 'pp-m-toggle', opts.open ? '▾' : '▸' );
			t.type = 'button';
			t.setAttribute( 'aria-label', opts.open ? __( 'Collapse', 'pixelotter' ) : __( 'Expand', 'pixelotter' ) );
			t.addEventListener( 'click', function ( e ) { e.stopPropagation(); opts.toggle(); } );
			line.appendChild( t );
		} else {
			line.appendChild( el( 'span', 'pp-m-toggle pp-m-blank' ) );
		}
		var b = el( 'button', 'pp-m-name' + ( current === value ? ' is-current' : '' ) );
		b.type = 'button';
		b.title = label;
		if ( opts.color ) {
			var dot = el( 'span', 'pp-m-dot' );
			dot.style.background = opts.color;
			b.appendChild( dot );
		}
		b.appendChild( el( 'span', 'pp-m-label', label ) );
		b.appendChild( el( 'span', 'pp-m-count', NUMBER.format( count ) ) );
		b.addEventListener( 'click', function () { opts.select( value ); } );
		line.appendChild( b );
		li.appendChild( line );
		return li;
	}

	/** Header strip of the tree: logo, name and edition. Only ours, so nothing in WordPress can break it. */
	function head() {
		var edition = ( window.pixelotterModal && window.pixelotterModal.edition ) || 'pro';
		var box = el( 'div', 'pp-m-head' );
		box.innerHTML = '<svg width="20" height="20" viewBox="0 0 32 32" aria-hidden="true"><defs><clipPath id="po-modal"><rect x="4" y="8" width="24" height="20.5" rx="6.5"/></clipPath></defs><rect x="6" y="5.4" width="4.2" height="4.4" rx="1.6" fill="#7A4D22"/><rect x="21.8" y="5.4" width="4.2" height="4.4" rx="1.6" fill="#7A4D22"/><rect x="4" y="8" width="24" height="20.5" rx="6.5" fill="#8A5A2B"/><g clip-path="url(#po-modal)"><rect x="6.6" y="15.6" width="18.8" height="11" rx="5.5" fill="#F3DFC1"/><rect x="4" y="25.6" width="24" height="3" fill="#4FA3D9"/></g><rect x="8.8" y="11.4" width="3.6" height="3.6" fill="#161829"/><rect x="19.6" y="11.4" width="3.6" height="3.6" fill="#161829"/><rect x="13.2" y="16.2" width="5.6" height="3.4" rx="1.4" fill="#161829"/><rect x="9.6" y="20.6" width="2.2" height="1.5" fill="#161829"/><rect x="20.2" y="20.6" width="2.2" height="1.5" fill="#161829"/><rect x="0.6" y="17.6" width="6.4" height="1.2" rx=".6" fill="#F3DFC1"/><rect x="0.6" y="20.4" width="6.4" height="1.2" rx=".6" fill="#F3DFC1"/><rect x="25" y="17.6" width="6.4" height="1.2" rx=".6" fill="#F3DFC1"/><rect x="25" y="20.4" width="6.4" height="1.2" rx=".6" fill="#F3DFC1"/></svg>';
		box.appendChild( el( 'strong', 'pp-m-brand', 'PixelOtter' ) );
		box.appendChild( el( 'span', 'pp-m-edition' + ( 'free' === edition ? ' is-free' : '' ), 'free' === edition ? __( 'Free', 'pixelotter' ) : __( 'Pro', 'pixelotter' ) ) );
		return box;
	}

	var Parent = wp.media.view.AttachmentsBrowser;

	wp.media.view.AttachmentsBrowser = Parent.extend( {
		initialize: function () {
			Parent.prototype.initialize.apply( this, arguments );
			this.pixelotterOpen = {};
			this.pixelotterData = null;
			this.on( 'ready', this.pixelotterMount, this );
			var self = this;
			setTimeout( function () { self.pixelotterMount(); }, 0 ); // For versions that do not fire "ready" here.
		},

		pixelotterMount: function () {
			// Only inside the media window (frames with a modal). The native Media Library page has its own layout.
			if ( this.pixelotterTree || ! this.$el || ! this.controller || ! this.controller.modal ) { return; }
			var self = this;
			this.pixelotterTree = el( 'nav', 'pp-m-tree' );
			this.pixelotterTree.setAttribute( 'aria-label', __( 'Folders', 'pixelotter' ) );
			this.$el.addClass( 'pp-m-has-tree' ).prepend( this.pixelotterTree );
			// One accent colour for the window (see modal.css): only windows that show our tree.
			var modalEl = this.$el.closest( '.media-modal' );
			if ( modalEl.length ) { modalEl.addClass( 'pp-themed' ); }
			this.pixelotterTree.appendChild( el( 'p', 'pp-m-note', __( 'Loading…', 'pixelotter' ) ) );
			load().then( function ( data ) {
				self.pixelotterData = data;
				self.pixelotterDraw();
			} ).catch( function () {
				self.pixelotterTree.innerHTML = '';
				self.pixelotterTree.appendChild( el( 'p', 'pp-m-note', __( 'Could not load the folders.', 'pixelotter' ) ) );
			} );
		},

		pixelotterSelect: function ( value ) {
			current = value;
			var lib = this.collection;
			if ( lib && lib.props ) {
				lib.props.set( { pixelotter_folder: value } );
			}
			this.pixelotterDraw();
		},

		pixelotterDraw: function () {
			var self = this;
			var d = this.pixelotterData;
			if ( ! d || ! this.pixelotterTree ) { return; }
			this.pixelotterTree.innerHTML = '';
			this.pixelotterTree.appendChild( head() );
			var ul = el( 'ul', 'pp-m-list' );
			var select = function ( v ) { self.pixelotterSelect( v ); };
			ul.appendChild( row( __( 'All media', 'pixelotter' ), d.all, '', 0, { select: select } ) );
			ul.appendChild( row( __( 'Unfiled', 'pixelotter' ), d.unfiled, 'none', 0, { select: select } ) );
			var walk = function ( parent, depth ) {
				d.folders.filter( function ( f ) { return f.parent === parent; } ).forEach( function ( f ) {
					var kids = d.folders.some( function ( k ) { return k.parent === f.id; } );
					var open = self.pixelotterOpen[ f.id ] === undefined ? depth < 1 : self.pixelotterOpen[ f.id ];
					ul.appendChild( row( f.name, f.total, String( f.id ), depth, {
						select: select,
						color: f.color,
						open: open,
						toggle: kids ? function () { self.pixelotterOpen[ f.id ] = ! open; self.pixelotterDraw(); } : null
					} ) );
					if ( kids && open ) { walk( f.id, depth + 1 ); }
				} );
			};
			walk( 0, 0 );
			this.pixelotterTree.appendChild( ul );
			var hit = d.folders.filter( function ( f ) { return String( f.id ) === current; } )[ 0 ];
			this.pixelotterTree.appendChild( el( 'p', 'pp-m-hint', hit
				? sprintf( /* translators: %s: folder name */ __( 'Files you drop in this window go into “%s”.', 'pixelotter' ), hit.name )
				: __( 'Files you drop in this window stay unfiled. Open a folder first to file them there.', 'pixelotter' ) ) );
		}
	} );

	// Uploads made from the window go to the folder that is open.
	if ( wp.Uploader && wp.Uploader.prototype ) {
		var init = wp.Uploader.prototype.init;
		wp.Uploader.prototype.init = function () {
			if ( init ) { init.apply( this, arguments ); }
			if ( this.uploader && this.uploader.bind ) {
				this.uploader.bind( 'BeforeUpload', function ( up ) {
					up.settings.multipart_params = up.settings.multipart_params || {};
					if ( current && current !== 'none' ) {
						up.settings.multipart_params.pixelotter_folder = current;
					} else {
						delete up.settings.multipart_params.pixelotter_folder;
					}
				} );
			}
		};
	}
}( window.wp ) );
