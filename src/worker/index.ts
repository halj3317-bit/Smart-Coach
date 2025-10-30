import { Hono } from "hono";
import { cors } from "hono/cors";
import { 
  getOAuthRedirectUrl, 
  exchangeCodeForSessionToken, 
  authMiddleware, 
  deleteSession, 
  MOCHA_SESSION_TOKEN_COOKIE_NAME 
} from "@getmocha/users-service/backend";
import { getCookie, setCookie } from "hono/cookie";
import OpenAI from "openai";
import { 
  CreatePlayerSchema, 
  CreatePerformanceRecordSchema
} from "@/shared/types";

const app = new Hono<{ Bindings: Env }>();

app.use("*", cors());

// Auth endpoints
app.get('/api/oauth/google/redirect_url', async (c) => {
  const redirectUrl = await getOAuthRedirectUrl('google', {
    apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
    apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
  });

  return c.json({ redirectUrl }, 200);
});

app.post("/api/sessions", async (c) => {
  const body = await c.req.json();

  if (!body.code) {
    return c.json({ error: "No authorization code provided" }, 400);
  }

  const sessionToken = await exchangeCodeForSessionToken(body.code, {
    apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
    apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
  });

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, sessionToken, {
    httpOnly: true,
    path: "/",
    sameSite: "none",
    secure: true,
    maxAge: 60 * 24 * 60 * 60, // 60 days
  });

  return c.json({ success: true }, 200);
});

app.get("/api/users/me", authMiddleware, async (c) => {
  return c.json(c.get("user"));
});

app.get('/api/logout', async (c) => {
  const sessionToken = getCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME);

  if (typeof sessionToken === 'string') {
    await deleteSession(sessionToken, {
      apiUrl: (c.env as any).MOCHA_USERS_SERVICE_API_URL,
      apiKey: (c.env as any).MOCHA_USERS_SERVICE_API_KEY,
    });
  }

  setCookie(c, MOCHA_SESSION_TOKEN_COOKIE_NAME, '', {
    httpOnly: true,
    path: '/',
    sameSite: 'none',
    secure: true,
    maxAge: 0,
  });

  return c.json({ success: true }, 200);
});

// Players endpoints
app.get("/api/players", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  const { results } = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ? AND is_active = 1 ORDER BY name ASC"
  ).bind(user.id).all();

  return c.json(results);
});

app.post("/api/players", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const body = await c.req.json();
  
  const validation = CreatePlayerSchema.safeParse(body);
  if (!validation.success) {
    return c.json({ error: "Invalid player data", details: validation.error.errors }, 400);
  }

  const data = validation.data;
  const now = new Date().toISOString();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO players (user_id, name, position, age, height_cm, weight_kg, jersey_number, camera_id, imu_device_id, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    user.id,
    data.name,
    data.position || null,
    data.age || null,
    data.height_cm || null,
    data.weight_kg || null,
    data.jersey_number || null,
    data.camera_id || null,
    data.imu_device_id || null,
    now,
    now
  ).run();

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(player, 201);
});

app.put("/api/players/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = c.req.param('id');
  const body = await c.req.json();
  
  const validation = CreatePlayerSchema.safeParse(body);
  if (!validation.success) {
    return c.json({ error: "Invalid player data", details: validation.error.errors }, 400);
  }

  const data = validation.data;
  const now = new Date().toISOString();
  
  const result = await c.env.DB.prepare(`
    UPDATE players 
    SET name = ?, position = ?, age = ?, height_cm = ?, weight_kg = ?, jersey_number = ?, camera_id = ?, imu_device_id = ?, updated_at = ?
    WHERE id = ? AND user_id = ?
  `).bind(
    data.name,
    data.position || null,
    data.age || null,
    data.height_cm || null,
    data.weight_kg || null,
    data.jersey_number || null,
    data.camera_id || null,
    data.imu_device_id || null,
    now,
    playerId,
    user.id
  ).run();

  if (result.meta?.changes === 0) {
    return c.json({ error: "Player not found" }, 404);
  }

  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE id = ? AND user_id = ?"
  ).bind(playerId, user.id).first();

  return c.json(player);
});

app.delete("/api/players/:id", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = c.req.param('id');
  
  const result = await c.env.DB.prepare(
    "UPDATE players SET is_active = 0, updated_at = ? WHERE id = ? AND user_id = ?"
  ).bind(new Date().toISOString(), playerId, user.id).run();

  if (result.meta?.changes === 0) {
    return c.json({ error: "Player not found" }, 404);
  }

  return c.json({ success: true });
});

// Performance records endpoints
app.get("/api/players/:id/performance", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT pr.* FROM performance_records pr
    JOIN players p ON pr.player_id = p.id
    WHERE pr.player_id = ? AND pr.user_id = ? AND p.user_id = ?
    ORDER BY pr.match_date DESC, pr.created_at DESC
  `).bind(playerId, user.id, user.id).all();

  return c.json(results);
});

app.post("/api/players/:id/performance", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = parseInt(c.req.param('id'));
  const body = await c.req.json();
  
  const validation = CreatePerformanceRecordSchema.safeParse({
    ...body,
    player_id: playerId
  });
  
  if (!validation.success) {
    return c.json({ error: "Invalid performance data", details: validation.error.errors }, 400);
  }

  // Verify player belongs to user
  const player = await c.env.DB.prepare(
    "SELECT id FROM players WHERE id = ? AND user_id = ? AND is_active = 1"
  ).bind(playerId, user.id).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  const data = validation.data;
  const now = new Date().toISOString();
  
  const result = await c.env.DB.prepare(`
    INSERT INTO performance_records (
      player_id, user_id, match_date, opponent, goals, assists, shots, shots_on_target,
      passes_completed, passes_attempted, distance_covered_km, minutes_played,
      yellow_cards, red_cards, tackles_won, tackles_attempted, fouls_committed,
      fouls_suffered, match_rating, notes, created_at, updated_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    data.player_id,
    user.id,
    data.match_date || null,
    data.opponent || null,
    data.goals,
    data.assists,
    data.shots,
    data.shots_on_target,
    data.passes_completed,
    data.passes_attempted,
    data.distance_covered_km,
    data.minutes_played,
    data.yellow_cards,
    data.red_cards,
    data.tackles_won,
    data.tackles_attempted,
    data.fouls_committed,
    data.fouls_suffered,
    data.match_rating || null,
    data.notes || null,
    now,
    now
  ).run();

  const record = await c.env.DB.prepare(
    "SELECT * FROM performance_records WHERE id = ?"
  ).bind(result.meta.last_row_id).first();

  return c.json(record, 201);
});

// AI Analysis endpoint
app.post("/api/players/:id/analyze", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = parseInt(c.req.param('id'));
  
  // Verify player belongs to user
  const player = await c.env.DB.prepare(
    "SELECT * FROM players WHERE id = ? AND user_id = ? AND is_active = 1"
  ).bind(playerId, user.id).first();

  if (!player) {
    return c.json({ error: "Player not found" }, 404);
  }

  // Get recent performance data
  const { results: performances } = await c.env.DB.prepare(`
    SELECT * FROM performance_records 
    WHERE player_id = ? AND user_id = ?
    ORDER BY match_date DESC, created_at DESC
    LIMIT 10
  `).bind(playerId, user.id).all();

  if (performances.length === 0) {
    return c.json({ error: "No performance data available for analysis" }, 400);
  }

  try {
    const openai = new OpenAI({
      apiKey: (c.env as any).OPENAI_API_KEY,
    });

    const analysisPrompt = `
As a professional football coach and performance analyst, analyze the following player data and provide actionable insights:

Player: ${player.name}
Position: ${player.position || 'Unknown'}
Age: ${player.age || 'Unknown'}

Recent Performance Data:
${performances.map(p => `
Match vs ${p.opponent || 'Unknown'} (${p.match_date || 'No date'}):
- Goals: ${p.goals}, Assists: ${p.assists}
- Shots: ${p.shots} (${p.shots_on_target} on target)
- Passes: ${p.passes_completed}/${p.passes_attempted}
- Distance: ${p.distance_covered_km}km in ${p.minutes_played} minutes
- Tackles: ${p.tackles_won}/${p.tackles_attempted}
- Fouls: ${p.fouls_committed} committed, ${p.fouls_suffered} suffered
- Cards: ${p.yellow_cards} yellow, ${p.red_cards} red
- Rating: ${p.match_rating || 'N/A'}/10
- Notes: ${p.notes || 'None'}
`).join('\n')}

Please provide 3-4 specific insights covering:
1. Performance trends and patterns
2. Areas for improvement with specific recommendations
3. Strengths to build upon
4. Tactical suggestions based on position and performance

Format each insight as: {"type": "performance|improvement|strength|tactical", "title": "Brief Title", "content": "Detailed analysis and recommendations", "priority": "low|medium|high"}

Return only a JSON array of insights.`;

    const response = await openai.responses.create({
      model: "gpt-5-mini",
      input: [
        {
          role: "system",
          content: "You are an expert football coach and performance analyst. Provide detailed, actionable insights based on player performance data."
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
    });

    let aiResponse = 'Analysis failed';
    if (response.output && response.output.length > 0) {
      const firstOutput = response.output[0];
      if (firstOutput && 'content' in firstOutput && firstOutput.content && firstOutput.content.length > 0) {
        const firstContent = firstOutput.content[0];
        if (firstContent && 'text' in firstContent) {
          aiResponse = firstContent.text;
        }
      }
    }
    let insights;
    
    try {
      insights = JSON.parse(aiResponse);
    } catch (e) {
      // Fallback if AI doesn't return valid JSON
      insights = [{
        type: "performance",
        title: "Analysis Generated",
        content: aiResponse,
        priority: "medium"
      }];
    }

    // Store insights in database
    const now = new Date().toISOString();
    const savedInsights = [];
    
    for (const insight of insights) {
      const result = await c.env.DB.prepare(`
        INSERT INTO ai_insights (player_id, user_id, insight_type, title, content, priority, created_at, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        playerId,
        user.id,
        insight.type,
        insight.title,
        insight.content,
        insight.priority,
        now,
        now
      ).run();

      const savedInsight = await c.env.DB.prepare(
        "SELECT * FROM ai_insights WHERE id = ?"
      ).bind(result.meta.last_row_id).first();
      
      savedInsights.push(savedInsight);
    }

    return c.json(savedInsights);
  } catch (error) {
    console.error('AI Analysis error:', error);
    return c.json({ error: "Failed to generate analysis" }, 500);
  }
});

// Get AI insights for a player
app.get("/api/players/:id/insights", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  const playerId = c.req.param('id');
  
  const { results } = await c.env.DB.prepare(`
    SELECT ai.* FROM ai_insights ai
    JOIN players p ON ai.player_id = p.id
    WHERE ai.player_id = ? AND ai.user_id = ? AND p.user_id = ?
    ORDER BY ai.created_at DESC
  `).bind(playerId, user.id, user.id).all();

  return c.json(results);
});

// Team analytics endpoints
app.get("/api/team/stats", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  // Get all players
  const { results: players } = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ? AND is_active = 1"
  ).bind(user.id).all();

  // Get all performance records
  const { results: performances } = await c.env.DB.prepare(
    "SELECT * FROM performance_records WHERE user_id = ?"
  ).bind(user.id).all();

  // Calculate team statistics
  const stats = {
    totalPlayers: players.length,
    totalMatches: new Set(performances.map((p: any) => `${p.match_date}-${p.opponent}`)).size,
    totalGoals: performances.reduce((sum: number, p: any) => sum + (p.goals || 0), 0),
    totalAssists: performances.reduce((sum: number, p: any) => sum + (p.assists || 0), 0),
    avgPassAccuracy: performances.length > 0
      ? ((performances.reduce((sum: number, p: any) => sum + (p.passes_completed || 0), 0) / 
          performances.reduce((sum: number, p: any) => sum + (p.passes_attempted || 0), 0)) * 100)
      : 0,
    topScorer: null as any,
    topAssister: null as any,
  };

  // Find top scorer and assister
  const playerGoals = new Map<number, number>();
  const playerAssists = new Map<number, number>();
  
  performances.forEach((p: any) => {
    playerGoals.set(p.player_id, (playerGoals.get(p.player_id) || 0) + (p.goals || 0));
    playerAssists.set(p.player_id, (playerAssists.get(p.player_id) || 0) + (p.assists || 0));
  });

  const topScorerId = [...playerGoals.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
  const topAssisterId = [...playerAssists.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];

  if (topScorerId) {
    const player = players.find((p: any) => p.id === topScorerId);
    stats.topScorer = { name: player?.name, goals: playerGoals.get(topScorerId) };
  }

  if (topAssisterId) {
    const player = players.find((p: any) => p.id === topAssisterId);
    stats.topAssister = { name: player?.name, assists: playerAssists.get(topAssisterId) };
  }

  return c.json(stats);
});

// Generate heatmap data for team
app.post("/api/team/heatmap/generate", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  // Get all active players
  const { results: players } = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ? AND is_active = 1"
  ).bind(user.id).all();

  if (players.length === 0) {
    return c.json({ error: "No players found" }, 400);
  }

  // Generate sample heatmap data based on player positions
  const now = new Date().toISOString();
  const positionMap: { [key: string]: Array<[number, number]> } = {
    'Goalkeeper': [[0.5, 0.1]],
    'Defender': [[0.2, 0.3], [0.5, 0.3], [0.8, 0.3]],
    'Midfielder': [[0.3, 0.5], [0.5, 0.5], [0.7, 0.5]],
    'Forward': [[0.3, 0.8], [0.7, 0.8]],
  };

  for (const player of players as any[]) {
    const positions = positionMap[player.position || 'Midfielder'] || [[0.5, 0.5]];
    const basePosition = positions[Math.floor(Math.random() * positions.length)];
    
    // Generate multiple heatmap points around base position
    for (let i = 0; i < 20; i++) {
      const offsetX = (Math.random() - 0.5) * 0.2;
      const offsetY = (Math.random() - 0.5) * 0.2;
      const x = Math.max(0, Math.min(1, basePosition[0] + offsetX));
      const y = Math.max(0, Math.min(1, basePosition[1] + offsetY));
      const intensity = 0.5 + Math.random() * 0.5;
      
      await c.env.DB.prepare(`
        INSERT INTO heatmap_data (player_id, user_id, position_x, position_y, intensity, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).bind(player.id, user.id, x, y, intensity, now).run();
    }
  }

  return c.json({ success: true, message: "Heatmap data generated" });
});

// Get heatmap data
app.get("/api/team/heatmap", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  const { results } = await c.env.DB.prepare(`
    SELECT h.*, p.name as player_name, p.position, p.jersey_number
    FROM heatmap_data h
    JOIN players p ON h.player_id = p.id
    WHERE h.user_id = ? AND p.is_active = 1
    ORDER BY h.created_at DESC
    LIMIT 1000
  `).bind(user.id).all();

  return c.json(results);
});

// Export performance data
app.get("/api/export/players", authMiddleware, async (c) => {
  const user = c.get("user");
  if (!user) return c.json({ error: "Unauthorized" }, 401);
  
  const { results: players } = await c.env.DB.prepare(
    "SELECT * FROM players WHERE user_id = ? AND is_active = 1 ORDER BY name ASC"
  ).bind(user.id).all();

  const exportData = [];
  
  for (const player of players as any[]) {
    const { results: performances } = await c.env.DB.prepare(
      "SELECT * FROM performance_records WHERE player_id = ? AND user_id = ? ORDER BY match_date DESC"
    ).bind(player.id, user.id).all();

    exportData.push({
      player,
      performances,
      stats: {
        totalMatches: performances.length,
        totalGoals: performances.reduce((sum: number, p: any) => sum + (p.goals || 0), 0),
        totalAssists: performances.reduce((sum: number, p: any) => sum + (p.assists || 0), 0),
        avgRating: performances.filter((p: any) => p.match_rating).length > 0
          ? performances.reduce((sum: number, p: any) => sum + (p.match_rating || 0), 0) / performances.filter((p: any) => p.match_rating).length
          : null,
      }
    });
  }

  return c.json(exportData);
});

export default app;
