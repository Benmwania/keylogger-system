import sqlite3

conn = sqlite3.connect('keylogger.db')
cursor = conn.cursor()

# Get total count
cursor.execute('SELECT COUNT(*) FROM keystrokes')
count = cursor.fetchone()[0]
print(f'Total keystrokes in database: {count}')

# Get last 15 keystrokes
cursor.execute('SELECT keystrokes, timestamp FROM keystrokes ORDER BY timestamp DESC LIMIT 15')
keystrokes = cursor.fetchall()

print('\nLast 15 keystrokes:')
print('-' * 60)

for ks, ts in keystrokes:
    print(f'{ts}: {ks}')

conn.close()