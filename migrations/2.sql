
ALTER TABLE players ADD COLUMN camera_id TEXT;
ALTER TABLE players ADD COLUMN imu_device_id TEXT;
ALTER TABLE players ADD COLUMN position_x REAL;
ALTER TABLE players ADD COLUMN position_y REAL;

CREATE TABLE team_sessions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id TEXT NOT NULL,
  session_name TEXT NOT NULL,
  session_date DATE,
  duration_minutes INTEGER,
  notes TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE heatmap_data (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  player_id INTEGER NOT NULL,
  session_id INTEGER,
  user_id TEXT NOT NULL,
  position_x REAL NOT NULL,
  position_y REAL NOT NULL,
  timestamp_seconds INTEGER,
  intensity REAL DEFAULT 1.0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_heatmap_player ON heatmap_data(player_id);
CREATE INDEX idx_heatmap_session ON heatmap_data(session_id);
