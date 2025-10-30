import z from "zod";

export const PlayerSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  name: z.string(),
  position: z.string().optional(),
  age: z.number().optional(),
  height_cm: z.number().optional(),
  weight_kg: z.number().optional(),
  jersey_number: z.number().optional(),
  camera_id: z.string().optional(),
  imu_device_id: z.string().optional(),
  position_x: z.number().optional(),
  position_y: z.number().optional(),
  is_active: z.boolean().default(true),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreatePlayerSchema = z.object({
  name: z.string().min(1, "Name is required"),
  position: z.string().optional(),
  age: z.number().min(10).max(50).optional(),
  height_cm: z.number().min(100).max(250).optional(),
  weight_kg: z.number().min(30).max(200).optional(),
  jersey_number: z.number().min(1).max(99).optional(),
  camera_id: z.string().optional(),
  imu_device_id: z.string().optional(),
});

export const PerformanceRecordSchema = z.object({
  id: z.number(),
  player_id: z.number(),
  user_id: z.string(),
  match_date: z.string().optional(),
  opponent: z.string().optional(),
  goals: z.number().default(0),
  assists: z.number().default(0),
  shots: z.number().default(0),
  shots_on_target: z.number().default(0),
  passes_completed: z.number().default(0),
  passes_attempted: z.number().default(0),
  distance_covered_km: z.number().default(0),
  minutes_played: z.number().default(0),
  yellow_cards: z.number().default(0),
  red_cards: z.number().default(0),
  tackles_won: z.number().default(0),
  tackles_attempted: z.number().default(0),
  fouls_committed: z.number().default(0),
  fouls_suffered: z.number().default(0),
  match_rating: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const CreatePerformanceRecordSchema = z.object({
  player_id: z.number(),
  match_date: z.string().optional(),
  opponent: z.string().optional(),
  goals: z.number().min(0).default(0),
  assists: z.number().min(0).default(0),
  shots: z.number().min(0).default(0),
  shots_on_target: z.number().min(0).default(0),
  passes_completed: z.number().min(0).default(0),
  passes_attempted: z.number().min(0).default(0),
  distance_covered_km: z.number().min(0).default(0),
  minutes_played: z.number().min(0).max(120).default(0),
  yellow_cards: z.number().min(0).default(0),
  red_cards: z.number().min(0).default(0),
  tackles_won: z.number().min(0).default(0),
  tackles_attempted: z.number().min(0).default(0),
  fouls_committed: z.number().min(0).default(0),
  fouls_suffered: z.number().min(0).default(0),
  match_rating: z.number().min(1).max(10).optional(),
  notes: z.string().optional(),
});

export const AIInsightSchema = z.object({
  id: z.number(),
  player_id: z.number(),
  user_id: z.string(),
  insight_type: z.string(),
  title: z.string(),
  content: z.string(),
  priority: z.enum(['low', 'medium', 'high']).default('medium'),
  is_read: z.boolean().default(false),
  created_at: z.string(),
  updated_at: z.string(),
});

export const TeamSessionSchema = z.object({
  id: z.number(),
  user_id: z.string(),
  session_name: z.string(),
  session_date: z.string().optional(),
  duration_minutes: z.number().optional(),
  notes: z.string().optional(),
  created_at: z.string(),
  updated_at: z.string(),
});

export const HeatmapDataSchema = z.object({
  id: z.number(),
  player_id: z.number(),
  session_id: z.number().optional(),
  user_id: z.string(),
  position_x: z.number(),
  position_y: z.number(),
  timestamp_seconds: z.number().optional(),
  intensity: z.number().default(1.0),
  created_at: z.string(),
});

export type Player = z.infer<typeof PlayerSchema>;
export type CreatePlayer = z.infer<typeof CreatePlayerSchema>;
export type PerformanceRecord = z.infer<typeof PerformanceRecordSchema>;
export type CreatePerformanceRecord = z.infer<typeof CreatePerformanceRecordSchema>;
export type AIInsight = z.infer<typeof AIInsightSchema>;
export type TeamSession = z.infer<typeof TeamSessionSchema>;
export type HeatmapData = z.infer<typeof HeatmapDataSchema>;
