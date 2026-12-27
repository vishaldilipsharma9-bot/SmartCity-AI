
const airQualityZones = [
    {
      id: 1,
      location: 'Sector 17',
      aqi: 165,
      status: 'Moderate',
    },
    {
      id: 2,
      location: 'Sector 22',
      aqi: 215,
      status: 'Poor',
    },
    {
      id: 3,
      location: 'Sector 35',
      aqi: 95,
      status: 'Satisfactory',
    },
  ];
  
  function AirQuality() {
    return (
        <section className="air-section" id="air-quality">
        <div className="section-heading">
          <div>
            <h2>Air Quality Monitoring</h2>
            <p>Pollution levels across Chandigarh</p>
          </div>
          <span className="demo-label">DEMO DATA</span>
        </div>
  
        <div className="air-grid">
          {airQualityZones.map((zone) => (
            <div className="air-card" key={zone.id}>
              <h3>{zone.location}</h3>
              <div className="aqi-number">{zone.aqi}</div>
              <p>Air Quality Index (AQI)</p>
  
              <span className={`aqi-status ${zone.status.toLowerCase()}`}>
                {zone.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  export default AirQuality;
  