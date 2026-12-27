
import { useEffect, useMemo, useState } from 'react';
import {
  MapContainer,
  TileLayer,
  Marker,
  useMapEvents
} from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

const API_URL = 'http://127.0.0.1:8000/api/complaints';
function MapClickHandler({ onSelect }) {
  useMapEvents({
    click(e) {
      onSelect({
        latitude: e.latlng.lat,
        longitude: e.latlng.lng
      });
    }
  });

  return null;
}

function ComplaintLocationPicker({ latitude, longitude, onSelect }) {
  const center = [30.7333, 76.7794];

  const selectedPosition =
    latitude !== null && longitude !== null
      ? [latitude, longitude]
      : null;

  return (
    <div className="form-group">
      <label>Select Complaint Location on Map</label>

      <div style={{
        height: '260px',
        width: '100%',
        borderRadius: '12px',
        overflow: 'hidden'
      }}>
        <MapContainer
          center={center}
          zoom={13}
          style={{ height: '100%', width: '100%' }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <MapClickHandler onSelect={onSelect} />

          {selectedPosition && (
            <Marker position={selectedPosition} />
          )}
        </MapContainer>
      </div>

      <p>
        {selectedPosition
          ? `Selected: ${latitude.toFixed(5)}, ${longitude.toFixed(5)}`
          : 'Click on the map to select the complaint location.'}
      </p>
    </div>
  );
}
function Complaints({ onComplaintsChange }) {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [priorityFilter, setPriorityFilter] = useState('All');

  const [formData, setFormData] = useState({
    title: '',
    category: 'Road Damage',
    location: '',
    description: '',
    priority: 'Medium',
    latitude: null,
    longitude: null
  });

  // Fetch complaints from backend
  const fetchComplaints = async () => {
    try {
      setError('');

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error('Could not load complaints.');
      }

      const data = await response.json();
      setComplaints(data);
    } catch (err) {
      setError(
        'Unable to connect to the backend. Make sure your FastAPI server is running.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, []);

  // Handle form input changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value
    }));
  };

  // Submit a new complaint
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.latitude === null || formData.longitude === null) {
      setError('Please select the complaint location on the map.');
      return;
    }

    setMessage('');
    setError('');
    setSubmitting(true);

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(formData)
      });

      if (!response.ok) {
        throw new Error('Failed to submit complaint.');
      }

      setMessage('Complaint submitted successfully.');

      setFormData({
        title: '',
        category: 'Road Damage',
        location: '',
        description: '',
        priority: 'Medium',
        latitude: null,
        longitude: null
      });

      await fetchComplaints();

if (onComplaintsChange) {
  await onComplaintsChange();
}
    } catch (err) {
      setError('Could not submit the complaint. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  // Update complaint status
  const updateStatus = async (id, newStatus) => {
    setMessage('');
    setError('');

    try {
      const response = await fetch(`${API_URL}/${id}/status`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ status: newStatus })
      });

      if (!response.ok) {
        throw new Error('Could not update status.');
      }

      setMessage('Complaint status updated.');
      await fetchComplaints();
      if (onComplaintsChange) {
        await onComplaintsChange();
      }
    } catch (err) {
      setError('Failed to update complaint status.');
    }
  };

  // Delete complaint
  const deleteComplaint = async (id, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title}"?\n\nThis action cannot be undone.`
    );

    if (!confirmed) return;

    setMessage('');
    setError('');
    setDeletingId(id);

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('Could not delete complaint.');
      }

      setMessage('Complaint deleted successfully.');
      await fetchComplaints();
      if (onComplaintsChange) {
        await onComplaintsChange();
      }
    } catch (err) {
      setError('Failed to delete complaint. Please try again.');
    } finally {
      setDeletingId(null);
    }
  };

  // Complaint statistics
  const totalComplaints = complaints.length;

  const pendingComplaints = complaints.filter(
    (complaint) => complaint.status === 'Pending'
  ).length;

  const inProgressComplaints = complaints.filter(
    (complaint) => complaint.status === 'In Progress'
  ).length;

  const resolvedComplaints = complaints.filter(
    (complaint) => complaint.status === 'Resolved'
  ).length;

  // Search, status and priority filtering
  const filteredComplaints = useMemo(() => {
    return complaints.filter((complaint) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        complaint.title?.toLowerCase().includes(search) ||
        complaint.location?.toLowerCase().includes(search) ||
        complaint.category?.toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === 'All' ||
        complaint.status === statusFilter;

      const matchesPriority =
        priorityFilter === 'All' ||
        (complaint.priority || 'Medium') === priorityFilter;

      return matchesSearch && matchesStatus && matchesPriority;
    });
  }, [complaints, searchTerm, statusFilter, priorityFilter]);

  // Status badge styling
  const getStatusClass = (status) => {
    if (status === 'Pending') return 'status-pending';
    if (status === 'In Progress') return 'status-progress';
    if (status === 'Resolved') return 'status-resolved';
    return '';
  };

  // Priority badge styling
  const getPriorityClass = (priority) => {
    if (priority === 'High') return 'priority-high';
    if (priority === 'Low') return 'priority-low';
    return 'priority-medium';
  };

  return (
    <section className="complaints-section" id="complaints">

      {/* Section heading */}
      <div className="complaints-heading">
        <div>
          <p className="complaints-eyebrow">CIVIC MANAGEMENT</p>
          <h2>Civic Complaints</h2>
          <p className="complaints-subtitle">
            Report, track and manage civic issues across the city.
          </p>
        </div>

        <div className="database-status">
          <span className="database-dot"></span>
          DATABASE CONNECTED
        </div>
      </div>

      {/* Success and error messages */}
      {message && (
        <div className="complaint-message success-message">
          {message}
        </div>
      )}

      {error && (
        <div className="complaint-message error-message">
          {error}
        </div>
      )}

      {/* Statistics */}
      <div className="complaint-stats">

        <div className="complaint-stat-card">
          <div className="stat-icon total-icon">▤</div>
          <div>
            <p>Total Complaints</p>
            <h3>{totalComplaints}</h3>
            <span>All reported issues</span>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="stat-icon pending-icon">◷</div>
          <div>
            <p>Pending</p>
            <h3>{pendingComplaints}</h3>
            <span>Awaiting action</span>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="stat-icon progress-icon">↻</div>
          <div>
            <p>In Progress</p>
            <h3>{inProgressComplaints}</h3>
            <span>Currently being handled</span>
          </div>
        </div>

        <div className="complaint-stat-card">
          <div className="stat-icon resolved-icon">✓</div>
          <div>
            <p>Resolved</p>
            <h3>{resolvedComplaints}</h3>
            <span>Successfully completed</span>
          </div>
        </div>

      </div>

      {/* Main content */}
      <div className="complaints-layout">

        {/* New complaint form */}
        <div className="complaint-form-card">

          <div className="complaint-card-heading">
            <div>
              <h3>Submit a Complaint</h3>
              <p>Enter the details of the civic issue.</p>
            </div>

            <span className="form-heading-icon">＋</span>
          </div>

          <form className="complaint-form" onSubmit={handleSubmit}>

            <div className="form-group">
              <label htmlFor="complaint-title">Complaint Title</label>
              <input
                id="complaint-title"
                type="text"
                name="title"
                placeholder="e.g. Broken street light"
                value={formData.title}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="complaint-category">Category</label>
              <select
                id="complaint-category"
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
              >
                <option>Road Damage</option>
                <option>Waste Management</option>
                <option>Water Supply</option>
                <option>Street Lighting</option>
                <option>Drainage</option>
                <option>Other</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="complaint-location">Location</label>
              <input
                id="complaint-location"
                type="text"
                name="location"
                placeholder="e.g. Sector 17, Chandigarh"
                value={formData.location}
                onChange={handleChange}
                required
              />
            </div>
            {/* Complaint location map picker */}
            <ComplaintLocationPicker
              latitude={formData.latitude}
              longitude={formData.longitude}
              onSelect={(coordinates) =>
                setFormData((previous) => ({
                  ...previous,
                  ...coordinates
                }))
              }
            />
            {/* Priority selection */}
            <div className="form-group">
              <label htmlFor="complaint-priority">
                Complaint Priority
              </label>
              <select
                id="complaint-priority"
                name="priority"
                value={formData.priority}
                onChange={handleChange}
                required
              >
                <option value="Low">Low Priority</option>
                <option value="Medium">Medium Priority</option>
                <option value="High">High Priority</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="complaint-description">Description</label>
              <textarea
                id="complaint-description"
                name="description"
                placeholder="Describe the issue in detail..."
                rows="4"
                value={formData.description}
                onChange={handleChange}
                required
              />
            </div>

            <button
              type="submit"
              className="submit-complaint-btn"
              disabled={submitting}
            >
              {submitting ? 'Submitting...' : '＋ Submit Complaint'}
            </button>

          </form>
        </div>

        {/* Complaint management */}
        <div className="complaint-management-card">

          <div className="complaint-card-heading management-heading">
            <div>
              <h3>Complaint Management</h3>
              <p>View, update and remove reported civic issues.</p>
            </div>

            <button
              type="button"
              className="refresh-complaints-btn"
              onClick={fetchComplaints}
            >
              ↻ Refresh
            </button>
          </div>

          {/* Search */}
          <div className="complaint-toolbar">
            <div className="complaint-search">
              <span>⌕</span>
              <input
                type="text"
                placeholder="Search by title, category or location..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>

          {/* Status filters */}
          <div className="complaint-filters">
            {['All', 'Pending', 'In Progress', 'Resolved'].map((status) => (
              <button
                type="button"
                key={status}
                className={`complaint-filter ${
                  statusFilter === status ? 'filter-active' : ''
                }`}
                onClick={() => setStatusFilter(status)}
              >
                {status}

                {status === 'All' && (
                  <span className="filter-count">
                    {totalComplaints}
                  </span>
                )}
              </button>
            ))}
          </div>

          {/* Priority filters */}
          <div className="complaint-filters priority-filters">
            {['All', 'Low', 'Medium', 'High'].map((priority) => (
              <button
                type="button"
                key={priority}
                className={`complaint-filter ${
                  priorityFilter === priority ? 'filter-active' : ''
                }`}
                onClick={() => setPriorityFilter(priority)}
              >
                {priority === 'All' ? 'All Priorities' : priority}
              </button>
            ))}
          </div>

          {/* Complaints table */}
          <div className="complaint-table-wrapper">
            <table className="complaint-table">

              <thead>
                <tr>
                  <th>COMPLAINT</th>
                  <th>CATEGORY</th>
                  <th>LOCATION</th>
                  <th>PRIORITY</th>
                  <th>STATUS</th>
                  <th>UPDATE STATUS</th>
                  <th>ACTION</th>
                </tr>
              </thead>

              <tbody>
                {loading ? (
                  <tr>
                    <td colSpan="7" className="table-empty">
                      Loading complaints...
                    </td>
                  </tr>
                ) : filteredComplaints.length === 0 ? (
                  <tr>
                    <td colSpan="7" className="table-empty">
                      No complaints found.
                    </td>
                  </tr>
                ) : (
                  filteredComplaints.map((complaint) => (
                    <tr key={complaint.id}>

                      <td>
                        <div className="complaint-title-cell">
                          <strong>{complaint.title}</strong>
                          <span>
                            {complaint.created_at
                              ? new Date(
                                  complaint.created_at.replace(' ', 'T') + 'Z'
                                ).toLocaleDateString()
                              : `ID #${complaint.id}`}
                          </span>
                        </div>
                      </td>

                      <td>{complaint.category}</td>

                      <td>
                        <div className="complaint-location-cell">
                          <span>⌖</span>
                          {complaint.location}
                        </div>
                      </td>

                      {/* Priority badge */}
                      <td>
                        <span
                          className={`complaint-priority ${getPriorityClass(
                            complaint.priority || 'Medium'
                          )}`}
                        >
                          {complaint.priority || 'Medium'}
                        </span>
                      </td>

                      <td>
                        <span
                          className={`complaint-status ${getStatusClass(
                            complaint.status
                          )}`}
                        >
                          {complaint.status}
                        </span>
                      </td>

                      <td>
                        <select
                          className="status-select"
                          value={complaint.status}
                          onChange={(e) =>
                            updateStatus(complaint.id, e.target.value)
                          }
                          aria-label={`Update status for ${complaint.title}`}
                        >
                          <option value="Pending">Pending</option>
                          <option value="In Progress">In Progress</option>
                          <option value="Resolved">Resolved</option>
                        </select>
                      </td>

                      {/* Delete button */}
                      <td>
                        <button
                          type="button"
                          className="delete-complaint-btn"
                          onClick={() =>
                            deleteComplaint(complaint.id, complaint.title)
                          }
                          disabled={deletingId === complaint.id}
                          aria-label={`Delete ${complaint.title}`}
                        >
                          {deletingId === complaint.id
                            ? 'Deleting...'
                            : '✕ Delete'}
                        </button>
                      </td>

                    </tr>
                  ))
                )}
              </tbody>

            </table>
          </div>

          <div className="complaint-table-footer">
            Showing {filteredComplaints.length} of {totalComplaints} complaints
          </div>

        </div>
      </div>
    </section>
  );
}

export default Complaints;
