<?php

class IGC_MapBox extends ET_Builder_Module {
// Module item's slug
	protected $module_credits = array(
		'module_uri' => 'https://miros-app/mapbox-for-divi/',
		'author'     => 'Ivan Garcia Cordero',
		'author_uri' => 'https://www.linkedin.com/in/ivangc/',
	);

	public function init() {
    // $this->fullwidth  = true;
    $this->slug            = 'igc_mapbox';
		$this->vb_support      = 'on';
		$this->name            = esc_html__( 'MapBox', 'igc_mapbox_divi' );
    $this->icon_path       = plugin_dir_path( __FILE__ ) . 'icon.svg'; //139 x 16px
    $this->child_slug      = 'igc_mapbox_item';
		$this->child_item_text = esc_html__( 'Marker', 'igc_mapbox_divi' );
	}

  public function get_advanced_fields_config() {
		return array(
			'fonts'      => false,
			'button'     => false,
			'text'       => false,
			'background' => false,
      'height'     => array(
				'css' => array(
					'main' => '%%order_class%% > .igc_mapbox',
				),
				'options'  => array(
					'height'  => array(
						'default'        => '400px',
						'default_tablet' => '300px',
						'default_phone'  => '200px',
					),
				),
			),
		);
	}

  public function get_settings_modal_toggles() {
    return array(
      'advanced' => array(
        'toggles' => array(
          'mapbox' => array(
            'priority' => 24,
            'title' => 'MapBox Settings',
          ),
          'marker' => array(
            'priority' => 25,
            'title' => 'MapBox Marker',
          )
        )
      )
    );
  }
	public function get_fields() {
    return array(
      'maps_script_notice' => array(
				'type'           => 'warning',
				'value'          => true,
				'display_if'  => true,
        // 'show_if'     => array(
        //   'mapbox_api_key' => "",
        // ),
				'message'         => esc_html__( 'The MapBox API is required!<br>You must <a target="_blank" href="https://account.mapbox.com/"> create a token</a>.', 'igc_mapbox_divi' ),
        'option_category' => 'basic_option',
        'toggle_slug'     => 'mapbox',
			),
      'mapbox_api_key' => array(
        'label'           => esc_html__( 'MapBox Token', 'igc_mapbox_divi' ),
        'type'            => 'text',
        'option_category' => 'basic_option',
        'toggle_slug'     => 'mapbox',
        'description'     => esc_html__( 'Enter your <a target="_blank" href="https://account.mapbox.com/">created token</a>.', "igc_mapbox_divi" ),
      ),
      'mapbox_style' => array(
        'label'           => esc_html__( 'Map Style', 'igc_mapbox_divi' ),
        'type'            => 'text',
        'default'         => 'mapbox://styles/mapbox/streets-v9',
        'option_category' => 'basic_option',
        'toggle_slug'     => 'mapbox',
        'description'     => esc_html__( 'Enter your <a target="_blank" href="https://studio.mapbox.com/">custom style</a>.', "igc_mapbox_divi" ),
      ),
      'zoom'                      => array(
				'label'           => esc_html__( 'Zoom', 'igc_mapbox_divi' ),
				'type'            => 'range',
				'option_category' => 'basic_option',
        'toggle_slug'     => 'mapbox',
				'default_unit'    => '',
				'default'         => '15',
				'unitless'        => true,
				'allow_empty'     => false,
				'range_settings'  => array(
					'min'  => '1',
					'max'  => '22',
					'step' => '1',
				),
			),
      'navigation'        => array(
        'label'           => esc_html__( 'Add Navigation', 'igc_mapbox_divi' ),
        'description'     => esc_html__( "Insert map navigation control.", 'igc_mapbox_divi' ),
        'type'            => 'yes_no_button',
        'option_category' => 'basic_option',
        'toggle_slug' => 'mapbox',
        'options'         => array(
					'off' => et_builder_i18n( 'No' ),
					'on'  => et_builder_i18n( 'Yes' ),
				),
        'default'         => 'on',
      ),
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
        'toggle_slug'       => 'marker',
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
        'toggle_slug'       => 'marker',
      ),
      'markercolor'    => array(
        'label'        => esc_html__( 'Marker Color', 'igc_mapbox_divi' ),
        'type'         => 'color-alpha',
        'custom_color' => true,
        'default'      => '#FF0000',
        'option_category'   => 'basic_option',
        'toggle_slug'  => 'marker',
      ),
      'description'         => array(
        'label'             => esc_html__( 'Marker Information', 'igc_mapbox_divi' ),
        'type'              => 'tiny_mce',
        'option_category'   => 'basic_option',
        'toggle_slug'       => 'marker',
        'description'       => esc_html__( 'Content entered here will appear when you click on the marker.', 'igc_mapbox_divi' ),
      ),
    );
  }


	public function render( $attrs, $content = null, $render_slug ) {

    $mapbox_api_key = $this->props['mapbox_api_key'];//get_option( 'mapbox_api_key' ); // Obtener la clave de API almacenada en las opciones
    if ( ! empty( $mapbox_api_key ) ) {
      $zoom = $this->props['zoom'];
      $navigation = $this->props['navigation'];
      $map_style = $this->props['mapbox_style'];
      echo $this->content;
      ob_start(); // Start output buffering
        ?>
        <div id="igc-mapbox-container">
          <script src='https://api.mapbox.com/mapbox-gl-js/v2.9.1/mapbox-gl.js'></script>
          <link href='https://api.mapbox.com/mapbox-gl-js/v2.9.1/mapbox-gl.css' rel='stylesheet' />
          <div id='igc-mapbox' style='width: 100%; height: 450px;'></div>
          <script>
            // recoger los atributos de los marcadores
            var marker_data = [];
            document.querySelectorAll('.igc_marker').forEach( elem => {
              // console.log(elem.getAttribute('data-lat'));
              marker_data.push({
                'latitude' : parseFloat(elem.getAttribute('data-lat')),
                'longitude' : parseFloat(elem.getAttribute('data-lng')),
                'markercolor' : elem.getAttribute('data-color'),
              });
            });

            var totalLatitudes = 0;
            var totalLongitudes = 0;

            marker_data.forEach(marker => {
              totalLatitudes += marker.latitude;
              totalLongitudes += marker.longitude;
            });

            var averageLatitude = totalLatitudes / marker_data.length;
            var averageLongitude = totalLongitudes / marker_data.length;

            var mapCenter = [averageLongitude, averageLatitude];

            mapboxgl.accessToken = '<?php echo esc_js( stripslashes_deep($mapbox_api_key) ); ?>';

            var mapOptions ={
                container: 'igc-mapbox',
                style: '<?php echo esc_js($map_style); ?>',
                center: mapCenter,
                zoom: <?php echo esc_js($zoom); ?>,
                scrollZoom: false,
            };

            var map = new mapboxgl.Map(mapOptions);

            // Add zoom and rotation controls to the map.
            if ('<?php echo $navigation ?>' === 'on') map.addControl(new mapboxgl.NavigationControl());

            // Agregar el marcador
            marker_data.forEach(marker => {
              new mapboxgl.Marker({
                color: marker.markercolor,
                draggable:false,
              }).setLngLat([marker.longitude, marker.latitude]).addTo(map);
              new mapboxgl.Popup({ closeOnClick: false })
                .setLngLat([marker.longitude + 5, marker.latitude])
                .setHTML('<h1>Hello World!</h1>')
                .addTo(map);
            });

          </script>
        </div>
        <?php
        return ob_get_clean(); // Return the content and clear the buffer
    } else {
        return esc_html__( 'Please configure a Mapbox API key.', 'igc_mapbox_divi' );
    }
  }

}

new IGC_MapBox;
