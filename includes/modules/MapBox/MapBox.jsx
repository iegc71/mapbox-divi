// External Dependencies
import React, { Component } from 'react';

// Internal Dependencies
import './style.css';


class MapBox extends Component {

  static slug = 'igc_mapbox';

  constructor(props) {
    super(props);
    this.state = {
      mapError: false,
      map: null,
      marker: null,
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
  componentDidUpdate(prevProps) {
    if (prevProps.mapbox_api_key !== this.props.mapbox_api_key) {
      if (this.state.mapError) this.setState({ mapError: false });
      this.loadMapbox();
    }
    if (
      prevProps.longitude !== this.props.longitude ||
      prevProps.latitude !== this.props.latitude ||
      prevProps.markercolor !== this.props.markercolor ||
      prevProps.description !== this.props.description
    ) {
      this.updateMarker();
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
    const markercolor = this.props.markercolor;
    const zoom = this.props.zoom;
    const description = this.props.description;

    const mapCenter = this.coors();

    const mapOptions = {
      container: 'igc-mapbox',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: mapCenter,
      zoom: zoom,
      scrollZoom: false,
    };

    const map = new window.mapboxgl.Map(mapOptions);
    map.on('error', (error) => {
      console.error('Mapbox error:', error);
      this.setState({ mapError: true }); // Agregar esta línea para indicar que hay un error.
    });
    map.repaint = true;

    const markerOptions = {
      color: markercolor,
      draggable: false,
    };

    const marker = new window.mapboxgl.Marker(markerOptions).setLngLat(mapCenter);
    if (description) {
      marker.setPopup(new window.mapboxgl.Popup({ closeButton: false }).setHTML(description));
    }
    // marker.addTo(map);

    map.addControl(new window.mapboxgl.NavigationControl());

    this.setState({ map, marker });
  }

  updateMap() {
    const { map } = this.state;
    if (map) {
      // Hacer operaciones en el mapa, como cambiar marcadores, zoom, etc.
      map.setCenter(this.coors());
      map.setZoom(this.props.zoom);
      map.resize();
    }
  }
  updateMarker() {
    const { map, marker } = this.state;
    const { description } = this.props;
    if (marker) {
      marker.remove();
      const newMarker = new window.mapboxgl.Marker({
        color: this.props.markercolor,
        draggable: false,
      })
        .setLngLat(this.coors())
        .addTo(map);

      if (description) {
        newMarker.setPopup(new window.mapboxgl.Popup({ closeButton: false }).setHTML(description));
      }
      newMarker.addTo(map);
      this.setState({ marker: newMarker });
    }
  }

  coors() {
    let longitude = parseFloat(this.props.longitude) || 0;
    let latitude = parseFloat(this.props.latitude) || 0;
    const coorsPattern = /^-?\d+(\.\d+)?$/;
    if (latitude < -90) {
      latitude = -90;
    } else if (latitude > 90) {
      latitude = 90;
    }
    if (longitude < -180) {
      longitude = -180;
    } else if (longitude > 180) {
      longitude = 180;
    }
    if (!coorsPattern.test(latitude) || !coorsPattern.test(longitude)) {
      console.error('Invalid latitude or longitude format');
      return [0, 0];
    }
    return [longitude, latitude];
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
    const { sizingStyles, mapError } = this.state;

    if (mapError) {
      return (
        <div class="igc-mapbox-error">
          <p>An error occurred while loading the map.</p>
        </div>
      );
    }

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
      </div>
    );
  }
}

export default MapBox;
