import os
from datetime import timedelta

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-change-in-production'
    JWT_SECRET_KEY = os.environ.get('JWT_SECRET_KEY') or 'jwt-secret-key-change'
    JWT_ACCESS_TOKEN_EXPIRES = timedelta(hours=1)
    
    # Database
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///keylogger.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Security
    CORS_ORIGINS = ['http://localhost:3000']  # React dashboard
    ENCRYPTION_KEY = os.environ.get('ENCRYPTION_KEY') or 'aes-256-key-here'