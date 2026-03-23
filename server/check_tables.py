import sqlite3

conn = sqlite3.connect('keylogger.db')
cursor = conn.cursor()

# Show all tables
cursor.execute("SELECT name FROM sqlite_master WHERE type='table'")
tables = cursor.fetchall()
print("Tables in database:")
for table in tables:
    print(f"  - {table[0]}")

# Show users if table exists
try:
    cursor.execute("SELECT username, api_key FROM users")
    users = cursor.fetchall()
    print(f"\nUsers: {users}")
except:
    print("\nNo users table or no users")

conn.close()