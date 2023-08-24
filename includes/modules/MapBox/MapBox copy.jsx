// External Dependencies
import React, { Component } from 'react';

// Internal Dependencies
import './style.css';


class MapBox extends Component {

  static slug = 'igc_mapbox';

  constructor(props) {
    super(props);
    this.mapRef = React.createRef();
    this.state = {
      sizingStyles: {
        width: props.width || '100%',
        height: props.height || '100px',
        maxWidth: props.maxWidth,
        maxHeight: props.maxHeight,
        minWidth: props.minWidth || '100px',
        minHeight: props.minHeight || '100px',
      },
      mapProps: {
        longitude: props.longitude || -0.178155,
        latitude: props.latitude || -78.485219,
        zoom: props.zoom || 15,
        markercolor: props.markercolor || 'red',
        description: props.description,
      }
    };
  }

  componentDidMount() {
    this.loadMapbox();
  }
  componentDidUpdate(prevProps) {
    if (
      prevProps.longitude !== this.props.longitude ||
      prevProps.latitude !== this.props.latitude ||
      prevProps.zoom !== this.props.zoom ||
      prevProps.markercolor !== this.props.markercolor ||
      prevProps.description !== this.props.description ||

      prevProps.width !== this.props.width ||
      prevProps.height !== this.props.height ||
      prevProps.maxWidth !== this.props.maxWidth ||
      prevProps.maxHeight !== this.props.maxHeight ||
      prevProps.minWidth !== this.props.minWidth ||
      prevProps.minHeight !== this.props.minHeight
    ) {
      // this.resizeMap();
      this.updateSizingStyles();
      //this.initMap();
      // wait 500ms before doing the init() call
      setTimeout(function() {
        this.initMap();
        console.log('Función ejecutada después de 500 ms:');
      }, 3000);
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
  repaint() {
    const longitude = this.props.longitude;
    const latitude = this.props.latitude;
    const markercolor = this.props.markercolor;
    const zoom = this.props.zoom;
    const description = this.props.description;

    const mapCenter = [longitude, latitude];
  };
  initMap() {
    const longitude = this.props.longitude;
    const latitude = this.props.latitude;
    const markercolor = this.props.markercolor;
    const zoom = this.props.zoom;
    const description = this.props.description;

    const mapCenter = [longitude, latitude];

    const mapOptions = {
      container: 'igc-mapbox',
      style: 'mapbox://styles/mapbox/streets-v11',
      center: mapCenter,
      zoom: zoom,
      scrollZoom: false,
    };

    const map = new window.mapboxgl.Map(mapOptions);
    map.repaint = true;

    const markerOptions = {
      color: markercolor,
      draggable: false,
    };

    const marker = new window.mapboxgl.Marker(markerOptions).setLngLat(mapCenter);
    if (description) {
      marker.setPopup(new window.mapboxgl.Popup({ closeButton: false }).setHTML(description));
    }
    marker.addTo(map);

    map.addControl(new window.mapboxgl.NavigationControl());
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

  resizeMap() {
    if (this.mapRef.current && window.mapboxgl) {
      const map = new window.mapboxgl.Map();
      map.resize();

    }
  }

  render() {
    const mapboxApiToken = this.props.mapbox_api_key;
    const { sizingStyles } = this.state;

    if (!mapboxApiToken) {
      return (
        <div id="igc-mapbox-container">
          <p>Please configure a Mapbox API key.</p>
        </div>
      );
    }

    return (
      <div id="igc-mapbox-container">
        {/* <span> height: { sizingStyles.height } </span>
        <span> height: { this.props.zoom } </span> */}

        <link href='https://api.mapbox.com/mapbox-gl-js/v2.9.1/mapbox-gl.css' rel='stylesheet' />
        <div id='igc-mapbox' style={{ ...sizingStyles }}></div>
      </div>
    );
  }
}

export default MapBox;
