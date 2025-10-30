import { useAuth } from "@getmocha/users-service/react";
import { useNavigate } from "react-router";
import { useEffect } from "react";
import { Activity, BarChart3, Brain, Target, Users, Zap } from "lucide-react";
import { useLanguage } from "../contexts/LanguageContext";

export default function Home() {
  const { user, isPending, redirectToLogin } = useAuth();
  const navigate = useNavigate();
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    if (!isPending && user) {
      navigate("/dashboard");
    }
  }, [user, isPending, navigate]);

  if (isPending) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 flex items-center justify-center">
        <div className="animate-pulse text-green-600">
          <Activity className="w-12 h-12" />
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br from-green-50 via-blue-50 to-emerald-50 ${isRTL ? 'rtl' : 'ltr'}`}>
      {/* Hero Section */}
      <div className="container mx-auto px-6 py-16">
        <div className="text-center mb-16">
          <div className="flex justify-center mb-8">
            <div className="relative">
              <div className="absolute inset-0 bg-green-600 rounded-full blur-xl opacity-20 animate-pulse"></div>
              <div className="relative bg-white rounded-full p-6 shadow-2xl">
                <Activity className="w-16 h-16 text-green-600" />
              </div>
            </div>
          </div>
          
          <h1 className="text-6xl font-bold text-gray-900 mb-6">
            {t('home.hero.title').includes('المدرب') ? (
              t('home.hero.title')
            ) : (
              <>Smart<span className="text-green-600">Coach</span></>
            )}
          </h1>
          
          <p className="text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
            {t('home.hero.subtitle')}
          </p>
          
          <button
            onClick={redirectToLogin}
            className="bg-gradient-to-r from-green-600 to-emerald-600 text-white px-8 py-4 rounded-xl text-lg font-semibold hover:from-green-700 hover:to-emerald-700 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
          >
            {t('home.hero.cta')}
          </button>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <FeatureCard
            icon={<Users className="w-8 h-8" />}
            title={t('home.features.player_management.title')}
            description={t('home.features.player_management.description')}
            gradient="from-blue-500 to-cyan-500"
          />
          
          <FeatureCard
            icon={<BarChart3 className="w-8 h-8" />}
            title={t('home.features.performance_analytics.title')}
            description={t('home.features.performance_analytics.description')}
            gradient="from-green-500 to-emerald-500"
          />
          
          <FeatureCard
            icon={<Brain className="w-8 h-8" />}
            title={t('home.features.ai_insights.title')}
            description={t('home.features.ai_insights.description')}
            gradient="from-purple-500 to-pink-500"
          />
        </div>

        {/* Stats Section */}
        <div className="bg-white rounded-3xl shadow-2xl p-12 mb-16">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              {t('home.stats.title')}
            </h2>
            <p className="text-gray-600">{t('home.stats.subtitle')}</p>
          </div>
          
          <div className="grid md:grid-cols-4 gap-8">
            <StatCard icon={<Target />} title={t('home.stats.performance_tracking')} value="15+" metric={t('home.stats.key_metrics')} />
            <StatCard icon={<Activity />} title={t('home.stats.realtime_analysis')} value="AI" metric={t('home.stats.ai_powered')} />
            <StatCard icon={<BarChart3 />} title={t('home.stats.match_insights')} value="360°" metric={t('home.stats.view')} />
            <StatCard icon={<Zap />} title={t('home.stats.quick_setup')} value="5min" metric={t('home.stats.start_time')} />
          </div>
        </div>

        {/* CTA Section */}
        <div className="text-center">
          <div className="bg-gradient-to-r from-green-600 to-emerald-600 rounded-3xl p-12 text-white">
            <h2 className="text-3xl font-bold mb-4">{t('home.cta.title')}</h2>
            <p className="text-green-100 mb-8 text-lg">
              {t('home.cta.subtitle')}
            </p>
            <button
              onClick={redirectToLogin}
              className="bg-white text-green-600 px-8 py-4 rounded-xl text-lg font-semibold hover:bg-gray-50 transition-all duration-300 shadow-xl hover:shadow-2xl transform hover:scale-105"
            >
              {t('home.cta.button')}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function FeatureCard({ icon, title, description, gradient }: {
  icon: React.ReactNode;
  title: string;
  description: string;
  gradient: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-8 shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105">
      <div className={`bg-gradient-to-r ${gradient} w-16 h-16 rounded-xl flex items-center justify-center text-white mb-6`}>
        {icon}
      </div>
      <h3 className="text-xl font-bold text-gray-900 mb-3">{title}</h3>
      <p className="text-gray-600 leading-relaxed">{description}</p>
    </div>
  );
}

function StatCard({ icon, title, value, metric }: {
  icon: React.ReactNode;
  title: string;
  value: string;
  metric: string;
}) {
  return (
    <div className="text-center">
      <div className="text-green-600 mb-4 flex justify-center">
        {icon}
      </div>
      <div className="text-3xl font-bold text-gray-900 mb-2">{value}</div>
      <div className="text-sm text-gray-500 uppercase tracking-wide font-medium">{metric}</div>
      <div className="text-gray-600 mt-1">{title}</div>
    </div>
  );
}
