
const trafficZones = [
    {
      id: 1,
      location: 'Sector 17',
      vehicles: 850,
      congestion: 'High',
      level: 85,
    },
    {
      id: 2,
      location: 'Sector 22',
      vehicles: 520,
      congestion: 'Medium',
      level: 55,
    },
    {
      id: 3,
      location: 'Sector 35',
      vehicles: 300,
      congestion: 'Low',
      level: 25,
    },
  ];
  
  function Traffic() {
    return (
        <section className="traffic-section" id="traffic">
        <div className="section-heading">
          <div>
            <h2>Traffic Monitoring</h2>
            <p>Traffic conditions across Chandigarh</p>
          </div>
          <span className="demo-label">DEMO DATA</span>
        </div>
  
        <div className="traffic-grid">
          {trafficZones.map((zone) => (
            <div className="traffic-card" key={zone.id}>
              <h3>{zone.location}</h3>
  
              <p>Estimated vehicles: {zone.vehicles}</p>
  
              <div className="traffic-bar">
                <div
                  className={`traffic-progress ${zone.congestion.toLowerCase()}`}
                  style={{ width: `${zone.level}%` }}
                ></div>
              </div>
  
              <span className={`traffic-status ${zone.congestion.toLowerCase()}`}>
                {zone.congestion} Congestion
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  export default Traffic;
  