// External Dependencies
import React, { Component } from 'react';


class MapboxItem extends Component {

  static slug = 'igc_mapbox_item';

  render() {
    return (
      <div
        className="igc_mapbox_marker"
        data-lat={this.props.latitude}
        data-lng={this.props.longitude}
        data-color={this.props.markercolor || '#ff0000'}
        data-desc={this.props.description}
      ></div>
    );
  }
}

export default MapboxItem;