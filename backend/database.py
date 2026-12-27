
import sqlite3

DATABASE_NAME = "smartcity.db"


def get_connection():
    connection = sqlite3.connect(DATABASE_NAME)
    connection.row_factory = sqlite3.Row
    return connection


def create_tables():
    connection = get_connection()

    # Create complaints table if it doesn't exist
    connection.execute("""
        CREATE TABLE IF NOT EXISTS complaints (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            category TEXT NOT NULL,
            location TEXT NOT NULL,
            description TEXT NOT NULL,
            status TEXT NOT NULL DEFAULT 'Pending',
            priority TEXT NOT NULL DEFAULT 'Medium',
            latitude REAL,
            longitude REAL,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    """)

    # Check existing database columns
    columns = connection.execute(
        "PRAGMA table_info(complaints)"
    ).fetchall()

    column_names = [column["name"] for column in columns]

    # Add priority column to existing databases
    if "priority" not in column_names:
        connection.execute("""
            ALTER TABLE complaints
            ADD COLUMN priority TEXT NOT NULL DEFAULT 'Medium'
        """)
            # Add latitude column if missing
    if "latitude" not in column_names:
        connection.execute("""
            ALTER TABLE complaints
            ADD COLUMN latitude REAL
        """)

    # Add longitude column if missing
    if "longitude" not in column_names:
        connection.execute("""
            ALTER TABLE complaints
            ADD COLUMN longitude REAL
        """)

    connection.commit()
    connection.close()


# Initialize database
create_tables()

print("SmartCity AI database initialized successfully!")
