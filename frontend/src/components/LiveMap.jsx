
import { useEffect, useState } from 'react';
import L from 'leaflet';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup
} from 'react-leaflet';

const API_URL = 'http://127.0.0.1:8000/api/complaints';
const priorityIcons = {
  High: L.divIcon({
    className: '',
    html: '<div style="background:#DC2626;width:18px;height:18px;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px #0006;"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  }),

  Medium: L.divIcon({
    className: '',
    html: '<div style="background:#F59E0B;width:18px;height:18px;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px #0006;"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  }),

  Low: L.divIcon({
    className: '',
    html: '<div style="background:#16A34A;width:18px;height:18px;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px #0006;"></div>',
    iconSize: [24, 24],
    iconAnchor: [12, 12]
  })
};

function LiveMap() {
  const [complaints, setComplaints] = useState([]);

  // Existing demo monitoring locations
  const locations = [
    {
      name: 'Sector 17',
      type: 'Traffic Monitoring',
      position: [30.7415, 76.7821]
    },
    {
      name: 'Sukhna Lake',
      type: 'Air Quality Monitoring',
      position: [30.7421, 76.8188]
    },
    {
      name: 'Sector 22',
      type: 'Waste Management',
      position: [30.7333, 76.7788]
    },
    {
      name: 'Sector 35',
      type: 'Civic Monitoring',
      position: [30.7180, 76.7640]
    }
  ];

  // Fetch complaints from backend
  useEffect(() => {
    const fetchComplaints = async () => {
      try {
        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error('Failed to fetch complaints');
        }

        const data = await response.json();
        setComplaints(data);
      } catch (error) {
        console.error('Error loading map complaints:', error);
      }
    };

    fetchComplaints();

    const interval = setInterval(fetchComplaints, 15000);

    return () => clearInterval(interval);
  }, []);

  // Only show complaints with valid coordinates
  const mappedComplaints = complaints.filter(
    (complaint) =>
      Number.isFinite(complaint.latitude) &&
      Number.isFinite(complaint.longitude)
  );

  return (
    <section className="map-section" id="live-map">

      <div className="section-heading">
        <div>
          <h2>Live City Map</h2>
          <p>Monitoring zones and civic complaints across Chandigarh</p>
        </div>

        <span className="demo-label">DEMO DATA + LIVE COMPLAINTS</span>
      </div>

      <div className="map-container">

        <MapContainer
          center={[30.7333, 76.7794]}
          zoom={13}
          style={{ height: '400px', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          {/* Existing monitoring locations */}
          {locations.map((location) => (
            <Marker
              key={location.name}
              position={location.position}
            >
              <Popup>
                <strong>{location.name}</strong>
                <br />
                {location.type}
              </Popup>
            </Marker>
          ))}

          {/* Complaints saved in the database */}
          {mappedComplaints.map((complaint) => (
  <Marker
    key={`complaint-${complaint.id}`}
    position={[
      complaint.latitude,
      complaint.longitude
    ]}
    icon={priorityIcons[complaint.priority] || priorityIcons.Medium}
  >
              <Popup>
                <strong>{complaint.title}</strong>
                <br />
                Category: {complaint.category}
                <br />
                Location: {complaint.location}
                <br />
                Priority: {complaint.priority}
                <br />
                Status: {complaint.status}
              </Popup>
            </Marker>
          ))}

        </MapContainer>

      </div>

      <p>
        Showing {locations.length} monitoring locations and{' '}
        {mappedComplaints.length} mapped complaints.
      </p>

    </section>
  );
}

export default LiveMap;
