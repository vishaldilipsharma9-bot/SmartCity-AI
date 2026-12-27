
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, field_validator
from typing import Literal

from database import get_connection

app = FastAPI(
    title="SmartCity AI API",
    description="Backend API for SmartCity monitoring system",
    version="1.1"
)

# Allow React frontend to communicate with Python
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Complaint creation model
class ComplaintCreate(BaseModel):
    title: str
    category: str
    location: str
    description: str
    priority: Literal["Low", "Medium", "High"] = "Medium"
    latitude: float | None = None
    longitude: float | None = None
    
    @field_validator("title", "location", "description")
    @classmethod
    def validate_required_text(cls, value):
        if not value or not value.strip():
            raise ValueError("This field cannot be empty.")
        return value.strip()


# Complaint status model
class ComplaintStatus(BaseModel):
    status: Literal["Pending", "In Progress", "Resolved"]


# Homepage
@app.get("/")
def home():
    return {
        "message": "Welcome to SmartCity AI Backend!"
    }


# Health check
@app.get("/api/health")
def health_check():
    return {
        "status": "Online",
        "project": "SmartCity AI"
    }


# Create a complaint
# Create a complaint
@app.post("/api/complaints")
def create_complaint(complaint: ComplaintCreate):

    connection = get_connection()

    try:
        cursor = connection.execute(
            """
INSERT INTO complaints
(title, category, location, description, priority, latitude, longitude)
VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (
    complaint.title,
    complaint.category,
    complaint.location,
    complaint.description,
    complaint.priority,
    complaint.latitude,
    complaint.longitude
)
        )

        complaint_id = cursor.lastrowid
        connection.commit()

        new_complaint = connection.execute(
            "SELECT * FROM complaints WHERE id = ?",
            (complaint_id,)
        ).fetchone()

        return dict(new_complaint)

    finally:
        connection.close()


# Get all complaints
@app.get("/api/complaints")
def get_complaints():

    connection = get_connection()

    try:
        complaints = connection.execute(
            "SELECT * FROM complaints ORDER BY id DESC"
        ).fetchall()

        return [dict(complaint) for complaint in complaints]

    finally:
        connection.close()


# Update complaint status
@app.patch("/api/complaints/{complaint_id}/status")
def update_complaint_status(
    complaint_id: int,
    complaint_status: ComplaintStatus
):

    connection = get_connection()

    try:
        existing_complaint = connection.execute(
            "SELECT * FROM complaints WHERE id = ?",
            (complaint_id,)
        ).fetchone()

        if existing_complaint is None:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found"
            )

        connection.execute(
            """
            UPDATE complaints
            SET status = ?
            WHERE id = ?
            """,
            (complaint_status.status, complaint_id)
        )

        connection.commit()

        updated_complaint = connection.execute(
            "SELECT * FROM complaints WHERE id = ?",
            (complaint_id,)
        ).fetchone()

        return dict(updated_complaint)

    finally:
        connection.close()


# Delete a complaint
@app.delete("/api/complaints/{complaint_id}")
def delete_complaint(complaint_id: int):

    connection = get_connection()

    try:
        existing_complaint = connection.execute(
            "SELECT * FROM complaints WHERE id = ?",
            (complaint_id,)
        ).fetchone()

        if existing_complaint is None:
            raise HTTPException(
                status_code=404,
                detail="Complaint not found"
            )

        connection.execute(
            "DELETE FROM complaints WHERE id = ?",
            (complaint_id,)
        )

        connection.commit()

        return {
            "message": "Complaint deleted successfully",
            "id": complaint_id
        }

    finally:
        connection.close()
