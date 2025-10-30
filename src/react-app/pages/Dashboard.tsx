import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import Layout from "@/react-app/components/Layout";
import { Users, TrendingUp, Target, Brain, Plus, Activity } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import type { Player, PerformanceRecord } from "@/shared/types";

export default function Dashboard() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [stats, setStats] = useState({
    totalPlayers: 0,
    totalMatches: 0,
    recentInsights: 0,
    avgRating: 0
  });
  const [recentPlayers, setRecentPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchDashboardData();
    }
  }, [user, isPending, navigate]);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      
      // Fetch players
      const playersResponse = await fetch("/api/players");
      const players: Player[] = await playersResponse.json();
      
      // Fetch recent performance data for stats
      let totalMatches = 0;
      let totalRating = 0;
      let ratingCount = 0;
      
      for (const player of players.slice(0, 5)) {
        const perfResponse = await fetch(`/api/players/${player.id}/performance`);
        const performances: PerformanceRecord[] = await perfResponse.json();
        totalMatches += performances.length;
        
        performances.forEach(p => {
          if (p.match_rating) {
            totalRating += p.match_rating;
            ratingCount++;
          }
        });
      }

      setStats({
        totalPlayers: players.length,
        totalMatches,
        recentInsights: 0, // We'll update this when we fetch insights
        avgRating: ratingCount > 0 ? totalRating / ratingCount : 0
      });
      
      setRecentPlayers(players.slice(0, 5));
    } catch (error) {
      console.error("Failed to fetch dashboard data:", error);
    } finally {
      setLoading(false);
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
        {/* Welcome Section */}
        <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-2xl p-8 text-white">
          <h1 className="text-3xl font-bold mb-2">
            {t('dashboard.welcome')}, {user?.google_user_data.given_name || "Coach"}!
          </h1>
          <p className="text-green-100 text-lg">
            {t('dashboard.overview')}
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <StatCard
            icon={<Users className="w-6 h-6" />}
            title={t('dashboard.total_players')}
            value={stats.totalPlayers.toString()}
            color="blue"
          />
          <StatCard
            icon={<Target className="w-6 h-6" />}
            title={t('dashboard.recent_matches')}
            value={stats.totalMatches.toString()}
            color="green"
          />
          <StatCard
            icon={<TrendingUp className="w-6 h-6" />}
            title="Avg Rating"
            value={stats.avgRating > 0 ? stats.avgRating.toFixed(1) : "N/A"}
            color="purple"
          />
          <StatCard
            icon={<Brain className="w-6 h-6" />}
            title={t('dashboard.ai_insights')}
            value="Ready"
            color="orange"
          />
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('dashboard.quick_actions')}</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <ActionButton
              icon={<Plus className="w-5 h-5" />}
              title={t('dashboard.add_player')}
              description="Register a new player to your squad"
              onClick={() => navigate("/players")}
              color="green"
            />
            <ActionButton
              icon={<Target className="w-5 h-5" />}
              title={t('dashboard.add_match_data')}
              description="Add performance data from latest match"
              onClick={() => navigate("/players")}
              color="blue"
            />
            <ActionButton
              icon={<Brain className="w-5 h-5" />}
              title={t('dashboard.view_analytics')}
              description="Get AI insights on player performance"
              onClick={() => navigate("/players")}
              color="purple"
            />
          </div>
        </div>

        {/* Recent Players */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">{t('players.title')}</h2>
            <button
              onClick={() => navigate("/players")}
              className="text-green-600 hover:text-green-700 font-medium"
            >
              {t('dashboard.view_all')} {isRTL ? '←' : '→'}
            </button>
          </div>
          
          {recentPlayers.length === 0 ? (
            <div className="text-center py-12">
              <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">{t('players.no_players')}</h3>
              <p className="text-gray-500 mb-6">{t('players.no_players_desc')}</p>
              <button
                onClick={() => navigate("/players")}
                className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
              >
                {t('dashboard.add_player')}
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {recentPlayers.map((player) => (
                <PlayerCard
                  key={player.id}
                  player={player}
                  onClick={() => navigate(`/players/${player.id}`)}
                />
              ))}
            </div>
          )}
        </div>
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

function ActionButton({ icon, title, description, onClick, color }: {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick: () => void;
  color: string;
}) {
  const colorClasses = {
    green: "hover:bg-green-50 hover:border-green-200 text-green-600",
    blue: "hover:bg-blue-50 hover:border-blue-200 text-blue-600",
    purple: "hover:bg-purple-50 hover:border-purple-200 text-purple-600"
  };

  return (
    <button
      onClick={onClick}
      className={`p-6 border-2 border-gray-200 rounded-xl transition-all duration-200 text-left ${
        colorClasses[color as keyof typeof colorClasses]
      }`}
    >
      <div className="flex items-center space-x-3 mb-3">
        {icon}
        <h3 className="font-semibold">{title}</h3>
      </div>
      <p className="text-gray-600 text-sm">{description}</p>
    </button>
  );
}

function PlayerCard({ player, onClick }: {
  player: Player;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className="bg-gray-50 rounded-xl p-4 text-left hover:bg-gray-100 transition-colors"
    >
      <div className="flex items-center space-x-3">
        <div className="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold">
          {player.name.charAt(0)}
        </div>
        <div>
          <h3 className="font-semibold text-gray-900">{player.name}</h3>
          <p className="text-sm text-gray-500">
            {player.position || "Position not set"} 
            {player.jersey_number && ` • #${player.jersey_number}`}
          </p>
        </div>
      </div>
    </button>
  );
}
