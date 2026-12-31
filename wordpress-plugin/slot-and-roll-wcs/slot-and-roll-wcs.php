<?php
/**
 * Plugin Name: Fleur de Dance — Slot & Roll (WCS Dice Game)
 * Description: Interactive West Coast Swing modular dice game (Simple View + Studio View, Foundations 1-Die & Social Floor 2-Dice modes, Three Triple Families, 24 Twist Cards, 24/32 Phrase Lock & Extension Tips, Dark Mode, Studio Projector Mode, and embedded FDD 92 BPM YouTube Mix). Use shortcode [slot_and_roll] on any page or post.
 * Version: 1.1.3
 * Author: Fleur de Dance
 * License: GPL-2.0-or-later
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'FDD_SLOT_ROLL_VERSION', '1.1.3' );

/**
 * Render the [slot_and_roll] shortcode.
 *
 * Optional attributes:
 *   [slot_and_roll]                    — Auto-resizing full-width embed (recommended)
 *   [slot_and_roll min_height="820"]   — Custom minimum height in pixels
 *   [slot_and_roll radius="14"]        — Corner radius in pixels (0 for edge-to-edge)
 */
function fdd_slot_and_roll_shortcode( $atts ) {
	$atts = shortcode_atts(
		array(
			'min_height' => '820',
			'radius'     => '14',
		),
		$atts,
		'slot_and_roll'
	);

	$min_height = max( 520, absint( $atts['min_height'] ) );
	$radius     = absint( $atts['radius'] );
	$app_url    = add_query_arg(
		'v',
		FDD_SLOT_ROLL_VERSION,
		plugins_url( 'assets/index.html', __FILE__ )
	);
	$uid = 'fdd-slot-roll-' . wp_rand( 1000, 9999 );

	ob_start();
	?>
	<div class="fdd-slot-roll-embed-wrap" style="width:100%;max-width:1360px;margin:0 auto;">
		<iframe
			id="<?php echo esc_attr( $uid ); ?>"
			src="<?php echo esc_url( $app_url ); ?>"
			title="Fleur de Dance — Slot &amp; Roll West Coast Swing Dice Game"
			style="width:100%;min-height:<?php echo esc_attr( $min_height ); ?>px;height:<?php echo esc_attr( $min_height ); ?>px;border:0;display:block;border-radius:<?php echo esc_attr( $radius ); ?>px;background:#F1E7D3;transition:height 0.15s ease;"
			allow="fullscreen; autoplay; encrypted-media; picture-in-picture; web-share"
			allowfullscreen
			loading="lazy">
		</iframe>
	</div>
	<script>
	(function() {
		var frame = document.getElementById(<?php echo wp_json_encode( $uid ); ?>);
		if (!frame) return;
		window.addEventListener("message", function(event) {
			if (!event.data || event.data.type !== "slotAndRollHeight") return;
			if (event.source !== frame.contentWindow) return;
			var nextH = Math.max(<?php echo (int) $min_height; ?>, Number(event.data.height) || 0);
			if (nextH > 0) {
				frame.style.height = nextH + "px";
			}
		});
	})();
	</script>
	<?php
	return ob_get_clean();
}
add_shortcode( 'slot_and_roll', 'fdd_slot_and_roll_shortcode' );

/**
 * Add a simple quick-start admin page under Settings -> Slot & Roll.
 */
function fdd_slot_and_roll_admin_menu() {
	add_options_page(
		'Slot & Roll — WCS Dice Game',
		'Slot & Roll (WCS)',
		'manage_options',
		'fdd-slot-and-roll',
		'fdd_slot_and_roll_admin_page'
	);
}
add_action( 'admin_menu', 'fdd_slot_and_roll_admin_menu' );

function fdd_slot_and_roll_admin_page() {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$direct_url = plugins_url( 'assets/index.html', __FILE__ );
	?>
	<div class="wrap">
		<h1>Fleur de Dance &mdash; Slot &amp; Roll (West Coast Swing Dice Game)</h1>
		<div class="card" style="max-width:680px;padding:18px 22px;margin-top:14px;">
			<h2 style="margin-top:0;">How to Put Slot &amp; Roll on Any Page</h2>
			<ol style="line-height:1.7;">
				<li>Open or create any WordPress page (for example, <strong>Slot &amp; Roll</strong>).</li>
				<li>Add a <strong>Shortcode</strong> block (or paste directly into Elementor / Divi / Classic Editor):</li>
			</ol>
			<p>
				<code style="font-size:15px;padding:8px 14px;display:inline-block;background:#f4ead6;border:1px solid #b08a3e;border-radius:6px;">[slot_and_roll]</code>
			</p>
			<p>Click <strong>Publish</strong> or <strong>Update</strong>! The app automatically resizes to fit the page, and your embedded <strong>FDD 92 BPM YouTube Mix</strong> plays right inside the app.</p>
			<hr />
			<p>
				<strong>Direct Full-Page Link (great for studio TVs &amp; bookmarks):</strong><br />
				<a href="<?php echo esc_url( $direct_url ); ?>" target="_blank" rel="noopener noreferrer"><?php echo esc_html( $direct_url ); ?></a>
			</p>
		</div>
	</div>
	<?php
}
