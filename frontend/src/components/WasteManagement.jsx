
const wasteZones = [
    {
      id: 1,
      location: 'Sector 17',
      waste: '450 kg',
      status: 'Collected',
      percentage: 100,
    },
    {
      id: 2,
      location: 'Sector 22',
      waste: '280 kg',
      status: 'Pending',
      percentage: 65,
    },
    {
      id: 3,
      location: 'Sector 35',
      waste: '320 kg',
      status: 'Delayed',
      percentage: 35,
    },
  ];
  
  function WasteManagement() {
    return (
        <section className="waste-section" id="waste">
        <div className="section-heading">
          <div>
            <h2>Waste Management</h2>
            <p>Garbage collection monitoring across Chandigarh</p>
          </div>
          <span className="demo-label">DEMO DATA</span>
        </div>
  
        <div className="waste-grid">
          {wasteZones.map((zone) => (
            <div className="waste-card" key={zone.id}>
              <h3>{zone.location}</h3>
  
              <div className="waste-amount">{zone.waste}</div>
              <p>Estimated waste collected</p>
  
              <div className="waste-bar">
                <div
                  className={`waste-progress ${zone.status.toLowerCase()}`}
                  style={{ width: `${zone.percentage}%` }}
                ></div>
              </div>
  
              <span className={`waste-status ${zone.status.toLowerCase()}`}>
                {zone.status}
              </span>
            </div>
          ))}
        </div>
      </section>
    );
  }
  
  export default WasteManagement;
  