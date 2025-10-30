import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import Layout from "@/react-app/components/Layout";
import { Activity, Users, TrendingUp, Target, Download, Map } from "lucide-react";

export default function TeamAnalytics() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<any>(null);
  const [heatmapData, setHeatmapData] = useState<any[]>([]);
  const [generatingHeatmap, setGeneratingHeatmap] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchTeamData();
    }
  }, [user, isPending, navigate]);

  const fetchTeamData = async () => {
    try {
      setLoading(true);
      
      const statsResponse = await fetch("/api/team/stats");
      const statsData = await statsResponse.json();
      setStats(statsData);

      const heatmapResponse = await fetch("/api/team/heatmap");
      const heatmapDataResult = await heatmapResponse.json();
      setHeatmapData(heatmapDataResult);
    } catch (error) {
      console.error("Failed to fetch team data:", error);
    } finally {
      setLoading(false);
    }
  };

  const generateHeatmap = async () => {
    try {
      setGeneratingHeatmap(true);
      const response = await fetch("/api/team/heatmap/generate", {
        method: "POST",
      });

      if (response.ok) {
        await fetchTeamData();
      }
    } catch (error) {
      console.error("Failed to generate heatmap:", error);
    } finally {
      setGeneratingHeatmap(false);
    }
  };

  const exportData = async () => {
    try {
      const response = await fetch("/api/export/players");
      const data = await response.json();
      
      const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `team-export-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to export data:", error);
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

  return (
    <Layout>
      <div className="space-y-8">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-8 text-white">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold mb-2">Team Analytics</h1>
              <p className="text-purple-100 text-lg">
                Comprehensive performance analysis and insights for your entire squad
              </p>
            </div>
            <button
              onClick={exportData}
              className="bg-white bg-opacity-20 text-white px-6 py-3 rounded-xl font-medium hover:bg-opacity-30 transition-all flex items-center space-x-2"
            >
              <Download className="w-5 h-5" />
              <span>Export Data</span>
            </button>
          </div>
        </div>

        {/* Team Stats */}
        {stats && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <StatCard
              icon={<Users className="w-6 h-6" />}
              title="Total Players"
              value={stats.totalPlayers.toString()}
              color="blue"
            />
            <StatCard
              icon={<Target className="w-6 h-6" />}
              title="Team Goals"
              value={stats.totalGoals.toString()}
              color="green"
            />
            <StatCard
              icon={<TrendingUp className="w-6 h-6" />}
              title="Team Assists"
              value={stats.totalAssists.toString()}
              color="purple"
            />
            <StatCard
              icon={<Activity className="w-6 h-6" />}
              title="Pass Accuracy"
              value={`${stats.avgPassAccuracy.toFixed(1)}%`}
              color="orange"
            />
          </div>
        )}

        {/* Top Performers */}
        {stats && (stats.topScorer || stats.topAssister) && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Top Performers</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {stats.topScorer && (
                <div className="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-6 border border-green-200">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-600 rounded-full p-3">
                      <Target className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Top Scorer</p>
                      <h3 className="text-xl font-bold text-gray-900">{stats.topScorer.name}</h3>
                      <p className="text-green-600 font-semibold">{stats.topScorer.goals} goals</p>
                    </div>
                  </div>
                </div>
              )}
              
              {stats.topAssister && (
                <div className="bg-gradient-to-r from-blue-50 to-cyan-50 rounded-xl p-6 border border-blue-200">
                  <div className="flex items-center space-x-4">
                    <div className="bg-blue-600 rounded-full p-3">
                      <TrendingUp className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <p className="text-sm text-gray-600">Top Assister</p>
                      <h3 className="text-xl font-bold text-gray-900">{stats.topAssister.name}</h3>
                      <p className="text-blue-600 font-semibold">{stats.topAssister.assists} assists</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Heatmap Section */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Team Field Coverage</h2>
              <p className="text-gray-600">Visualize player positioning and movement patterns</p>
            </div>
            <button
              onClick={generateHeatmap}
              disabled={generatingHeatmap}
              className="bg-purple-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-purple-700 transition-colors flex items-center space-x-2 disabled:opacity-50"
            >
              <Map className={`w-5 h-5 ${generatingHeatmap ? 'animate-spin' : ''}`} />
              <span>{generatingHeatmap ? "Generating..." : "Generate Heatmap"}</span>
            </button>
          </div>

          {heatmapData.length === 0 ? (
            <div className="text-center py-12">
              <Map className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No heatmap data yet</h3>
              <p className="text-gray-500 mb-6">Generate heatmap data to visualize team coverage</p>
            </div>
          ) : (
            <div className="relative">
              <FieldHeatmap data={heatmapData} />
            </div>
          )}
        </div>

        {/* Player Comparison Grid */}
        {stats && stats.totalPlayers > 0 && (
          <div className="bg-white rounded-2xl shadow-xl p-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Player Comparison</h2>
            <p className="text-gray-600 mb-4">
              View individual player statistics in the Players section
            </p>
            <button
              onClick={() => navigate("/players")}
              className="text-purple-600 hover:text-purple-700 font-medium"
            >
              Go to Players →
            </button>
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ icon, title, value, color }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  color: string;
}) {
  const colorClasses = {
    blue: "from-blue-500 to-cyan-500",
    green: "from-green-500 to-emerald-500",
    purple: "from-purple-500 to-pink-500",
    orange: "from-orange-500 to-red-500"
  };

  return (
    <div className="bg-white rounded-2xl shadow-xl p-6">
      <div className={`bg-gradient-to-r ${colorClasses[color as keyof typeof colorClasses]} w-12 h-12 rounded-xl flex items-center justify-center text-white mb-4`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <div className="text-gray-600">{title}</div>
    </div>
  );
}

function FieldHeatmap({ data }: { data: any[] }) {
  // Group data by position to create intensity map
  const playerGroups: Record<string, any[]> = {};
  
  data.forEach((point: any) => {
    const key = `${point.player_id}`;
    if (!playerGroups[key]) {
      playerGroups[key] = [];
    }
    playerGroups[key].push(point);
  });

  return (
    <div className="relative w-full bg-green-600 rounded-xl overflow-hidden" style={{ paddingBottom: "66.67%" }}>
      <div className="absolute inset-0">
        {/* Field markings */}
        <svg className="absolute inset-0 w-full h-full" viewBox="0 0 100 66.67">
          {/* Field outline */}
          <rect x="2" y="2" width="96" height="62.67" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
          {/* Center line */}
          <line x1="50" y1="2" x2="50" y2="64.67" stroke="white" strokeWidth="0.3" opacity="0.5" />
          {/* Center circle */}
          <circle cx="50" cy="33.335" r="9" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
          {/* Penalty areas */}
          <rect x="2" y="18.335" width="16" height="30" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
          <rect x="82" y="18.335" width="16" height="30" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
          {/* Goal areas */}
          <rect x="2" y="24.335" width="5.5" height="18" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
          <rect x="92.5" y="24.335" width="5.5" height="18" fill="none" stroke="white" strokeWidth="0.3" opacity="0.5" />
        </svg>

        {/* Heatmap points */}
        {data.map((point, index) => (
          <div
            key={index}
            className="absolute rounded-full"
            style={{
              left: `${point.position_x * 100}%`,
              top: `${point.position_y * 100}%`,
              width: "30px",
              height: "30px",
              transform: "translate(-50%, -50%)",
              backgroundColor: `rgba(255, 255, 0, ${point.intensity * 0.3})`,
              boxShadow: `0 0 20px rgba(255, 255, 0, ${point.intensity * 0.5})`,
            }}
          />
        ))}

        {/* Player labels */}
        {Object.entries(playerGroups).map(([playerId, points]: [string, any[]]) => {
          const avgX = points.reduce((sum: number, p: any) => sum + p.position_x, 0) / points.length;
          const avgY = points.reduce((sum: number, p: any) => sum + p.position_y, 0) / points.length;
          const player = points[0];
          
          return (
            <div
              key={playerId}
              className="absolute text-white font-bold text-xs bg-black bg-opacity-60 px-2 py-1 rounded"
              style={{
                left: `${avgX * 100}%`,
                top: `${avgY * 100}%`,
                transform: "translate(-50%, -50%)",
              }}
            >
              {player.jersey_number || player.player_name}
            </div>
          );
        })}
      </div>
    </div>
  );
}
