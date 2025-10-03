import React, { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import { Icon } from 'leaflet';
import axios from 'axios';
import { calculateDistance, calculateBearing, getCardinalDirection } from '../utils/distanceCalculator';
import './Admin.css';

// Fixed coordinate (you can change this to your building's location)
const FIXED_COORDINATE = {
  latitude:31.779905 ,
  longitude: 76.995132, // IIT Mandi coordinates
  name: "IIT Mandi (Fixed Reference Point)"
};

// Custom icons
const homeIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const locationIcon = new Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-blue.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

const Admin = () => {
  const [locations, setLocations] = useState([]);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch locations from backend
  useEffect(() => {
    fetchLocations();
  }, []);

  const fetchLocations = async () => {
    try {
      setLoading(true);
      const response = await axios.get('https://localizationdp-backend.onrender.com/api/getlocations');
      setLocations(response.data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch locations. Make sure the backend is running.');
      console.error('Error fetching locations:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLocationClick = (location) => {
    setSelectedLocation(location);
  };

  const deleteLocation = async (id) => {
    try {
      await axios.delete(`https://localizationdp-backend.onrender.com/api/deletelocation/${id}`);
      setLocations(locations.filter(loc => loc.id !== id));
      if (selectedLocation && selectedLocation.id === id) {
        setSelectedLocation(null);
      }
    } catch (err) {
      setError('Failed to delete location');
      console.error('Error deleting location:', err);
    }
  };

  const getLocationInfo = (location) => {
    if (!location) return null;
    
    const distance = calculateDistance(FIXED_COORDINATE, location);
    const bearing = calculateBearing(FIXED_COORDINATE, location);
    const direction = getCardinalDirection(bearing);
    
    return { distance, bearing, direction };
  };

  return (
    <div className="admin-container">
      <header className="admin-header">
        <h1>Location Admin Dashboard</h1>
        <button onClick={fetchLocations} className="refresh-btn">
          Refresh Locations
        </button>
      </header>

      <div className="admin-content">
        {/* Sidebar with locations list */}
        <div className="sidebar">
          <h2>Locations ({locations.length})</h2>
          
          {loading && <div className="loading">Loading locations...</div>}
          {error && <div className="error">{error}</div>}
          
          <div className="locations-list">
            {locations.map((location) => {
              const info = getLocationInfo(location);
              return (
                <div
                  key={location.id}
                  className={`location-item ${
                    selectedLocation?.id === location.id ? 'selected' : ''
                  }`}
                  onClick={() => handleLocationClick(location)}
                >
                  <div className="location-header">
                    <h3>Location #{location.id}</h3>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        deleteLocation(location.id);
                      }}
                      className="delete-btn"
                    >
                      ×
                    </button>
                  </div>
                  <div className="location-coords">
                    <p>Lat: {location.latitude}</p>
                    <p>Lng: {location.longitude}</p>
                  </div>
                  {info && (
                    <div className="location-info">
                      <p className="distance">Distance: {info.distance}m</p>
                      <p className="direction">{info.direction} ({info.bearing}°)</p>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Map container */}
        <div className="map-section">
          <MapContainer
            center={[FIXED_COORDINATE.latitude, FIXED_COORDINATE.longitude]}
            zoom={13}
            style={{ height: '100%', width: '100%' }}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            
            {/* Fixed coordinate marker */}
            <Marker
              position={[FIXED_COORDINATE.latitude, FIXED_COORDINATE.longitude]}
              icon={homeIcon}
            >
              <Popup>
                <div>
                  <h3>{FIXED_COORDINATE.name}</h3>
                  <p>Fixed Reference Point</p>
                  <p>Lat: {FIXED_COORDINATE.latitude}</p>
                  <p>Lng: {FIXED_COORDINATE.longitude}</p>
                </div>
              </Popup>
            </Marker>

            {/* Selected location marker */}
            {selectedLocation && (
              <Marker
                position={[selectedLocation.latitude, selectedLocation.longitude]}
                icon={locationIcon}
              >
                <Popup>
                  <div>
                    <h3>Location #{selectedLocation.id}</h3>
                    <p>Lat: {selectedLocation.latitude}</p>
                    <p>Lng: {selectedLocation.longitude}</p>
                    {(() => {
                      const info = getLocationInfo(selectedLocation);
                      return (
                        <div>
                          <p><strong>Distance:</strong> {info.distance} meters</p>
                          <p><strong>Direction:</strong> {info.direction} ({info.bearing}°)</p>
                          <p className="summary">
                            {info.distance}m to the {info.direction.toLowerCase()} of the reference point
                          </p>
                        </div>
                      );
                    })()}
                  </div>
                </Popup>
              </Marker>
            )}
          </MapContainer>
        </div>
      </div>
    </div>
  );
};

export default Admin;