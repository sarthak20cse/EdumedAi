import { Link, useLocation, useNavigate } from "react-router-dom";
import { Menu, X, User, LogOut, Globe, Sun, Moon, Monitor, Sparkles } from "lucide-react";
import { useState, useEffect } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";
import { useTheme } from "@/hooks/useTheme";
import PaymentModal from "./PaymentModal";

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<any>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  const { language, setLanguage, t } = useLanguage();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();

  const fetchUserProfile = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      const resp = await fetch("/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (resp.ok) {
        const data = await resp.json();
        setUserData(data);
      }
    } catch (err) {
      console.error("Error fetching profile:", err);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
    if (token) {
      fetchUserProfile();
    } else {
      setUserData(null);
    }
  }, [location]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    setUserData(null);
    toast.success(t('logoutSuccess') || "Logged out successfully");
    navigate("/");
    setMenuOpen(false);
  };

  const links = [
    { to: "/", label: t('home') },
    { to: "/history", label: t('history'), protected: true },
    { to: "/about", label: t('about') },
    { to: "/help", label: t('help') },
  ];

  const languages: ('English' | 'Hindi' | 'Spanish' | 'French' | 'German' | 'Chinese')[] = 
    ['English', 'Hindi', 'Spanish', 'French', 'German', 'Chinese'];

  const themes: { id: "light" | "dark" | "system", icon: any, label: string }[] = [
    { id: "light", icon: Sun, label: "Light" },
    { id: "dark", icon: Moon, label: "Dark" },
    { id: "system", icon: Monitor, label: "System" },
  ];

  return (
    <header className="sticky top-0 z-50 bg-card/80 backdrop-blur-lg border-b border-border">
      <div className="container flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2.5 group">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center group-hover:scale-105 transition-transform bg-white dark:bg-transparent p-1 dark:p-0">
            <img 
              src="/logo1.png" 
              alt="MediFind Logo" 
              className="w-full h-full object-contain dark:object-cover"
              onError={(e) => {
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
          <span className="font-heading font-bold text-xl text-foreground">MediFind</span>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {links.map(l => (
            (!l.protected || isLoggedIn) && (
              <Link
                key={l.to}
                to={l.to}
                className={`px-4 py-2 rounded-lg font-body text-sm font-medium transition-colors ${
                  location.pathname === l.to
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                {l.label}
              </Link>
            )
          ))}
          
          <div className="w-px h-4 bg-border mx-2" />
          
          {/* Search Limit Badge */}
          {isLoggedIn && userData && (
            <div className="flex items-center gap-3 px-3 py-1.5 bg-secondary/50 rounded-xl border border-border mr-2">
              <div className="flex flex-col">
                <span className="text-[10px] font-black uppercase text-muted-foreground leading-none">Searches</span>
                <span className="text-sm font-bold text-foreground">{userData.search_count} / {userData.max_searches}</span>
              </div>
              <button 
                onClick={() => setIsPaymentModalOpen(true)}
                className="p-1.5 bg-primary/10 text-primary rounded-lg hover:bg-primary hover:text-primary-foreground transition-all"
                title="Get more searches"
              >
                <Sparkles className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Theme Selector */}
          <div className="relative group/theme px-2">
            <button className="flex items-center justify-center w-9 h-9 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors">
              {theme === "light" ? <Sun className="w-4 h-4" /> : theme === "dark" ? <Moon className="w-4 h-4" /> : <Monitor className="w-4 h-4" />}
            </button>
            <div className="absolute top-full right-0 mt-1 w-32 bg-card border border-border rounded-xl shadow-elevated opacity-0 invisible group-hover/theme:opacity-100 group-hover/theme:visible transition-all z-50 overflow-hidden">
              {themes.map(th => (
                <button
                  key={th.id}
                  onClick={() => setTheme(th.id)}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-secondary transition-colors flex items-center gap-2 ${theme === th.id ? 'text-primary bg-primary/5' : 'text-foreground'}`}
                >
                  <th.icon className="w-4 h-4" />
                  {th.label}
                </button>
              ))}
            </div>
          </div>

          {/* Language Selector */}
          <div className="relative group/lang px-2">
            <button className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-muted-foreground hover:text-foreground hover:bg-secondary transition-colors text-sm font-medium">
              <Globe className="w-4 h-4" />
              {language}
            </button>
            <div className="absolute top-full right-0 mt-1 w-32 bg-card border border-border rounded-xl shadow-elevated opacity-0 invisible group-hover/lang:opacity-100 group-hover/lang:visible transition-all z-50 overflow-hidden">
              {languages.map(lang => (
                <button
                  key={lang}
                  onClick={() => setLanguage(lang)}
                  className={`w-full text-left px-4 py-2.5 text-sm font-medium hover:bg-secondary transition-colors ${language === lang ? 'text-primary bg-primary/5' : 'text-foreground'}`}
                >
                  {lang}
                </button>
              ))}
            </div>
          </div>

          <div className="w-px h-4 bg-border mx-2" />

          {isLoggedIn ? (
            <div className="flex items-center gap-1">
              <Link
                to="/profile"
                className={`px-4 py-2 rounded-lg font-body text-sm font-medium transition-colors flex items-center gap-2 ${
                  location.pathname === "/profile"
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:text-foreground hover:bg-secondary"
                }`}
              >
                <User className="w-4 h-4" />
                {t('profile')}
              </Link>
              <button
                onClick={handleLogout}
                className="px-4 py-2 rounded-lg font-body text-sm font-medium text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                {t('logout')}
              </button>
            </div>
          ) : (
            <Link
              to="/login"
              className="ml-2 px-5 py-2 rounded-xl bg-primary text-primary-foreground font-body text-sm font-semibold hover:bg-primary/90 transition-all shadow-sm"
            >
              {t('login')}
            </Link>
          )}
        </nav>

        <button className="lg:hidden p-2 text-foreground" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden border-t border-border overflow-hidden bg-card"
          >
            <div className="container py-3 flex flex-col gap-1">
              {isLoggedIn && userData && (
                <div className="flex items-center justify-between p-4 bg-secondary/50 rounded-2xl border border-border mb-2">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                      <Sparkles className="w-5 h-5 text-primary" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black uppercase text-muted-foreground leading-none mb-1">Search Balance</p>
                      <p className="text-base font-bold text-foreground">{userData.search_count} / {userData.max_searches} used</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => { setIsPaymentModalOpen(true); setMenuOpen(false); }}
                    className="bg-primary text-primary-foreground px-4 py-2 rounded-xl text-xs font-bold shadow-lg shadow-primary/20"
                  >
                    Top Up
                  </button>
                </div>
              )}

              {links.map(l => (
                (!l.protected || isLoggedIn) && (
                  <Link
                    key={l.to}
                    to={l.to}
                    onClick={() => setMenuOpen(false)}
                    className={`px-4 py-3 rounded-lg font-body text-base font-medium transition-colors ${
                      location.pathname === l.to
                        ? "bg-primary/10 text-primary"
                        : "text-muted-foreground hover:bg-secondary"
                    }`}
                  >
                    {l.label}
                  </Link>
                )
              ))}
              
              <div className="h-px bg-border my-2 mx-4" />

              <div className="px-4 py-2">
                <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Theme</p>
                <div className="grid grid-cols-3 gap-2">
                  {themes.map(th => (
                    <button
                      key={th.id}
                      onClick={() => { setTheme(th.id); setMenuOpen(false); }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors border flex flex-col items-center gap-1 ${theme === th.id ? 'bg-primary/10 border-primary text-primary' : 'border-border text-foreground'}`}
                    >
                      <th.icon className="w-4 h-4" />
                      <span className="text-[10px]">{th.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="px-4 py-2">
                <p className="text-xs font-bold text-muted-foreground uppercase mb-2">Language</p>
                <div className="grid grid-cols-2 gap-2">
                  {languages.map(lang => (
                    <button
                      key={lang}
                      onClick={() => { setLanguage(lang); setMenuOpen(false); }}
                      className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors border ${language === lang ? 'bg-primary/10 border-primary text-primary' : 'border-border text-foreground'}`}
                    >
                      {lang}
                    </button>
                  ))}
                </div>
              </div>

              <div className="h-px bg-border my-2 mx-4" />
              
              {isLoggedIn ? (
                <>
                  <Link
                    to="/profile"
                    onClick={() => setMenuOpen(false)}
                    className="px-4 py-3 rounded-lg font-body text-base font-medium text-foreground hover:bg-secondary flex items-center gap-3"
                  >
                    <User className="w-5 h-5 text-primary" />
                    {t('profile')}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-3 rounded-lg font-body text-base font-medium text-destructive hover:bg-destructive/10 transition-colors flex items-center gap-3 w-full text-left"
                  >
                    <LogOut className="w-5 h-5" />
                    {t('logout')}
                  </button>
                </>
              ) : (
                <Link
                  to="/login"
                  onClick={() => setMenuOpen(false)}
                  className="mx-4 my-2 px-4 py-3 rounded-xl bg-primary text-primary-foreground font-body text-center font-bold shadow-md"
                >
                  {t('login')} / {t('register')}
                </Link>
              )}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>

      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        onSuccess={fetchUserProfile}
      />
    </header>
  );
};

export default Header;
