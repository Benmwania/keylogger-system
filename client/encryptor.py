from cryptography.fernet import Fernet
from cryptography.hazmat.primitives import hashes
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
import base64
import os

# Generate a key (in production, store securely)
SALT = b'salt_123456789012'  # Change this
PASSWORD = b'your-secure-password'  # Change this

def get_encryption_key():
    """Derive encryption key from password"""
    kdf = PBKDF2HMAC(
        algorithm=hashes.SHA256(),
        length=32,
        salt=SALT,
        iterations=100000,
    )
    key = base64.urlsafe_b64encode(kdf.derive(PASSWORD))
    return key

def encrypt_data(data):
    """Encrypt string data"""
    try:
        key = get_encryption_key()
        f = Fernet(key)
        return f.encrypt(data.encode())
    except Exception as e:
        print(f"Encryption error: {e}")
        return data.encode()

def decrypt_data(encrypted_data):
    """Decrypt data"""
    try:
        key = get_encryption_key()
        f = Fernet(key)
        return f.decrypt(encrypted_data).decode()
    except Exception as e:
        print(f"Decryption error: {e}")
        return None