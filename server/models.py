from flask_sqlalchemy import SQLAlchemy
from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash

db = SQLAlchemy()

class User(db.Model):
    __tablename__ = 'users'
    
    id = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    password_hash = db.Column(db.String(200), nullable=False)
    api_key = db.Column(db.String(64), unique=True)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def set_password(self, password):
        self.password_hash = generate_password_hash(password)
    
    def check_password(self, password):
        return check_password_hash(self.password_hash, password)

class KeystrokeLog(db.Model):
    __tablename__ = 'keystroke_logs'
    
    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.String(100), nullable=False)
    keystrokes = db.Column(db.Text, nullable=False)
    window_title = db.Column(db.String(200))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    encrypted = db.Column(db.Boolean, default=True)
    
class SystemInfo(db.Model):
    __tablename__ = 'system_info'
    
    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.String(100), unique=True)
    hostname = db.Column(db.String(100))
    os_version = db.Column(db.String(200))
    public_ip = db.Column(db.String(50))
    private_ip = db.Column(db.String(50))
    username = db.Column(db.String(100))
    last_seen = db.Column(db.DateTime, default=datetime.utcnow)
    
class Screenshot(db.Model):
    __tablename__ = 'screenshots'
    
    id = db.Column(db.Integer, primary_key=True)
    client_id = db.Column(db.String(100))
    image_path = db.Column(db.String(500))
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)