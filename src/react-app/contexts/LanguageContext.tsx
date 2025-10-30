import React, { createContext, useContext, useState, useEffect } from 'react';

export type Language = 'ar' | 'en';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations = {
  ar: {
    // Header & Navigation
    'app.title': 'المدرب الذكي',
    'nav.dashboard': 'لوحة القيادة',
    'nav.players': 'اللاعبون',
    'nav.team_analytics': 'تحليلات الفريق',
    'nav.logout': 'تسجيل الخروج',
    
    // Home Page
    'home.hero.title': 'المدرب الذكي',
    'home.hero.subtitle': 'حول أداء فريق كرة القدم الخاص بك مع التحليلات المدعومة بالذكاء الاصطناعي. تتبع اللاعبين وحلل الأداء واحصل على رؤى ذكية لترقية تدريبك.',
    'home.hero.cta': 'ابدأ مع جوجل',
    'home.features.player_management.title': 'إدارة اللاعبين',
    'home.features.player_management.description': 'نظم فريقك مع ملفات تعريف مفصلة للاعبين والمراكز وتتبع الإحصائيات.',
    'home.features.performance_analytics.title': 'تحليلات الأداء',
    'home.features.performance_analytics.description': 'تتبع الأهداف والتمريرات الحاسمة والتمريرات والتدخلات والمزيد مع تحليل شامل للمباريات.',
    'home.features.ai_insights.title': 'رؤى الذكاء الاصطناعي',
    'home.features.ai_insights.description': 'احصل على توصيات ذكية ورؤى الأداء مدعومة بالذكاء الاصطناعي المتقدم.',
    'home.stats.title': 'التدريب أصبح أذكى',
    'home.stats.subtitle': 'كل ما تحتاجه لتحليل وتحسين أداء اللاعبين',
    'home.stats.performance_tracking': 'تتبع الأداء',
    'home.stats.key_metrics': 'المقاييس الأساسية',
    'home.stats.realtime_analysis': 'التحليل في الوقت الفعلي',
    'home.stats.ai_powered': 'مدعوم بالذكاء الاصطناعي',
    'home.stats.match_insights': 'رؤى المباراة',
    'home.stats.view': 'عرض',
    'home.stats.quick_setup': 'إعداد سريع',
    'home.stats.start_time': 'وقت البدء',
    'home.cta.title': 'هل أنت مستعد لتحويل تدريبك؟',
    'home.cta.subtitle': 'انضم إلى المدربين الذين يستخدمون بالفعل الذكاء الاصطناعي لرفع أداء فريقهم',
    'home.cta.button': 'ابدأ تحليلك المجاني',
    
    // Dashboard
    'dashboard.title': 'لوحة القيادة',
    'dashboard.welcome': 'مرحباً بك',
    'dashboard.overview': 'نظرة عامة على الفريق',
    'dashboard.total_players': 'إجمالي اللاعبين',
    'dashboard.active_players': 'اللاعبون النشطون',
    'dashboard.recent_matches': 'المباريات الأخيرة',
    'dashboard.ai_insights': 'رؤى الذكاء الاصطناعي',
    'dashboard.recent_insights': 'الرؤى الحديثة',
    'dashboard.view_all': 'عرض الكل',
    'dashboard.no_insights': 'لا توجد رؤى متاحة حالياً',
    'dashboard.quick_actions': 'إجراءات سريعة',
    'dashboard.add_player': 'إضافة لاعب',
    'dashboard.add_match_data': 'إضافة بيانات مباراة',
    'dashboard.view_analytics': 'عرض التحليلات',
    
    // Players
    'players.title': 'اللاعبون',
    'players.add_player': 'إضافة لاعب جديد',
    'players.search': 'البحث عن اللاعبين...',
    'players.name': 'الاسم',
    'players.position': 'المركز',
    'players.jersey_number': 'رقم القميص',
    'players.age': 'العمر',
    'players.actions': 'الإجراءات',
    'players.view_details': 'عرض التفاصيل',
    'players.no_players': 'لم يتم العثور على لاعبين',
    'players.no_players_desc': 'ابدأ ببناء فريقك بإضافة لاعبين جدد',
    
    // Player Form
    'player.form.name': 'اسم اللاعب',
    'player.form.position': 'المركز',
    'player.form.age': 'العمر',
    'player.form.height': 'الطول (سم)',
    'player.form.weight': 'الوزن (كغ)',
    'player.form.jersey_number': 'رقم القميص',
    'player.form.camera_id': 'معرف الكاميرا',
    'player.form.imu_device_id': 'معرف جهاز IMU',
    'player.form.cancel': 'إلغاء',
    'player.form.save': 'حفظ اللاعب',
    'player.form.adding': 'جاري الإضافة...',
    
    // Team Analytics
    'team.title': 'تحليلات الفريق',
    'team.field_coverage': 'تغطية الملعب',
    'team.heatmap': 'خريطة الحرارة للفريق',
    'team.export_data': 'تصدير البيانات',
    'team.exporting': 'جاري التصدير...',
    'team.no_heatmap_data': 'لا توجد بيانات خريطة حرارية متاحة',
    'team.add_session_data': 'إضافة بيانات جلسة تدريبية لعرض خريطة الحرارة',
    
    // Common
    'common.loading': 'جاري التحميل...',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.edit': 'تعديل',
    'common.delete': 'حذف',
    'common.view': 'عرض',
    'common.add': 'إضافة',
    'common.search': 'بحث',
    'common.actions': 'الإجراءات',
    'common.no_data': 'لا توجد بيانات',
    'common.error': 'خطأ',
    'common.success': 'نجح',
    
    // Language
    'language.switch_to_english': 'English',
    'language.switch_to_arabic': 'العربية'
  },
  en: {
    // Header & Navigation
    'app.title': 'SmartCoach',
    'nav.dashboard': 'Dashboard',
    'nav.players': 'Players',
    'nav.team_analytics': 'Team Analytics',
    'nav.logout': 'Logout',
    
    // Home Page
    'home.hero.title': 'SmartCoach',
    'home.hero.subtitle': 'Transform your football team\'s performance with AI-powered analytics. Track players, analyze performance, and get intelligent insights to elevate your coaching.',
    'home.hero.cta': 'Get Started with Google',
    'home.features.player_management.title': 'Player Management',
    'home.features.player_management.description': 'Organize your squad with detailed player profiles, positions, and stats tracking.',
    'home.features.performance_analytics.title': 'Performance Analytics',
    'home.features.performance_analytics.description': 'Track goals, assists, passes, tackles, and more with comprehensive match analysis.',
    'home.features.ai_insights.title': 'AI Insights',
    'home.features.ai_insights.description': 'Get intelligent recommendations and performance insights powered by advanced AI.',
    'home.stats.title': 'Coaching Made Smarter',
    'home.stats.subtitle': 'Everything you need to analyze and improve player performance',
    'home.stats.performance_tracking': 'Performance Tracking',
    'home.stats.key_metrics': 'Key Metrics',
    'home.stats.realtime_analysis': 'Real-time Analysis',
    'home.stats.ai_powered': 'AI Powered',
    'home.stats.match_insights': 'Match Insights',
    'home.stats.view': 'View',
    'home.stats.quick_setup': 'Quick Setup',
    'home.stats.start_time': 'Start Time',
    'home.cta.title': 'Ready to Transform Your Coaching?',
    'home.cta.subtitle': 'Join coaches who are already using AI to elevate their team\'s performance',
    'home.cta.button': 'Start Your Free Analysis',
    
    // Dashboard
    'dashboard.title': 'Dashboard',
    'dashboard.welcome': 'Welcome back',
    'dashboard.overview': 'Team Overview',
    'dashboard.total_players': 'Total Players',
    'dashboard.active_players': 'Active Players',
    'dashboard.recent_matches': 'Recent Matches',
    'dashboard.ai_insights': 'AI Insights',
    'dashboard.recent_insights': 'Recent Insights',
    'dashboard.view_all': 'View All',
    'dashboard.no_insights': 'No insights available yet',
    'dashboard.quick_actions': 'Quick Actions',
    'dashboard.add_player': 'Add Player',
    'dashboard.add_match_data': 'Add Match Data',
    'dashboard.view_analytics': 'View Analytics',
    
    // Players
    'players.title': 'Players',
    'players.add_player': 'Add New Player',
    'players.search': 'Search players...',
    'players.name': 'Name',
    'players.position': 'Position',
    'players.jersey_number': 'Jersey #',
    'players.age': 'Age',
    'players.actions': 'Actions',
    'players.view_details': 'View Details',
    'players.no_players': 'No players found',
    'players.no_players_desc': 'Start building your team by adding new players',
    
    // Player Form
    'player.form.name': 'Player Name',
    'player.form.position': 'Position',
    'player.form.age': 'Age',
    'player.form.height': 'Height (cm)',
    'player.form.weight': 'Weight (kg)',
    'player.form.jersey_number': 'Jersey Number',
    'player.form.camera_id': 'Camera ID',
    'player.form.imu_device_id': 'IMU Device ID',
    'player.form.cancel': 'Cancel',
    'player.form.save': 'Save Player',
    'player.form.adding': 'Adding...',
    
    // Team Analytics
    'team.title': 'Team Analytics',
    'team.field_coverage': 'Field Coverage',
    'team.heatmap': 'Team Heatmap',
    'team.export_data': 'Export Data',
    'team.exporting': 'Exporting...',
    'team.no_heatmap_data': 'No heatmap data available',
    'team.add_session_data': 'Add training session data to view team heatmap',
    
    // Common
    'common.loading': 'Loading...',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.edit': 'Edit',
    'common.delete': 'Delete',
    'common.view': 'View',
    'common.add': 'Add',
    'common.search': 'Search',
    'common.actions': 'Actions',
    'common.no_data': 'No data available',
    'common.error': 'Error',
    'common.success': 'Success',
    
    // Language
    'language.switch_to_english': 'English',
    'language.switch_to_arabic': 'العربية'
  }
};

interface LanguageProviderProps {
  children: React.ReactNode;
}

export function LanguageProvider({ children }: LanguageProviderProps) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key as keyof typeof translations[typeof language]] || key;
  };

  const isRTL = language === 'ar';

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t, isRTL }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
