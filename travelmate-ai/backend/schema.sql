-- Optional: run this if you want persistent chat history in MySQL.
-- The Flask backend also works without this (falls back to in-memory storage).

CREATE DATABASE IF NOT EXISTS travelmate;
USE travelmate;

CREATE TABLE IF NOT EXISTS chat_history (
    id INT AUTO_INCREMENT PRIMARY KEY,
    session_id VARCHAR(64) NOT NULL,
    role VARCHAR(16) NOT NULL,
    content TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_session_id ON chat_history (session_id);
