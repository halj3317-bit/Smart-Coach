
DROP INDEX idx_heatmap_session;
DROP INDEX idx_heatmap_player;
DROP TABLE heatmap_data;
DROP TABLE team_sessions;
ALTER TABLE players DROP COLUMN position_y;
ALTER TABLE players DROP COLUMN position_x;
ALTER TABLE players DROP COLUMN imu_device_id;
ALTER TABLE players DROP COLUMN camera_id;
