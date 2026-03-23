-- Users table for dashboard authentication
CREATE TABLE users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    username VARCHAR(80) UNIQUE NOT NULL,
    password_hash VARCHAR(200) NOT NULL,
    api_key VARCHAR(64) UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- System information for each client
CREATE TABLE system_info (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id VARCHAR(100) UNIQUE NOT NULL,
    hostname VARCHAR(100),
    os_version VARCHAR(200),
    public_ip VARCHAR(50),
    private_ip VARCHAR(50),
    username VARCHAR(100),
    architecture VARCHAR(50),
    processor VARCHAR(100),
    last_seen TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Keystroke logs (encrypted)
CREATE TABLE keystroke_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id VARCHAR(100) NOT NULL,
    keystrokes TEXT NOT NULL,  -- Encrypted
    window_title VARCHAR(200),
    process_name VARCHAR(100),
    encrypted BOOLEAN DEFAULT 1,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES system_info(client_id)
);

-- Screenshots
CREATE TABLE screenshots (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id VARCHAR(100) NOT NULL,
    image_path VARCHAR(500),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES system_info(client_id)
);

-- Clipboard captures
CREATE TABLE clipboard (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id VARCHAR(100) NOT NULL,
    content TEXT,  -- Encrypted
    content_type VARCHAR(50),
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES system_info(client_id)
);

-- Activity logs
CREATE TABLE activity_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    client_id VARCHAR(100) NOT NULL,
    event_type VARCHAR(50),  -- 'startup', 'shutdown', 'screenshot', etc.
    details TEXT,
    timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (client_id) REFERENCES system_info(client_id)
);

-- Indexes for performance
CREATE INDEX idx_keystrokes_client ON keystroke_logs(client_id);
CREATE INDEX idx_keystrokes_timestamp ON keystroke_logs(timestamp);
CREATE INDEX idx_system_info_last_seen ON system_info(last_seen);
CREATE INDEX idx_clipboard_client ON clipboard(client_id);