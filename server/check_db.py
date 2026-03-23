import sqlite3
import os

db_file = 'keylogger.db'
print(f"Database file: {db_file}")
print(f"File size: {os.path.getsize(db_file)} bytes\n")

conn = sqlite3.connect(db_file)
cursor = conn.cursor()

# Show all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
tables = cursor.fetchall()
print("Tables in database:")
for table in tables:
    print(f"  - {table[0]}")

# Check counts for each table
print("\nRecord counts:")
for table in tables:
    table_name = table[0]
    cursor.execute(f"SELECT COUNT(*) FROM {table_name}")
    count = cursor.fetchone()[0]
    print(f"  {table_name}: {count}")

# Show sample data from keystrokes if any
cursor.execute("SELECT COUNT(*) FROM keystrokes")
keystroke_count = cursor.fetchone()[0]
print(f"\nKeystrokes count: {keystroke_count}")

if keystroke_count > 0:
    cursor.execute("SELECT client_id, keystrokes, timestamp FROM keystrokes ORDER BY timestamp DESC LIMIT 5")
    print("\nLast 5 keystrokes:")
    for row in cursor.fetchall():
        print(f"  {row[2]}: {row[0]} - {row[1][:50]}...")

conn.close()