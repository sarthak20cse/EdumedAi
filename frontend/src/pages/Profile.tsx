import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { 
  User, Mail, Lock, Camera, Save, Loader2, 
  ShieldCheck, Settings, BarChart3, Clock, CheckCircle2, AlertCircle, PlusCircle, CreditCard, Phone
} from "lucide-react";
import { toast } from "sonner";
import { useLanguage } from "@/hooks/useLanguage";
import PaymentModal from "@/components/PaymentModal";

interface UserProfile {
  id: number;
  username: string;
  email: string;
  mobile_number: string | null;
  created_at: string;
  search_count: number;
  max_searches: number;
  total_paid: number;
  profile: {
    full_name: string | null;
    avatar_url: string | null;
    preferences: any;
  } | null;
}

const Profile = () => {
  const { t } = useLanguage();
  const [userData, setUserProfile] = useState<UserProfile | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isUpdating, setIsUpdating] = useState(false);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);
  
  // Form states
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [mobileNumber, setMobileNumber] = useState("");
  
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    setIsLoading(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch("/api/auth/profile", {
        headers: { "Authorization": `Bearer ${token}` }
      });
      if (!resp.ok) throw new Error("Failed to fetch profile");
      const data = await resp.json();
      setUserProfile(data);
      setFullName(data.profile?.full_name || "");
      setUsername(data.username);
      setEmail(data.email);
      setMobileNumber(data.mobile_number || "");
    } catch (error) {
      console.error(error);
      toast.error(t('errorFetchProfile') || "Could not load profile");
    } finally {
      setIsLoading(false);
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsUpdating(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({
          full_name: fullName,
          username: username,
          email: email,
          mobile_number: mobileNumber
        })
      });

      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.detail || "Update failed");
      }

      toast.success(t('successProfileUpdate'));
      fetchProfile();
    } catch (error: any) {
      toast.error(error.message || t('errorProfileUpdate'));
    } finally {
      setIsUpdating(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("New passwords do not match");
      return;
    }

    setIsUpdating(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch("/api/auth/password", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}` 
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword
        })
      });

      if (!resp.ok) {
        const err = await resp.json();
        throw new Error(err.detail || "Password update failed");
      }

      toast.success("Password updated successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error.message);
    } finally {
      setIsUpdating(false);
    }
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append("file", file);

    setIsUpdating(true);
    try {
      const token = localStorage.getItem("token");
      const resp = await fetch("/api/auth/avatar", {
        method: "POST",
        headers: { "Authorization": `Bearer ${token}` },
        body: formData
      });

      if (!resp.ok) throw new Error("Upload failed");
      
      const data = await resp.json();
      if (userData) {
        setUserProfile({
          ...userData,
          profile: { ...userData.profile!, avatar_url: data.avatar_url }
        });
      }
      toast.success("Profile photo updated");
    } catch (error) {
      toast.error("Failed to upload photo");
    } finally {
      setIsUpdating(false);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loader2 className="w-10 h-10 animate-spin text-primary" />
      </div>
    );
  }

  const searchPercentage = userData ? Math.min(100, (userData.search_count / userData.max_searches) * 100) : 0;

  return (
    <div className="container py-12 max-w-5xl">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-10"
      >
        <h1 className="font-heading text-4xl font-bold text-foreground mb-2">{t('profileTitle')}</h1>
        <p className="text-muted-foreground font-body">{t('profileDesc')}</p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Sidebar / Stats */}
        <div className="space-y-8">
          <section className="bg-card border border-border rounded-3xl p-8 text-center shadow-soft">
            <div className="relative inline-block mb-6">
              <div className="w-32 h-32 rounded-3xl overflow-hidden border-4 border-primary/10 bg-secondary flex items-center justify-center">
                {userData?.profile?.avatar_url ? (
                  <img src={userData.profile.avatar_url} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                  <User className="w-16 h-16 text-muted-foreground" />
                )}
              </div>
              <button 
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-2 -right-2 w-10 h-10 rounded-xl bg-primary text-primary-foreground flex items-center justify-center shadow-lg hover:scale-110 transition-transform"
              >
                <Camera className="w-5 h-5" />
              </button>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handlePhotoUpload} 
                className="hidden" 
                accept="image/*" 
              />
            </div>
            
            <h2 className="font-heading font-bold text-2xl text-foreground mb-1">
              {userData?.profile?.full_name || userData?.username}
            </h2>
            <p className="text-muted-foreground font-body text-sm mb-6">@{userData?.username}</p>
            
            <div className="flex items-center justify-center gap-2 px-4 py-2 rounded-full bg-success/10 text-success text-xs font-bold uppercase tracking-wider mb-8">
              <ShieldCheck className="w-4 h-4" />
              Verified Account
            </div>

            <div className="grid grid-cols-2 gap-4 text-left">
              <div className="p-4 rounded-2xl bg-secondary/50">
                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">{t('joined')}</p>
                <p className="font-heading font-bold text-sm text-foreground">
                  {new Date(userData?.created_at || "").toLocaleDateString(undefined, { month: 'short', year: 'numeric' })}
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-secondary/50">
                <p className="text-[10px] uppercase font-bold text-muted-foreground mb-1">{t('totalSearches')}</p>
                <p className="font-heading font-bold text-sm text-foreground">{userData?.search_count}</p>
              </div>
            </div>
          </section>

          {/* Search Limit Section */}
          <section className="bg-card border border-border rounded-3xl p-6 shadow-soft overflow-hidden relative">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-heading font-bold text-lg flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-primary" /> AI Usage
              </h3>
              <span className="text-xs font-black text-primary bg-primary/10 px-2 py-1 rounded-md">
                {userData?.search_count} / {userData?.max_searches}
              </span>
            </div>
            
            <div className="w-full h-3 bg-secondary rounded-full overflow-hidden mb-6">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${searchPercentage}%` }}
                className={`h-full ${searchPercentage > 90 ? 'bg-destructive' : 'bg-primary'}`}
              />
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-body">Free Searches Used</span>
                <span className="font-bold text-foreground">
                  {Math.min(10, userData?.search_count || 0)} / 10
                </span>
              </div>
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted-foreground font-body">Paid Searches Remaining</span>
                <span className="font-bold text-foreground">
                  {Math.max(0, (userData?.max_searches || 10) - (userData?.search_count || 0))}
                </span>
              </div>
            </div>

            <button
              onClick={() => setIsPaymentModalOpen(true)}
              className="w-full mt-6 flex items-center justify-center gap-2 bg-primary text-primary-foreground py-3 rounded-xl font-bold hover:opacity-90 transition-all shadow-md shadow-primary/20"
            >
              <PlusCircle className="w-4 h-4" />
              Get More Searches
            </button>
          </section>

          <section className="bg-card border border-border rounded-3xl p-6 shadow-soft">
            <h3 className="font-heading font-bold text-lg mb-4 flex items-center gap-2">
              <Settings className="w-5 h-5 text-primary" /> {t('preferences')}
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-body text-muted-foreground">Dark Mode</span>
                <div className="w-10 h-5 rounded-full bg-secondary relative cursor-not-allowed">
                  <div className="w-4 h-4 rounded-full bg-white absolute top-0.5 left-0.5 shadow-sm" />
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm font-body text-muted-foreground">AI Email Reports</span>
                <div className="w-10 h-5 rounded-full bg-primary/30 relative cursor-not-allowed">
                  <div className="w-4 h-4 rounded-full bg-primary absolute top-0.5 right-0.5 shadow-sm" />
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Main Forms */}
        <div className="lg:col-span-2 space-y-8">
          {/* Personal Info */}
          <section className="bg-card border border-border rounded-3xl p-8 shadow-soft">
            <h3 className="font-heading font-bold text-xl mb-6 flex items-center gap-2">
              <User className="w-5 h-5 text-primary" /> {t('personalInfo')}
            </h3>
            
            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground flex items-center gap-2">
                    {t('fullName')}
                  </label>
                  <div className="relative">
                    <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                    <input
                      type="text"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                      placeholder="Enter your full name"
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground flex items-center gap-2">
                    {t('username')}
                  </label>
                  <div className="relative">
                    <span className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground font-bold">@</span>
                    <input
                      type="text"
                      value={username}
                      onChange={(e) => setUsername(e.target.value)}
                      className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">{t('email')}</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">Mobile Number</label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="tel"
                    value={mobileNumber}
                    onChange={(e) => setMobileNumber(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                    placeholder="Enter your mobile number"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="flex items-center gap-2 bg-primary text-primary-foreground px-8 py-3 rounded-2xl font-bold hover:opacity-90 transition-all shadow-lg shadow-primary/20 disabled:opacity-50"
              >
                {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                {t('saveChanges')}
              </button>
            </form>
          </section>

          {/* Security */}
          <section className="bg-card border border-border rounded-3xl p-8 shadow-soft">
            <h3 className="font-heading font-bold text-xl mb-6 flex items-center gap-2">
              <Lock className="w-5 h-5 text-primary" /> {t('security')}
            </h3>
            
            <form onSubmit={handleChangePassword} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-foreground">{t('currentPassword')}</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <input
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground">{t('newPassword')}</label>
                  <input
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-bold text-foreground">{t('confirmPassword')}</label>
                  <input
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full px-4 py-3 rounded-xl bg-secondary/50 border border-transparent focus:border-primary focus:bg-background transition-all outline-none"
                    required
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isUpdating}
                className="flex items-center gap-2 bg-secondary text-secondary-foreground px-8 py-3 rounded-2xl font-bold hover:bg-secondary/80 transition-all disabled:opacity-50"
              >
                {isUpdating ? <Loader2 className="w-5 h-5 animate-spin" /> : <ShieldCheck className="w-5 h-5" />}
                {t('changePassword')}
              </button>
            </form>
          </section>
        </div>
      </div>
      
      <PaymentModal 
        isOpen={isPaymentModalOpen} 
        onClose={() => setIsPaymentModalOpen(false)} 
        onSuccess={fetchProfile}
      />
    </div>
  );
};

export default Profile;
