import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect, useState } from "react";
import Layout from "@/react-app/components/Layout";
import { Users, Plus, Trash2, Activity } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";
import type { Player } from "@/shared/types";

export default function Players() {
  const { user, isPending } = useAuth();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();
  const [players, setPlayers] = useState<Player[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);

  useEffect(() => {
    if (!isPending && !user) {
      navigate("/");
      return;
    }

    if (user) {
      fetchPlayers();
    }
  }, [user, isPending, navigate]);

  const fetchPlayers = async () => {
    try {
      setLoading(true);
      const response = await fetch("/api/players");
      const data = await response.json();
      setPlayers(data);
    } catch (error) {
      console.error("Failed to fetch players:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddPlayer = async (playerData: any) => {
    try {
      const response = await fetch("/api/players", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(playerData),
      });

      if (response.ok) {
        await fetchPlayers();
        setShowAddForm(false);
      }
    } catch (error) {
      console.error("Failed to add player:", error);
    }
  };

  const handleDeletePlayer = async (playerId: number) => {
    if (!confirm("Are you sure you want to remove this player?")) return;

    try {
      const response = await fetch(`/api/players/${playerId}`, {
        method: "DELETE",
      });

      if (response.ok) {
        await fetchPlayers();
      }
    } catch (error) {
      console.error("Failed to delete player:", error);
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
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('players.title')}</h1>
            <p className="text-gray-600 mt-2">Manage your squad and track individual performance</p>
          </div>
          <button
            onClick={() => setShowAddForm(true)}
            className={`bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors flex items-center space-x-2 ${isRTL ? 'flex-row-reverse space-x-reverse' : ''}`}
          >
            <Plus className="w-5 h-5" />
            <span>{t('players.add_player')}</span>
          </button>
        </div>

        {/* Players Grid */}
        {players.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-xl p-12 text-center">
            <Users className="w-16 h-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">{t('players.no_players')}</h3>
            <p className="text-gray-500 mb-6">{t('players.no_players_desc')}</p>
            <button
              onClick={() => setShowAddForm(true)}
              className="bg-green-600 text-white px-6 py-3 rounded-xl font-medium hover:bg-green-700 transition-colors"
            >
              {t('players.add_player')}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {players.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                onView={() => navigate(`/players/${player.id}`)}
                onDelete={() => handleDeletePlayer(player.id)}
              />
            ))}
          </div>
        )}

        {/* Add Player Modal */}
        {showAddForm && (
          <AddPlayerModal
            onClose={() => setShowAddForm(false)}
            onAdd={handleAddPlayer}
          />
        )}
      </div>
    </Layout>
  );
}

function PlayerCard({ player, onView, onDelete }: {
  player: Player;
  onView: () => void;
  onDelete: () => void;
}) {
  const { t } = useLanguage();
  return (
    <div className="bg-white rounded-2xl shadow-xl p-6 hover:shadow-2xl transition-all duration-300">
      <div className="flex items-center space-x-4 mb-4">
        <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
          {player.name.charAt(0)}
        </div>
        <div className="flex-1">
          <h3 className="text-xl font-bold text-gray-900">{player.name}</h3>
          <p className="text-gray-600">
            {player.position || "Position not set"}
            {player.jersey_number && ` • #${player.jersey_number}`}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6 text-sm">
        <div>
          <span className="text-gray-500">Age:</span>
          <p className="font-medium">{player.age || "N/A"}</p>
        </div>
        <div>
          <span className="text-gray-500">Height:</span>
          <p className="font-medium">{player.height_cm ? `${player.height_cm}cm` : "N/A"}</p>
        </div>
      </div>

      <div className="flex space-x-2">
        <button
          onClick={onView}
          className="flex-1 bg-green-600 text-white py-2 px-4 rounded-lg hover:bg-green-700 transition-colors text-sm font-medium"
        >
          {t('players.view_details')}
        </button>
        <button
          onClick={onDelete}
          className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}

function AddPlayerModal({ onClose, onAdd }: {
  onClose: () => void;
  onAdd: (data: any) => void;
}) {
  const { t } = useLanguage();
  const [formData, setFormData] = useState({
    name: "",
    position: "",
    age: "",
    height_cm: "",
    weight_kg: "",
    jersey_number: "",
    camera_id: "",
    imu_device_id: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const data = {
      name: formData.name,
      position: formData.position || undefined,
      age: formData.age ? parseInt(formData.age) : undefined,
      height_cm: formData.height_cm ? parseInt(formData.height_cm) : undefined,
      weight_kg: formData.weight_kg ? parseInt(formData.weight_kg) : undefined,
      jersey_number: formData.jersey_number ? parseInt(formData.jersey_number) : undefined,
      camera_id: formData.camera_id || undefined,
      imu_device_id: formData.imu_device_id || undefined,
    };

    onAdd(data);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4">
        <h2 className="text-2xl font-bold text-gray-900 mb-6">{t('players.add_player')}</h2>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('player.form.name')} *
            </label>
            <input
              type="text"
              required
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('player.form.position')}
            </label>
            <select
              value={formData.position}
              onChange={(e) => setFormData({ ...formData, position: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="">Select position</option>
              <option value="Goalkeeper">Goalkeeper</option>
              <option value="Defender">Defender</option>
              <option value="Midfielder">Midfielder</option>
              <option value="Forward">Forward</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('player.form.age')}
              </label>
              <input
                type="number"
                min="10"
                max="50"
                value={formData.age}
                onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('player.form.jersey_number')}
              </label>
              <input
                type="number"
                min="1"
                max="99"
                value={formData.jersey_number}
                onChange={(e) => setFormData({ ...formData, jersey_number: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('player.form.height')}
              </label>
              <input
                type="number"
                min="100"
                max="250"
                value={formData.height_cm}
                onChange={(e) => setFormData({ ...formData, height_cm: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {t('player.form.weight')}
              </label>
              <input
                type="number"
                min="30"
                max="200"
                value={formData.weight_kg}
                onChange={(e) => setFormData({ ...formData, weight_kg: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('player.form.camera_id')}
            </label>
            <input
              type="text"
              placeholder="e.g., CAM-001"
              value={formData.camera_id}
              onChange={(e) => setFormData({ ...formData, camera_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Unique identifier for player's camera device</p>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {t('player.form.imu_device_id')}
            </label>
            <input
              type="text"
              placeholder="e.g., IMU-001"
              value={formData.imu_device_id}
              onChange={(e) => setFormData({ ...formData, imu_device_id: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            />
            <p className="text-xs text-gray-500 mt-1">Unique identifier for player's IMU sensor</p>
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {t('player.form.cancel')}
            </button>
            <button
              type="submit"
              className="flex-1 px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
            >
              {t('player.form.save')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
