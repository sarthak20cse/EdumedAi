import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';

type Language = 'English' | 'Hindi' | 'Spanish' | 'French' | 'German' | 'Chinese';

interface Translations {
  [key: string]: {
    [K in Language]: string;
  };
}

const translations: Translations = {
  home: { English: 'Home', Hindi: 'होम', Spanish: 'Inicio', French: 'Accueil', German: 'Startseite', Chinese: '首页' },
  about: { English: 'About', Hindi: 'हमारे बारे में', Spanish: 'Acerca de', French: 'À propos', German: 'Über uns', Chinese: '关于' },
  help: { English: 'Help', Hindi: 'सहायता', Spanish: 'Ayuda', French: 'Aide', German: 'Hilfe', Chinese: '帮助' },
  login: { English: 'Login', Hindi: 'लॉगिन', Spanish: 'Iniciar sesión', French: 'Connexion', German: 'Anmelden', Chinese: '登录' },
  register: { English: 'Register', Hindi: 'रजिस्टर', Spanish: 'Registrarse', French: 'S\'inscrire', German: 'Registrieren', Chinese: '注册' },
  profile: { English: 'Profile', Hindi: 'प्रोफ़ाइल', Spanish: 'Perfil', French: 'Profil', German: 'Profil', Chinese: '个人资料' },
  logout: { English: 'Logout', Hindi: 'लॉगआउट', Spanish: 'Cerrar sesión', French: 'Déconnexion', German: 'Abmelden', Chinese: '退出登录' },
  searchPlaceholder: { English: 'Search any medicine name...', Hindi: 'किसी भी दवा का नाम खोजें...', Spanish: 'Buscar cualquier nombre de medicamento...', French: 'Rechercher un nom de médicament...', German: 'Medikamentennamen suchen...', Chinese: '搜索任何药物名称...' },
  heroTitle: { English: 'Search any medicine.', Hindi: 'किसी भी दवा को खोजें।', Spanish: 'Busca cualquier medicina.', French: 'Rechercher un médicament.', German: 'Medikament suchen.', Chinese: '搜索任何药物。' },
  heroSubtitle: { English: 'Get AI insights.', Hindi: 'AI अंतर्दृष्टि प्राप्त करें।', Spanish: 'Obtén información de IA.', French: 'Obtenez des infos IA.', German: 'KI-Einblicke erhalten.', Chinese: '获取人工智能见解。' },
  heroDesc: { 
    English: 'Instantly find information on any medicine using real-time web search and advanced AI.', 
    Hindi: 'रीयल-टाइम वेब खोज और उन्नत AI का उपयोग करके तुरंत किसी भी दवा की जानकारी प्राप्त करें।', 
    Spanish: 'Encuentra información al instante sobre cualquier medicamento utilizando búsqueda web en tiempo real e IA avanzada.',
    French: 'Trouvez instantanément des informations sur n\'importe quel médicament grâce à la recherche Web en temps réel et à l\'IA avancée.',
    German: 'Finden Sie sofort Informationen zu jedem Medikament mithilfe von Echtzeit-Websuche und fortschrittlicher KI.',
    Chinese: '利用实时网络搜索和先进的人工智能，立即查找任何药物的信息。'
  },
  search: { English: 'Search', Hindi: 'खोजें', Spanish: 'Buscar', French: 'Chercher', German: 'Suchen', Chinese: '搜索' },
  heroBadge: { English: 'Real-time AI Intelligence', Hindi: 'रीयल-टाइम AI इंटेलिजेंस', Spanish: 'Inteligencia de IA en tiempo real', French: 'IA en temps réel', German: 'Echtzeit-KI-Intelligenz', Chinese: '实时人工智能' },
  featSectionTitle: { English: 'Complete Medical Intelligence', Hindi: 'पूर्ण चिकित्सा खुफिया', Spanish: 'Inteligencia Médica Completa', French: 'Intelligence Médicale Complète', German: 'Vollständige medizinische Intelligenz', Chinese: '完善的医疗情报' },
  featSectionDesc: { English: 'Our advanced AI technology deep-searches the internet to provide you with the most up-to-date medical information.', Hindi: 'हमारी उन्नत AI तकनीक आपको नवीनतम चिकित्सा जानकारी प्रदान करने के लिए इंटरनेट पर गहराई से खोज करती है।', Spanish: 'Nuestra tecnología avanzada de IA busca en internet para ofrecerte la información médica más actualizada.', French: 'Notre IA effectue des recherches approfondies sur le Web pour vous fournir les infos médicales les plus récentes.', German: 'Unsere fortschrittliche KI-Technologie durchsucht das Internet nach den aktuellsten medizinischen Informationen.', Chinese: '我们先进的人工智能技术可以在互联网上深入搜索，为您提供最新的医疗信息。' },
  trustTitle: { English: 'Making medicine accessible for everyone', Hindi: 'दवा को सभी के लिए सुलभ बनाना', Spanish: 'Haciendo la medicina accesible para todos', French: 'Rendre la médecine accessible à tous', German: 'Medizin für alle zugänglich machen', Chinese: '让每个人都能获得药物' },
  trustDesc: { English: 'MediFind uses state-of-the-art language models to process medical data from trusted sources, summarizing it into easy-to-read reports. Always consult your doctor before making medical decisions.', Hindi: 'MediFind विश्वसनीय स्रोतों से चिकित्सा डेटा को संसाधित करने के लिए अत्याधुनिक भाषा मॉडल का उपयोग करता है। चिकित्सा निर्णय लेने से पहले हमेशा अपने डॉक्टर से परामर्श करें।', Spanish: 'MediFind utiliza modelos de lenguaje de vanguardia para procesar datos médicos de fuentes confiables. Consulta siempre a tu médico antes de tomar decisiones.', French: 'MediFind utilise des modèles linguistiques de pointe pour traiter les données médicales. Consultez toujours votre médecin avant de prendre une décision.', German: 'MediFind nutzt modernste Sprachmodelle, um medizinische Daten aus vertrauenswürdigen Quellen zu verarbeiten. Konsultieren Sie immer Ihren Arzt, bevor Sie medizinische Entscheidungen treffen.', Chinese: 'MediFind 使用最先进的语言模型来处理来自受信来源的医疗数据。在做出医疗决定之前，请务必咨询您的医生。' },
  feat1Title: { English: 'AI Search', Hindi: 'AI खोज', Spanish: 'Búsqueda por IA', French: 'Recherche IA', German: 'KI-Suche', Chinese: '人工智能搜索' },
  feat1Desc: { English: 'Instantly find information on any brand or generic name using real-time AI', Hindi: 'रीयल-टाइम AI का उपयोग करके तुरंत किसी भी ब्रांड या जेनेरिक नाम की जानकारी प्राप्त करें', Spanish: 'Encuentra información sobre cualquier marca o nombre genérico con IA en tiempo real', French: 'Trouvez des infos sur n\'importe quelle marque ou nom générique grâce à l\'IA', German: 'Finden Sie sofort Informationen zu jedem Marken- oder generischen Namen mithilfe von Echtzeit-KI', Chinese: '利用实时人工智能，立即查找任何品牌或通用名称的信息' },
  feat2Title: { English: 'Price Tracking', Hindi: 'मूल्य ट्रैकिंग', Spanish: 'Seguimiento de Precios', French: 'Suivi des prix', German: 'Preisverfolgung', Chinese: '价格追踪' },
  feat2Desc: { English: 'Find the best deals across pharmacies to help you save money on your health', Hindi: 'अपने स्वास्थ्य पर पैसे बचाने में मदद करने के लिए फार्मेसियों में सर्वोत्तम सौदे खोजें', Spanish: 'Encuentra las mejores ofertas en farmacias para ahorrar dinero en tu salud', French: 'Trouvez les meilleures offres en pharmacie pour économiser sur votre santé', German: 'Finden Sie die besten Angebote in Apotheken, um Geld bei Ihrer Gesundheit zu sparen', Chinese: '在各家药店寻找最优惠的价格，帮助您在健康方面省钱' },
  feat3Title: { English: 'Safety Reports', Hindi: 'सुरक्षा रिपोर्ट', Spanish: 'Informes de Seguridad', French: 'Rapports de sécurité', German: 'Sicherheitsberichte', Chinese: '安全报告' },
  feat3Desc: { English: 'Automated insights into side effects, warnings, and dangerous drug interactions', Hindi: 'दुष्प्रभावों, चेतावनियों और खतरनाक दवा अंतःक्रियाओं में स्वचालित अंतर्दृष्टि', Spanish: 'Información sobre efectos secundarios, advertencias e interacciones peligrosas', French: 'Infos sur les effets secondaires, avertissements et interactions médicamenteuses', German: 'Automatisierte Einblicke in Nebenwirkungen, Warnungen und gefährliche Wechselwirkungen', Chinese: '自动洞察副作用、警告和危险的药物相互作用' },
  feat4Title: { English: 'Simple Mode', Hindi: 'सरल मोड', Spanish: 'Modo Simple', French: 'Mode Simple', German: 'Einfacher Modus', Chinese: '简单模式' },
  feat4Desc: { English: 'Translate complex medical jargon into plain English that anyone can understand', Hindi: 'जटिल चिकित्सा शब्दजाल को सरल भाषा में अनुवाद करें जिसे कोई भी समझ सके', Spanish: 'Traduce la jerga médica compleja a un lenguaje sencillo que cualquiera entienda', French: 'Traduisez le jargon médical complexe en langage simple compréhensible par tous', German: 'Übersetzen Sie komplexen medizinischen Fachjargon in einfache Sprache, die jeder versteht', Chinese: '将复杂的医学术语翻译成任何人都能理解的通俗语言' },
  feat5Title: { English: 'Body Impact', Hindi: 'शरीर पर प्रभाव', Spanish: 'Impacto en el Cuerpo', French: 'Impact sur le corps', German: 'Auswirkungen auf den Körper', Chinese: '身体影响' },
  feat5Desc: { English: 'Visualize how different medications affect your vital organs and systems', Hindi: 'कल्पना करें कि विभिन्न दवाएं आपके महत्वपूर्ण अंगों और प्रणालियों को कैसे प्रभावित करती हैं', Spanish: 'Visualiza cómo diferentes medicamentos afectan tus órganos y sistemas vitales', French: 'Visualisez comment les médicaments affectent vos organes et systèmes vitaux', German: 'Visualisieren Sie, wie verschiedene Medikamente Ihre lebenswichtigen Organe und Systeme beeinflussen', Chinese: '形象化地了解不同药物如何影响您的重要器官和系统' },
  feat6Title: { English: 'Smart Alternatives', Hindi: 'स्मार्ट विकल्प', Spanish: 'Alternativas Inteligentes', French: 'Alternatives intelligentes', German: 'Intelligente Alternativen', Chinese: '智能替代方案' },
  feat6Desc: { English: 'Discover similar medicines or cheaper generic versions with comparable effectiveness', Hindi: 'समान प्रभावशीलता वाली समान दवाओं या सस्ते जेनेरिक संस्करणों की खोज करें', Spanish: 'Descubre medicamentos similares o versiones genéricas más baratas con eficacia similar', French: 'Découvrez des médicaments similaires ou des génériques moins chers et efficaces', German: 'Entdecken Sie ähnliche Medikamente oder günstigere Generika mit vergleichbarer Wirksamkeit', Chinese: '发现效果相当的类似药物或更便宜的通用版本' },
  resultsFound: { English: 'results', Hindi: 'परिणाम मिले', Spanish: 'resultados', French: 'résultats', German: 'Ergebnisse', Chinese: '结果' },
  searching: { English: 'Searching...', Hindi: 'खोज रहे हैं...', Spanish: 'Buscando...', French: 'Recherche...', German: 'Suchen...', Chinese: '正在搜索...' },
  noResults: { English: 'No results', Hindi: 'कोई परिणाम नहीं', Spanish: 'Sin resultados', French: 'Aucun résultat', German: 'Keine Ergebnisse', Chinese: '没有结果' },
  noResultsTitle: { English: 'No medicines found', Hindi: 'कोई दवा नहीं मिली', Spanish: 'No se encontraron medicamentos', French: 'Aucun médicament trouvé', German: 'Keine Medikamente gefunden', Chinese: '未找到药物' },
  noResultsDesc: { English: 'Try searching for a different name or check the spelling', Hindi: 'किसी दूसरे नाम से खोजने का प्रयास करें या वर्तनी की जाँच करें', Spanish: 'Intenta buscar un nombre diferente o revisa la ortografía', French: 'Essayez un autre nom ou vérifiez l\'orthographe', German: 'Versuchen Sie es mit einem anderen Namen oder prüfen Sie die Schreibweise', Chinese: '尝试搜索其他名称或检查拼写' },
  logoutSuccess: { English: 'Logged out successfully', Hindi: 'सफलतापूर्वक लॉगआउट किया गया', Spanish: 'Sesión cerrada con éxito', French: 'Déconnexion réussie', German: 'Erfolgreich abgemeldet', Chinese: '成功退出登录' },
  listening: { English: 'Listening...', Hindi: 'सुन रहा हूँ...', Spanish: 'Escuchando...', French: 'Écoute...', German: 'Hören...', Chinese: '正在倾听...' },
  history: { English: 'History', Hindi: 'इतिहास', Spanish: 'Historial', French: 'Historique', German: 'Verlauf', Chinese: '历史' },
  historyTitle: { English: 'Search History', Hindi: 'खोज इतिहास', Spanish: 'Historial de Búsqueda', French: 'Historique de recherche', German: 'Suchverlauf', Chinese: '搜索历史' },
  historyDesc: { English: 'Review your previous medicine searches and AI insights.', Hindi: 'अपनी पिछली दवा खोजों और AI अंतर्दृष्टि की समीक्षा करें।', Spanish: 'Revisa tus búsquedas anteriores e información de IA.', French: 'Consultez vos recherches précédentes et les infos IA.', German: 'Überprüfen Sie Ihre bisherigen Suchen und KI-Einblicke.', Chinese: '查看您之前的药物搜索和人工智能见解。' },
  viewDetails: { English: 'View Details', Hindi: 'विवरण देखें', Spanish: 'Ver detalles', French: 'Voir les détails', German: 'Details anzeigen', Chinese: '查看详情' },
  noHistoryTitle: { English: 'No search history yet', Hindi: 'अभी तक कोई खोज इतिहास नहीं', Spanish: 'Aún no hay historial', French: 'Pas encore d\'historique', German: 'Noch kein Verlauf', Chinese: '暂无搜索历史' },
  noHistoryDesc: { English: 'Your previous searches will appear here once you start exploring medicines.', Hindi: 'एक बार जब आप दवाओं की खोज शुरू कर देंगे, तो आपकी पिछली खोजें यहाँ दिखाई देंगी।', Spanish: 'Tus búsquedas aparecerán aquí cuando empieces a explorar.', French: 'Vos recherches apparaîtront ici dès que vous commencerez à explorer.', German: 'Ihre bisherigen Suchen werden hier angezeigt, sobald Sie mit der Suche beginnen.', Chinese: '一旦您开始探索药物，您之前的搜索将出现在这里。' },
  startSearching: { English: 'Start Searching', Hindi: 'खोजना शुरू करें', Spanish: 'Empezar a buscar', French: 'Commencer la recherche', German: 'Suche starten', Chinese: '开始搜索' },
  profileTitle: { English: 'Your Profile', Hindi: 'आपकी प्रोफ़ाइल', Spanish: 'Tu Perfil', French: 'Votre Profil', German: 'Dein Profil', Chinese: '您的个人资料' },
  profileDesc: { English: 'Manage your personal information, security, and preferences.', Hindi: 'अपनी व्यक्तिगत जानकारी, सुरक्षा और प्राथमिकताओं को प्रबंधित करें।', Spanish: 'Administra tu información personal, seguridad y preferencias.', French: 'Gérez vos informations personnelles, votre sécurité et vos préférences.', German: 'Verwalte deine persönlichen Informationen, Sicherheit und Einstellungen.', Chinese: '管理您的个人信息、安全和偏好。' },
  personalInfo: { English: 'Personal Information', Hindi: 'व्यक्तिगत जानकारी', Spanish: 'Información Personal', French: 'Informations Personnelles', German: 'Persönliche Informationen', Chinese: '个人信息' },
  security: { English: 'Security', Hindi: 'सुरक्षा', Spanish: 'Seguridad', French: 'Sécurité', German: 'Sicherheit', Chinese: '安全' },
  preferences: { English: 'Preferences', Hindi: 'प्राथमिकताएं', Spanish: 'Preferencias', French: 'Préférences', German: 'Einstellungen', Chinese: '偏好' },
  fullName: { English: 'Full Name', Hindi: 'पूरा नाम', Spanish: 'Nombre Completo', French: 'Nom Complet', German: 'Vollständiger Name', Chinese: '姓名' },
  email: { English: 'Email Address', Hindi: 'ईमेल पता', Spanish: 'Correo Electrónico', French: 'Adresse E-mail', German: 'E-Mail-Adresse', Chinese: '电子邮件' },
  username: { English: 'Username', Hindi: 'उपयोगकर्ता नाम', Spanish: 'Nombre de Usuario', French: 'Nom d\'utilisateur', German: 'Benutzername', Chinese: '用户名' },
  updateProfile: { English: 'Update Profile', Hindi: 'प्रोफ़ाइल अपडेट करें', Spanish: 'Actualizar Perfil', French: 'Mettre à jour le profil', German: 'Profil aktualisieren', Chinese: '更新个人资料' },
  changePassword: { English: 'Change Password', Hindi: 'पासवर्ड बदलें', Spanish: 'Cambiar Contraseña', French: 'Changer le mot de passe', German: 'Passwort ändern', Chinese: '更改密码' },
  currentPassword: { English: 'Current Password', Hindi: 'वर्तमान पासवर्ड', Spanish: 'Contraseña Actual', French: 'Mot de passe actuel', German: 'Aktuelles Passwort', Chinese: '当前密码' },
  newPassword: { English: 'New Password', Hindi: 'नया पासवर्ड', Spanish: 'Nueva Contraseña', French: 'Nouveau mot de passe', German: 'Neues Passwort', Chinese: '新密码' },
  confirmPassword: { English: 'Confirm New Password', Hindi: 'नए पासवर्ड की पुष्टि करें', Spanish: 'Confirmar Nueva Contraseña', French: 'Confirmer le nouveau mot de passe', German: 'Neues Passwort bestätigen', Chinese: '确认新密码' },
  saveChanges: { English: 'Save Changes', Hindi: 'बदलाव सहेजें', Spanish: 'Guardar Cambios', French: 'Enregistrer les modifications', German: 'Änderungen speichern', Chinese: '保存更改' },
  uploadPhoto: { English: 'Upload Photo', Hindi: 'फ़ोटो अपलोड करें', Spanish: 'Subir Foto', French: 'Télécharger une photo', German: 'Foto hochladen', Chinese: '上传照片' },
  accountStats: { English: 'Account Statistics', Hindi: 'खाता आँकड़े', Spanish: 'Estadísticas de la Cuenta', French: 'Statistiques du compte', German: 'Konto-Statistiken', Chinese: '账户统计' },
  joined: { English: 'Joined', Hindi: 'शामिल हुए', Spanish: 'Se unió', French: 'Inscrit le', German: 'Beigetreten', Chinese: '加入于' },
  totalSearches: { English: 'Total Searches', Hindi: 'कुल खोजें', Spanish: 'Búsquedas Totales', French: 'Total des recherches', German: 'Suchen insgesamt', Chinese: '总搜索量' },
  successProfileUpdate: { English: 'Profile updated successfully', Hindi: 'प्रोफ़ाइल सफलतापूर्वक अपडेट की गई', Spanish: 'Perfil actualizado con éxito', French: 'Profil mis à jour avec succès', German: 'Profil erfolgreich aktualisiert', Chinese: '个人资料更新成功' },
  errorProfileUpdate: { English: 'Failed to update profile', Hindi: 'प्रोफ़ाइल अपडेट करने में विफल', Spanish: 'Error al actualizar el perfil', French: 'Échec de la mise à jour du profil', German: 'Fehler beim Aktualisieren des प्रोफिलs', Chinese: '更新个人资料失败' },
  theme: { English: 'Theme', Hindi: 'थीम', Spanish: 'Tema', French: 'Thème', German: 'Thema', Chinese: '主题' },
  light: { English: 'Light', Hindi: 'लाइट', Spanish: 'Claro', French: 'Clair', German: 'Hell', Chinese: '浅色' },
  dark: { English: 'Dark', Hindi: 'डार्क', Spanish: 'Oscuro', French: 'Sombre', German: 'Dunkel', Chinese: '深色' },
  system: { English: 'System', Hindi: 'सिस्टम', Spanish: 'Sistema', French: 'Système', German: 'System', Chinese: '系统' },
  overview: { English: 'Overview', Hindi: 'अवलोकन', Spanish: 'Resumen', French: 'Aperçu', German: 'Übersicht', Chinese: '概述' },
  uses: { English: 'Uses', Hindi: 'उपयोग', Spanish: 'Usos', French: 'Utilisations', German: 'Anwendungen', Chinese: '用途' },
  sideeffects: { English: 'Side Effects', Hindi: 'दुष्प्रभाव', Spanish: 'Efectos secundarios', French: 'Effets secondaires', German: 'Nebenwirkungen', Chinese: '副作用' },
  proscons: { English: 'Pros & Cons', Hindi: 'फायदे और नुकसान', Spanish: 'Pros y contras', French: 'Avantages et inconvénients', German: 'Vor- und Nachteile', Chinese: '优点和缺点' },
  warnings: { English: 'Warnings', Hindi: 'चेतावनी', Spanish: 'Advertencias', French: 'Avertissements', German: 'Warnungen', Chinese: '警告' },
  interactions: { English: 'Interactions', Hindi: 'पारस्परिक क्रिया', Spanish: 'Interacciones', French: 'Interactions', German: 'Wechselwirkungen', Chinese: '相互作用' },
  bodyImpact: { English: 'Body Impact', Hindi: 'शरीर पर प्रभाव', Spanish: 'Impacto corporal', French: 'Impact sur le corps', German: 'Auswirkungen auf den Körper', Chinese: '对身体的影响' },
  alternatives: { English: 'Alternatives', Hindi: 'विकल्प', Spanish: 'Alternativas', French: 'Alternatives', German: 'Alternativen', Chinese: '替代方案' },
  medicalOverview: { English: 'Medical Overview', Hindi: 'चिकित्सा अवलोकन', Spanish: 'Resumen médico', French: 'Aperçu médical', German: 'Medizinische Übersicht', Chinese: '医疗概述' },
  };
interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>(() => {
    return (localStorage.getItem('language') as Language) || 'English';
  });

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    localStorage.setItem('language', lang);
  };

  const t = (key: string) => {
    if (!translations[key]) return key;
    return translations[key][language] || translations[key]['English'];
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};
