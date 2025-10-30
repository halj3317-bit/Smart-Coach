import { useAuth } from "@getmocha/users-service/react";
import { useNavigate, useParams } from "react-router";
import { useEffect, useState } from "react";
import Layout from "@/react-app/components/Layout";
import { Activity, Brain, Plus, TrendingUp, Target, Clock } from "lucide-react";
import type { Player, PerformanceRecord } from "@/shared/types";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from "recharts";

export default function PlayerDetail() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { id } = useParams<{ id: string }>();
  const [player, setPlayer] = useState<Player | null>(null);
  const [performances, setPerformances] = useState<PerformanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [showAddPerformance, setShowAddPerformance] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user && id) {
      fetchPlayerData();
    }
  }, [user, isPending, navigate, id]);

  const fetchPlayerData = async () => {
    if (!id) return;
    
    try {
      setLoading(true);
      
      // Fetch player details
      const playersResponse = await fetch("/api/players");
      const players: Player[] = await playersResponse.json();
      const currentPlayer = players.find(p => p.id === parseInt(id));
      
      if (!currentPlayer) {
        navigate("/players");
        return;
      }
      
      setPlayer(currentPlayer);
      
      // Fetch performance data
      const perfResponse = await fetch(`/api/players/${id}/performance`);
      const perfData = await perfResponse.json();
      setPerformances(perfData);
    } catch (error) {
      console.error("Failed to fetch player data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPerformance = async (data: any) => {
    try {
      const response = await fetch(`/api/players/${id}/performance`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      if (response.ok) {
        await fetchPlayerData();
        setShowAddPerformance(false);
      }
    } catch (error) {
      console.error("Failed to add performance:", error);
    }
  };

  const handleAnalyze = async () => {
    if (!id) return;
    
    try {
      setAnalyzing(true);
      const response = await fetch(`/api/players/${id}/analyze`, {
        method: "POST",
      });

      if (response.ok) {
        // Show success message or redirect to insights
        alert("Analysis complete! AI insights have been generated.");
      } else {
        const error = await response.json();
        alert(error.error || "Failed to generate analysis");
      }
    } catch (error) {
      console.error("Failed to analyze:", error);
      alert("Failed to generate analysis");
    } finally {
      setAnalyzing(false);
    }
  };

  if (isPending || loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center py-16">
          <div className="animate-spin">
            <Activity className="w-8 h-8 text-green-600" />
          </div>
        </div>
      </Layout>
    );
  }

  if (!player) {
    return (
      <Layout>
        <div className="text-center py-16">
          <h2 className="text-2xl font-bold text-gray-900">Player not found</h2>
        </div>
      </Layout>
    );
  }

  const chartData = performances.slice(0, 10).reverse().map((perf, index) => ({
    match: `Match ${index + 1}`,
    goals: perf.goals,
    assists: perf.assists,
    rating: perf.match_rating || 0,
  }));

  const avgStats = performances.length > 0 ? {
    goals: (performances.reduce((sum, p) => sum + p.goals, 0) / performances.length).toFixed(1),
    assists: (performances.reduce((sum, p) => sum + p.assists, 0) / performances.length).toFixed(1),
    rating: performances.filter(p => p.match_rating).length > 0 
      ? (performances.reduce((sum, p) => sum + (p.match_rating || 0), 0) / performances.filter(p => p.match_rating).length).toFixed(1)
      : "N/A",
    passAccuracy: performances.length > 0 
      ? ((performances.reduce((sum, p) => sum + p.passes_completed, 0) / performances.reduce((sum, p) => sum + p.passes_attempted, 0)) * 100).toFixed(1)
      : "N/A"
  } : null;

  return (
    <Layout>
      <div className="space-y-8">
        {/* Player Header */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white">
          <div className="flex items-center space-x-6">
            <div className="w-20 h-20 bg-white bg-opacity-20 rounded-full flex items-center justify-center text-3xl font-bold">
              {player.name.charAt(0)}
            </div>
            <div className="flex-1">
              <h1 className="text-3xl font-bold mb-2">{player.name}</h1>
              <div className="flex items-center space-x-6 text-green-100">
                <span>{player.position || "Position not set"}</span>
                {player.jersey_number && <span>#{player.jersey_number}</span>}
                {player.age && <span>{player.age} years old</span>}
              </div>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setShowAddPerformance(true)}
                className="bg-white bg-opacity-20 text-white px-6 py-3 rounded-xl font-medium hover:bg-opacity-30 transition-all flex items-center space-x-2"
              >
                <Plus className="w-5 h-5" />
                <span>Add Performance</span>
              </button>
              <button
                onClick={handleAnalyze}
                disabled={analyzing || performances.length === 0}
                className="bg-white text-green-600 px-6 py-3 rounded-xl font-medium hover:bg-gray-50 transition-all flex items-center space-x-2 disabled:opacity-50"
              >
                <Brain className={`w-5 h-5 ${analyzing ? 'animate-spin' : ''}`} />
                <span>{analyzing ? "Analyzing..." : "AI Analysis"}</span>
              </button>
            </div>
          </div>
        </div>

        {performances.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Target className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No performance data yet</h3>
            <p className="text-gray-500 mb-6">Start tracking by adding the first match performance</p>
            <button
              onClick={() => setShowAddPerformance(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              Add First Performance
            </button>
          </div>
        ) : (
          <>
            {/* Stats Overview */}
            {avgStats && (
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <StatCard title="Avg Goals" value={avgStats.goals} icon={<Target />} />
                <StatCard title="Avg Assists" value={avgStats.assists} icon={<TrendingUp />} />
                <StatCard title="Avg Rating" value={avgStats.rating} icon={<Activity />} />
                <StatCard title="Pass Accuracy" value={`${avgStats.passAccuracy}%`} icon={<Clock />} />
              </div>
            )}

            {/* Performance Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Goals & Assists Trend</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="match" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="goals" stroke="#10b981" strokeWidth={2} />
                    <Line type="monotone" dataKey="assists" stroke="#3b82f6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white rounded-2xl shadow-xl p-6">
                <h3 className="text-xl font-bold text-gray-900 mb-6">Match Ratings</h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="match" />
                    <YAxis domain={[0, 10]} />
                    <Tooltip />
                    <Bar dataKey="rating" fill="#10b981" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Recent Performances */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h3 className="text-2xl font-bold text-gray-900 mb-6">Recent Performances</h3>
              <div className="space-y-4">
                {performances.slice(0, 5).map((perf) => (
                  <PerformanceCard key={perf.id} performance={perf} />
                ))}
              </div>
            </div>
          </>
        )}

        {/* Add Performance Modal */}
        {showAddPerformance && (
          <AddPerformanceModal
            onClose={() => setShowAddPerformance(false)}
            onAdd={handleAddPerformance}
          />
        )}
      </div>
    </Layout>
  );
}

function StatCard({ title, value, icon }: {
  title: string;
  value: string;
  icon: React.ReactNode;
}) {
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className="flex items-center space-x-4">
        <div className="text-green-600">{icon}</div>
        <div>
          <div className="text-2xl font-bold text-gray-900">{value}</div>
          <div className="text-gray-600">{title}</div>
        </div>
      </div>
    </div>
  );
}

function PerformanceCard({ performance }: { performance: PerformanceRecord }) {
  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h4 className="font-semibold text-gray-900">
            vs {performance.opponent || "Unknown"}
          </h4>
          <p className="text-sm text-gray-500">{performance.match_date || "No date"}</p>
        </div>
        {performance.match_rating && (
          <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            {performance.match_rating}/10
          </div>
        )}
      </div>
      
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
        <div>
          <span className="text-gray-500">Goals:</span>
          <p className="font-medium">{performance.goals}</p>
        </div>
        <div>
          <span className="text-gray-500">Assists:</span>
          <p className="font-medium">{performance.assists}</p>
        </div>
        <div>
          <span className="text-gray-500">Shots:</span>
          <p className="font-medium">{performance.shots} ({performance.shots_on_target} on target)</p>
        </div>
        <div>
          <span className="text-gray-500">Minutes:</span>
          <p className="font-medium">{performance.minutes_played}'</p>
        </div>
      </div>
    </div>
  );
}

function AddPerformanceModal({ onClose, onAdd }: {
  onClose: () => void;
  onAdd: (data: any) => void;
}) {
  const [formData, setFormData] = useState({
    opponent: "",
    match_date: "",
    goals: 0,
    assists: 0,
    shots: 0,
    shots_on_target: 0,
    passes_completed: 0,
    passes_attempted: 0,
    minutes_played: 90,
    match_rating: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      ...formData,
      match_rating: formData.match_rating ? parseFloat(formData.match_rating) : undefined,
    };

    onAdd(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">Add Match Performance</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Opponent
              </label>
              <input
                type="text"
                value={formData.opponent}
                onChange={(e) => setFormData({ ...formData, opponent: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Match Date
              </label>
              <input
                type="date"
                value={formData.match_date}
                onChange={(e) => setFormData({ ...formData, match_date: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Goals</label>
              <input
                type="number"
                min="0"
                value={formData.goals}
                onChange={(e) => setFormData({ ...formData, goals: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Assists</label>
              <input
                type="number"
                min="0"
                value={formData.assists}
                onChange={(e) => setFormData({ ...formData, assists: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shots</label>
              <input
                type="number"
                min="0"
                value={formData.shots}
                onChange={(e) => setFormData({ ...formData, shots: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Shots on Target</label>
              <input
                type="number"
                min="0"
                value={formData.shots_on_target}
                onChange={(e) => setFormData({ ...formData, shots_on_target: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Passes Completed</label>
              <input
                type="number"
                min="0"
                value={formData.passes_completed}
                onChange={(e) => setFormData({ ...formData, passes_completed: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Passes Attempted</label>
              <input
                type="number"
                min="0"
                value={formData.passes_attempted}
                onChange={(e) => setFormData({ ...formData, passes_attempted: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Minutes Played</label>
              <input
                type="number"
                min="0"
                max="120"
                value={formData.minutes_played}
                onChange={(e) => setFormData({ ...formData, minutes_played: parseInt(e.target.value) || 0 })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Match Rating (1-10)
            </label>
            <input
              type="number"
              min="1"
              max="10"
              step="0.1"
              value={formData.match_rating}
              onChange={(e) => setFormData({ ...formData, match_rating: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              Add Performance
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
