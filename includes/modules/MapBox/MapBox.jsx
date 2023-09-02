// External Dependencies
import React, { Component } from 'react';

// Internal Dependencies
import './style.css';

class MapBox extends Component {
  static slug = 'igc_mapbox';

  constructor(props) {
    super(props);
    this.state = {
      map: null,
      nav: null,
      childContent: null,
      navigation: this.props.navigation,
      mapStyle: this.props.mapbox_style || 'mapbox://styles/mapbox/streets-v11',
      sizingStyles: {
        width: props.width,
        height: props.height,
        maxWidth: props.maxWidth,
        maxHeight: props.maxHeight,
        minWidth: props.minWidth,
        minHeight: props.minHeight,
      },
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
      container: 'igc-mapbox',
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

  updateMarkers() {
    const { map } = this.state;
    var marker_data = [];
    document.querySelectorAll('.igc_mapbox_marker').forEach( elem => {
      marker_data.push({
        'latitude' : parseFloat(elem.getAttribute('data-lat')),
        'longitude' : parseFloat(elem.getAttribute('data-lng')),
        'markercolor' : elem.getAttribute('data-color'),
        'description' : decodeURIComponent(elem.getAttribute('data-desc'))
      });
      elem.remove();
    });

    // Set center of map
    var totalLatitudes = 0;
    var totalLongitudes = 0;

    marker_data.forEach(marker => {
      totalLatitudes += marker.latitude;
      totalLongitudes += marker.longitude;
      // Create new marker
      if (!map) return;
      const newMarker = new window.mapboxgl.Marker({
        color: marker.markercolor,
        draggable: false,
      })
        .setLngLat([marker.longitude, marker.latitude])
        .addTo(map);
      if (marker.description !== '') {
        newMarker.setPopup(new window.mapboxgl
        .Popup({ closeButton: false })
        .setHTML(marker.description));
      }
    });
    var averageLatitude = totalLatitudes / marker_data.length;
    var averageLongitude = totalLongitudes / marker_data.length;

    var mapCenter = [averageLongitude, averageLatitude];
    if (map) map.setCenter(mapCenter);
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
    if (prevProps.childContent !== this.props.content) {
      console.warn('Hubo cambios en marcadores');
      if (this.state.map) {
        this.updateMarkers();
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
      prevProps.longitude !== this.props.longitude ||
      prevProps.latitude !== this.props.latitude ||
      prevProps.markercolor !== this.props.markercolor ||
      prevProps.description !== this.props.description
    ) {
      this.updateMarkers();
      this.updateMap();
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
            console.log("Style loaded");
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
        <div id='igc-mapbox' className="mapbox-map" style={{ ...sizingStyles }}></div>
        <div className="dicm-content">{this.props.content}</div>
      </div>
    );
  }
}

export default MapBox;
