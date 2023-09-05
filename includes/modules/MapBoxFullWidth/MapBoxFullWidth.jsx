// External Dependencies
import React, { Component } from 'react';

// Internal Dependencies
import './style.css';

class MapBoxFullWidth extends Component {
  static slug = 'igc_mapbox-fullwidth';

  constructor(props) {
    super(props);
    this.state = {
      map: null, // Mapbox object
      nav: null, // Navigation control
      navigation: this.props.navigation, // Navigation control state
      mapStyle: this.props.mapbox_style || 'mapbox://styles/mapbox/streets-v11',
      sizingStyles: {
        width: props.width,
        height: props.height,
        maxWidth: props.maxWidth,
        maxHeight: props.maxHeight,
        minWidth: props.minWidth,
        minHeight: props.minHeight,
      },
      markers: [], // List of markers objects that will be rendered
    };
  }

  componentDidMount() {
    this.loadMapbox();
  }

  loadMapbox() {
    const mapboxApiToken = this.props.mapbox_api_key;
    if (mapboxApiToken) {
      const script = document.createElement('script');
      script.src = 'https://api.mapbox.com/mapbox-gl-js/v2.9.1/mapbox-gl.js';
      script.onload = () => {
        window.mapboxgl.accessToken = mapboxApiToken;
        this.initMap();
      };
      document.head.appendChild(script);
    }
  }

  initMap() {
    const { zoom } = this.props;
    const mapOptions = {
      container: 'igc-mapbox-fullwidth',
      style: this.state.mapStyle,
      zoom: zoom,
      scrollZoom: false,
    };

    const map = new window.mapboxgl.Map(mapOptions);

    // disable map rotation using right click + drag
    map.dragRotate.disable();
    // disable map rotation using touch rotation gesture
    map.touchZoomRotate.disableRotation();
    this.setState({ map });

    this.updateNavigationControl();
    this.updateMarkers();
  }

  validCoords(latitude, longitude) {
    if (!latitude || !longitude) return false;
    if (longitude >= -180 && longitude <= 180 && latitude >= -90 && latitude <= 90) {
      return true;
    }
    return false;
  }

  // updateMarkers() {
  //   const { map } = this.state;
  //   if (!map) return;

  //   this.deleteMarkers();

  //   var marker_data = [];
  //   var totalLatitudes = 0;
  //   var totalLongitudes = 0;
  //   var newMarkers = [];
  //   document.querySelectorAll('.igc_mapbox_marker').forEach( elem => {
  //     const latitude = elem.getAttribute('data-lat');
  //     const longitude = elem.getAttribute('data-lng');
  //     const isValidCoords = this.validCoords(latitude, longitude);

  //     if (!isValidCoords) return;

  //     totalLatitudes += parseFloat(latitude);
  //     totalLongitudes += parseFloat(longitude);

  //     if (!isNaN(latitude) && !isNaN(longitude) ) {
  //       marker_data.push({
  //         'id': elem.getAttribute('data-id'),
  //         'latitude' : parseFloat(latitude),
  //         'longitude' : parseFloat(longitude),
  //         'markercolor' : elem.getAttribute('data-color'),
  //         'description' : decodeURIComponent(elem.getAttribute('data-desc'))
  //       });

  //       // create marker
  //       const newMarker = new window.mapboxgl.Marker({
  //         color: elem.getAttribute('data-color'),
  //         draggable: false,
  //       })
  //         .setLngLat([longitude, latitude])
  //         .addTo(map);
  //       // set popup
  //       if (elem.getAttribute('data-desc') !== '') {
  //         newMarker.setPopup(new window.mapboxgl.Popup({ closeButton: false }).setHTML(elem.getAttribute('data-desc')));
  //       }
  //       newMarkers.push(newMarker);
  //     }
  //   });
  //   // center map on all markers
  //   var averageLatitude = totalLatitudes / marker_data.length;
  //   var averageLongitude = totalLongitudes / marker_data.length;
  //   var mapCenter = [averageLongitude, averageLatitude];
  //   map.setCenter(mapCenter);

  //   this.setState({ markers: newMarkers });
  // }

  updateMarkers() {
    const { map } = this.state;
    if (!map) return;

    this.deleteMarkers();

    var marker_data = [];
    var maxLatitude = -90; // Inicializa con el valor mínimo posible
    var minLatitude = 90; // Inicializa con el valor máximo posible
    var maxLongitude = -180; // Inicializa con el valor mínimo posible
    var minLongitude = 180; // Inicializa con el valor máximo posible
    var newMarkers = [];

    document.querySelectorAll('.igc_mapbox_marker').forEach( elem => {
      const latitude = elem.getAttribute('data-lat');
      const longitude = elem.getAttribute('data-lng');
      const isValidCoords = this.validCoords(latitude, longitude);

      if (!isValidCoords) return;

      const parsedLatitude = parseFloat(latitude);
      const parsedLongitude = parseFloat(longitude);

      if (!isNaN(parsedLatitude) && !isNaN(parsedLongitude)) {
        marker_data.push({
          'id': elem.getAttribute('data-id'),
          'latitude' : parsedLatitude,
          'longitude' : parsedLongitude,
          'markercolor' : elem.getAttribute('data-color'),
          'description' : decodeURIComponent(elem.getAttribute('data-desc'))
        });

        // Update max and min values for latitude and longitude
        maxLatitude = Math.max(maxLatitude, parsedLatitude);
        minLatitude = Math.min(minLatitude, parsedLatitude);
        maxLongitude = Math.max(maxLongitude, parsedLongitude);
        minLongitude = Math.min(minLongitude, parsedLongitude);

        // Create marker
        const newMarker = new window.mapboxgl.Marker({
          color: elem.getAttribute('data-color'),
          draggable: false,
        })
          .setLngLat([parsedLongitude, parsedLatitude])
          .addTo(map);

        // Set popup
        if (elem.getAttribute('data-desc') !== '') {
          newMarker.setPopup(new window.mapboxgl.Popup({ closeButton: false }).setHTML(elem.getAttribute('data-desc')));
        }
        newMarkers.push(newMarker);
      }
    });

    // Calculate the center based on max and min values
    const centerLatitude = (maxLatitude + minLatitude) / 2;
    const centerLongitude = (maxLongitude + minLongitude) / 2;

    const mapCenter = [centerLongitude, centerLatitude];
    map.setCenter(mapCenter);

    this.setState({ markers: newMarkers });
  }


  deleteMarkers() {
    // delete all markers
    const { markers } = this.state;
    markers.forEach(marker => marker.remove());
    this.setState({ markers: [] });
  }

  updateNavigationControl() {
    const { nav, map } = this.state;
    const { navigation } = this.props;

    if (nav == null && navigation === 'on') {
      const navi = new window.mapboxgl.NavigationControl({showCompass: false});
      map.addControl( navi );
      this.setState({ nav : navi });
    } else if (nav && navigation === 'on') {
      map.addControl( nav );
    }
    else if (nav && navigation === 'off') {
      map.removeControl( nav );
      this.setState({ nav: null });
    }
  }

  componentDidUpdate(prevProps) {
    if ( prevProps.content !== this.props.content) {
      // compare attributes reg.props.content[idx].props attrs
      for (const indice in this.props.content) {
        if (this.props.content.hasOwnProperty(indice)) {
          const reg = this.props.content[indice];
          // verify if reg.props and reg.props.attrs exist
          const attrs = reg.props && reg.props.attrs;
          // verify if prevProps.content[indice].props and
          // prevProps.content[indice].props.attrs exist
          const prevAttrs = prevProps.content[indice] &&
                            prevProps.content[indice].props &&
                            prevProps.content[indice].props.attrs;
          // verify if attrs and prevAttrs exist and are different
          if (attrs && prevAttrs && prevAttrs !== attrs) {
            this.updateMarkers();
          }
        }
      }
    }
    if (prevProps.mapStyle !== this.props.mapbox_style) {
      this.updateMapStyle();
    }
    if (prevProps.mapbox_api_key !== this.props.mapbox_api_key) {
      this.loadMapbox();
    }
    if (prevProps.navigation !== this.props.navigation) {
      this.updateNavigationControl();
    }
    if (
      prevProps.zoom !== this.props.zoom
    ) {
      this.updateMap();
    }
    if (
      prevProps.width !== this.props.width ||
      prevProps.height !== this.props.height ||
      prevProps.maxWidth !== this.props.maxWidth ||
      prevProps.maxHeight !== this.props.maxHeight ||
      prevProps.minWidth !== this.props.minWidth ||
      prevProps.minHeight !== this.props.minHeight
    ) {
      this.updateSizingStyles();
      this.updateMap();
    }
  }

  updateMap() {
    const { map } = this.state;
    if (map) {
      map.setZoom(this.props.zoom);
      map.resize();
    }
  }

  updateMapStyle () {
    const { map } = this.state;
    const { mapbox_style: myStyle } = this.props;

    // Vertify that myStyle is a string
    if (typeof myStyle === 'string' && myStyle.startsWith('mapbox://styles/')) {
      // Get the tokens after the "mapbox://styles/"
      const styleTokens = myStyle.split('mapbox://styles/')[1].split('/');
      // Check if there are two tokens separated by "/"
      if (styleTokens.length === 2) {
        try {
          if (!map) return;
          map.once('styledata', () => {
            console.log("Mapbox Style loaded!");
          });

          map.setStyle(myStyle);
        } catch (error) {
          console.error("Error loading the mapbox style:", error);
        }
      } else {
        console.error("Style format is invalid");
      }
    } else {
      console.error("Style format is invalid");
    }
  }

  updateSizingStyles() {
    this.setState({
      sizingStyles: {
        width: this.props.width,
        height: this.props.height,
        maxWidth: this.props.maxWidth,
        maxHeight: this.props.maxHeight,
        minWidth: this.props.minWidth,
        minHeight: this.props.minHeight,
      }
    });
  }

  render() {
    const mapboxApiToken = this.props.mapbox_api_key;
    const { sizingStyles } = this.state;

    if (!mapboxApiToken) {
      return (
        <div className="igc-mapbox-error">
          <p>Please configure a Mapbox API key.</p>
        </div>
      );
    }

    return (
      <div id="igc-mapbox-container" className="mapbox-container">
        <link href='https://api.mapbox.com/mapbox-gl-js/v2.9.1/mapbox-gl.css' rel='stylesheet' />
        <div id='igc-mapbox-fullwidth' className="mapbox-map" style={{ ...sizingStyles }}></div>
        <div className="igc-markers-fullwidth">{this.props.content}</div>
      </div>
    );
  }
}

export default MapBoxFullWidth;
