<?php
/**
 * Plugin Name:       PixelOtter – Media Folders
 * Description:       Media library manager with folders. Stable URLs, big libraries, its own interface.
 * Version:           0.31.1
 * Requires at least: 6.5
 * Requires PHP:      7.4
 * Author:            UNIFYPIXELS
 * License:           GPL v2 or later
 * License URI:       https://www.gnu.org/licenses/gpl-2.0.html
 * Text Domain:       pixelotter
 * Domain Path:       /languages
 *
 * @package PixelOtter
 */

defined( 'ABSPATH' ) || exit;

// The free and the Pro edition use the same code names, so only one of them can run. If a copy is already loaded, this one stays out of the way and says why.
if ( defined( 'PIXELOTTER_VERSION' ) ) {
	add_action(
		'admin_notices',
		static function () {
			if ( current_user_can( 'activate_plugins' ) ) {
				echo '<div class="notice notice-warning"><p>' . esc_html__( 'Another copy of PixelOtter is already active, so this one did not load. Deactivate one of the two.', 'pixelotter' ) . '</p></div>';
			}
		}
	);
	return;
}

define( 'PIXELOTTER_VERSION', '0.31.1' );
define( 'PIXELOTTER_FILE', __FILE__ );
define( 'PIXELOTTER_DIR', plugin_dir_path( __FILE__ ) );
define( 'PIXELOTTER_URL', plugin_dir_url( __FILE__ ) );
// Edition of this build: 'pro' when the Pro folder is present, 'free' when it is not (the free edition does not ship it).
define( 'PIXELOTTER_EDITION', file_exists( PIXELOTTER_DIR . 'includes/pro/loader.php' ) ? 'pro' : 'free' );

require_once PIXELOTTER_DIR . 'includes/class-pixelotter-taxonomy.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-folders.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-i18n.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-sizes.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-duplicates.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-filenames.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-thumbnails.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-rest.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-alt.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-organize.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-lifecycle.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-settings.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-modal.php';
require_once PIXELOTTER_DIR . 'includes/class-pixelotter-admin.php';

Pixelotter_I18n::init();
Pixelotter_Taxonomy::init();
Pixelotter_Sizes::init();
Pixelotter_Duplicates::init();
Pixelotter_Filenames::init();
Pixelotter_Thumbnails::init();
Pixelotter_REST::init();
Pixelotter_Alt::init();
Pixelotter_Organize::init();
Pixelotter_Settings::init();
Pixelotter_Lifecycle::init();
Pixelotter_Modal::init();
if ( 'pro' === PIXELOTTER_EDITION ) {
	require_once PIXELOTTER_DIR . 'includes/pro/loader.php';
}
if ( is_admin() ) {
	Pixelotter_Admin::init();
}
