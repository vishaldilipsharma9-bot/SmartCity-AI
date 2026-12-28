# SmartCity AI – AI-Powered Smart City Monitoring System

## 1. Project Overview

SmartCity AI is a web-based smart city monitoring dashboard designed to help administrators monitor different city services and manage civic complaints through a centralized platform.

The system provides a dashboard for monitoring traffic, air quality, waste management, civic complaints, alerts, and city locations.

## 2. Key Features

- **Dashboard Overview:** Displays complaint statistics and system information.
- **Traffic Monitoring:** Displays traffic monitoring information.
- **Air Quality Monitoring:** Displays air quality indicators.
- **Waste Management:** Displays waste management information.
- **Civic Complaint Management:** Allows users to submit, view, update, and delete complaints.
- **Recent Alerts:** Displays complaint-related alerts.
- **Live Map:** Displays city monitoring locations and complaint markers.
- **Analytics and Reports:** Provides visual representations of dashboard data.
- **Database Integration:** Stores civic complaints using SQLite.

## 3. Technologies Used

### Frontend
- React.js
- JavaScript
- HTML
- CSS
- Vite
- Leaflet
- React Leaflet

### Backend
- Python
- FastAPI
- Pydantic

### Database
- SQLite

## 4. Project Structure

```text
SmartCity-AI/
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   ├── App.jsx
│   │   └── App.css
│   └── package.json
│
├── backend/
│   ├── main.py
│   ├── smartcity.db
│   └── venv/
│
└── README.md
```

## 5. How to Run the Project

### Start the Backend

```bash
cd backend
source venv/bin/activate
python -m uvicorn main:app --reload
```

Backend URL: http://127.0.0.1:8000

API Documentation: http://127.0.0.1:8000/docs

### Start the Frontend

Open another terminal:

```bash
cd frontend
npm install
npm run dev
```

Frontend URL: http://localhost:5173

## 6. Database

The project uses SQLite to store civic complaint information.

The complaint management module supports:
- Creating complaints
- Viewing complaints
- Updating complaint status
- Deleting complaints
- Storing complaint locations and priority information

## 7. Future Scope

- Integration with real-time traffic sensors.
- Integration with live air quality APIs.
- Smart waste-bin monitoring using IoT.
- AI-based traffic prediction.
- Automated civic complaint classification.
- Advanced analytics and reporting.

## 8. Project Objective

The main objective of SmartCity AI is to provide a centralized digital platform that helps city administrators monitor urban services, manage civic issues, and make better decisions using organized information.
## 9. Project Screenshots

### 1. Dashboard Overview
![Dashboard Overview](Screenshots/01-city-overview.webp)

### 2. Traffic Monitoring
![Traffic Monitoring](Screenshots/02-traffic-monitoring.webp)

### 3. Air Quality Monitoring
![Air Quality Monitoring](Screenshots/03-air-quality.webp)

### 4. Waste Management
![Waste Management](Screenshots/04-waste-management.webp)

### 5. Civic Complaint Management
![Civic Complaints](Screenshots/05-civic-complaints.webp)

### 6. Live City Map
![Live City Map](Screenshots/06-live-city-map.webp)

### 7. Analytics and Reports
![Analytics and Reports](Screenshots/07-city-analytics.webp)