<?php
/**
 * Child module / module item (module which appears inside parent module) with FULL builder support
 * This module appears on Visual Builder and requires react component to be provided
 * Due to full builder support, all advanced options (except button options) are added by default
 *
 * @since 1.0.0
 */
class IGC_MapBox_Item extends ET_Builder_Module {
	public $slug                     = 'igc_mapbox_item';
	public $type                     = 'child';
	// Module item's attribute that will be used for module item label on modal
	public $child_title_var          = 'Markers';
	// Full Visual Builder support
	public $vb_support = 'on';


	function init() {
		// Module name
		$this->name = esc_html__( 'Marker', 'igc_mapbox_divi' );

		// Default label for module item. Basically if $this->child_title_var and $this->child_title_fallback_var
		// attributes are empty, this default text will be used instead as item label
		$this->advanced_setting_title_text = esc_html__( 'Marker', 'et_builder' );

		// Module item's modal title
		$this->settings_text = esc_html__( 'Marker', 'et_builder' );

		// Toggle settings
		$this->settings_modal_toggles  = array(
			'general'  => array(
				'toggles' => array(
					'main_content' => esc_html__( 'Marker Settings', 'igc_mapbox_divi' ),
          'title' => 'Marker Settings',
				),
			),
		);

    // Hide advanced options
    $this->custom_css_tab  = false;
    $this->advanced_fields = false;
	}

	function get_fields() {
		return array(
      'latitude' => array(
        'label'             => esc_html__( 'Latitude', 'igc_mapbox_divi' ),
        'type'              => 'text',
        'number_validation' => true,
        'value_type'        => 'float',
        'value_min'         => -90,
				'value_max'         => 90,
        'default_on_front'  => '0',
				'hover'             => 'tabs',
        'option_category'   => 'basic_option',
        'toggle_slug'       => 'main_content',
      ),
      'longitude' => array(
        'label'             => esc_html__( 'Longitude', 'igc_mapbox_divi' ),
        'type'              => 'text',
        'number_validation' => true,
        'value_type'        => 'float',
        'value_min'         => -180,
				'value_max'         => 180,
        'default_on_front'  => '0',
				'hover'             => 'tabs',
        'option_category'   => 'basic_option',
        'toggle_slug'       => 'main_content',
      ),
      'markercolor'    => array(
        'label'        => esc_html__( 'Marker Color', 'igc_mapbox_divi' ),
        'type'         => 'color-alpha',
        'custom_color' => true,
        'default'      => '#FF0000',
        'option_category'   => 'basic_option',
        'toggle_slug'  => 'main_content',
      ),
      'description'         => array(
        'label'             => esc_html__( 'Marker Information', 'igc_mapbox_divi' ),
        'type'              => 'tiny_mce',
        'option_category'   => 'basic_option',
        'toggle_slug'       => 'main_content',
        'description'       => esc_html__( 'Content entered here will appear when you click on the marker.', 'igc_mapbox_divi' ),
      ),
		);
	}

  public function get_child_json_data() {
    $latitude = $this->props['latitude'];
    $longitude = $this->props['longitude'];
    $markercolor = $this->props['markercolor'];
    $description = $this->props['description'];

    $json_data = array(
        'latitude' => $latitude,
        'longitude' => $longitude,
        'markercolor' => $markercolor,
        'description' => $description,
    );

    return wp_json_encode($json_data);
  }

	/**
	 * Render module output
	 *
	 * @since 1.0.0
	 *
	 * @param array  $attrs       List of unprocessed attributes
	 * @param string $content     Content being processed
	 * @param string $render_slug Slug of module that is used for rendering output
	 *
	 * @return string module's rendered output
	 */
	function render( $attrs, $content = null, $render_slug ) {
    // $parent_module = self::get_parent_modules('page')['igc_mapbox']; //slug of parent module
    // $token = $parent_module->shortcode_atts['mapbox_api_key'];
    $longitude = $this->props['longitude'];
    $latitude = $this->props['latitude'];
    $markercolor = $this->props['markercolor'];
    $description = html_entity_decode(esc_js(stripslashes_deep($this->props['description'])));

    $output = sprintf(
			'<div class="igc_marker" data-lat="%1$s" data-lng="%2$s" data-color="%3$s" data-desc="%4$s">
			</div>',
			esc_attr( et_()->to_css_decimal( $latitude ) ),
			esc_attr( et_()->to_css_decimal( $longitude ) ),
      esc_attr( $markercolor ),
      esc_attr( $description )
		);

		return $output;
	}
}

new IGC_MapBox_Item;