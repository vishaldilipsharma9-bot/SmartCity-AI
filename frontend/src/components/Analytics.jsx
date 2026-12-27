
import { useEffect, useMemo, useState } from 'react';

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

const API_URL = 'http://127.0.0.1:8000/api/complaints';

function Analytics() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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
        setError('');
      } catch (err) {
        setError('Unable to load analytics data.');
      } finally {
        setLoading(false);
      }
    };

    fetchComplaints();

    const interval = setInterval(fetchComplaints, 15000);

    return () => clearInterval(interval);
  }, []);

  // Complaints grouped by category
  const categoryData = useMemo(() => {
    const counts = {};

    complaints.forEach((complaint) => {
      const category = complaint.category || 'Other';
      counts[category] = (counts[category] || 0) + 1;
    });

    return Object.entries(counts).map(([category, total]) => ({
      category,
      total,
    }));
  }, [complaints]);

  // Complaints grouped by status
  const statusData = useMemo(() => {
    const statuses = ['Pending', 'In Progress', 'Resolved'];

    return statuses.map((status) => ({
      status,
      total: complaints.filter(
        (complaint) => complaint.status === status
      ).length,
    }));
  }, [complaints]);

  // Complaints grouped by priority
  const priorityData = useMemo(() => {
    const priorities = ['High', 'Medium', 'Low'];

    return priorities.map((priority) => ({
      priority,
      total: complaints.filter(
        (complaint) => (complaint.priority || 'Medium') === priority
      ).length,
    }));
  }, [complaints]);

  return (
    <section className="analytics-section" id="analytics">

      <div className="section-heading">
        <div>
          <h2>City Analytics</h2>
          <p>Analysis of reported civic complaints</p>
        </div>

        <span className="demo-label">LIVE DATABASE</span>
      </div>

      {loading && <p>Loading analytics...</p>}

      {error && <p style={{ color: '#dc2626' }}>{error}</p>}

      {!loading && !error && complaints.length === 0 && (
        <p>No complaint data available for analytics yet.</p>
      )}

      {!loading && !error && complaints.length > 0 && (
        <div className="charts-grid">

          {/* Category Chart */}
          <div className="chart-card">
            <h3>Complaints by Category</h3>
            <p>Distribution of reported city issues</p>

            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={categoryData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis
  dataKey="category"
  interval={0}
  angle={0}
  textAnchor="middle"
  height={45}
/>
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  name="Complaints"
                  fill="#2563eb"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Status Chart */}
          <div className="chart-card">
            <h3>Complaints by Status</h3>
            <p>Current progress of reported complaints</p>

            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={statusData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="status" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  name="Complaints"
                  fill="#0d9488"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Priority Chart */}
          <div className="chart-card">
            <h3>Complaints by Priority</h3>
            <p>Urgency level of reported issues</p>

            <ResponsiveContainer width="100%" height={260}>
              <BarChart data={priorityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="priority" />
                <YAxis allowDecimals={false} />
                <Tooltip />
                <Bar
                  dataKey="total"
                  name="Complaints"
                  fill="#d97706"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

        </div>
      )}

    </section>
  );
}

export default Analytics;
