import React, { useState, useEffect } from 'react';
import { Navigation } from './components/Navigation';
import { ChatInterface } from './components/ChatInterface';
import { SymptomChecker } from './components/SymptomChecker';
import { Profile } from './components/Profile';
import { DoctorFinder } from './components/DoctorFinder';
import { AppView, UserProfile, IllnessRecord } from './types';

// Dashboard component
interface DashboardProps {
    user: UserProfile;
    setView: (v: AppView) => void;
    illnessHistory: IllnessRecord[];
}

const Dashboard: React.FC<DashboardProps> = ({ user, setView, illnessHistory }) => {
    // Filter active illnesses (those without an end date)
    const activeIllnesses = illnessHistory.filter(r => !r.endDate);

    const formatDate = (isoString: string) => {
        return new Date(isoString).toLocaleDateString(undefined, {
          weekday: 'long',
          month: 'short',
          day: 'numeric'
        });
    };

    return (
        <div className="p-6 pb-28 space-y-8 animate-fade-in">
            <header className="flex justify-between items-center">
            <div>
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Hello, {user.name.split(' ')[0] || 'Friend'} 👋</h1>
                <p className="text-gray-500 dark:text-gray-400 text-sm">Hope you're feeling balanced today.</p>
            </div>
            <div 
                onClick={() => setView(AppView.PROFILE)}
                className="w-12 h-12 rounded-full overflow-hidden border-2 border-white dark:border-dark-800 shadow-md cursor-pointer transition-transform hover:scale-105"
            >
                {user.avatar ? (
                    <img src={user.avatar} alt="Profile" className="w-full h-full object-cover" />
                ) : (
                    <div className="w-full h-full bg-primary-100 dark:bg-primary-900 flex items-center justify-center text-primary-600 dark:text-primary-400 font-bold">
                        {user.name ? user.name[0] : 'U'}
                    </div>
                )}
            </div>
            </header>

            {/* Quick Stats */}
            <div className="flex gap-4">
                <div className="bg-white dark:bg-dark-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 flex-1">
                    <span className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-wider">Visits</span>
                    <p className="text-2xl font-bold text-primary-600 dark:text-primary-400">{user.usageCount || 1}</p>
                </div>
                 <div className="bg-white dark:bg-dark-800 p-4 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 flex-1">
                    <span className="text-gray-400 dark:text-gray-500 text-xs font-bold uppercase tracking-wider">Active</span>
                    <p className="text-2xl font-bold text-yellow-600 dark:text-yellow-400">{activeIllnesses.length}</p>
                </div>
            </div>

            {/* Active Illness Card - Only shows if there are active illnesses */}
            {activeIllnesses.length > 0 && (
                <div className="space-y-3">
                    <h3 className="font-bold text-gray-800 dark:text-white px-1">Active Updates</h3>
                    {activeIllnesses.slice(0, 2).map(record => (
                         <div key={record.id} className="bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/30 p-4 rounded-2xl flex justify-between items-center">
                            <div>
                                <h4 className="font-bold text-yellow-800 dark:text-yellow-400">{record.illness}</h4>
                                <p className="text-xs text-yellow-600 dark:text-yellow-500/80">Since {formatDate(record.startDate)}</p>
                            </div>
                            <button 
                                onClick={() => setView(AppView.PROFILE)}
                                className="bg-white dark:bg-dark-800 text-yellow-700 dark:text-yellow-400 text-xs px-3 py-2 rounded-lg font-bold shadow-sm"
                            >
                                Update
                            </button>
                        </div>
                    ))}
                </div>
            )}

            <div className="grid grid-cols-2 gap-4">
                <button 
                    onClick={() => setView(AppView.CHECKER)}
                    className="bg-emerald-500 hover:bg-emerald-600 dark:bg-emerald-600 dark:hover:bg-emerald-700 text-white p-5 rounded-2xl shadow-lg shadow-emerald-200 dark:shadow-none transition-all text-left flex flex-col justify-between h-36 group"
                >
                    <div className="bg-white/20 w-10 h-10 rounded-full flex items-center justify-center backdrop-blur-sm group-hover:scale-110 transition-transform">
                        <span className="text-xl">🩺</span>
                    </div>
                    <span className="font-bold">Check Symptoms</span>
                </button>
                <button 
                    onClick={() => setView(AppView.CHAT)}
                    className="bg-white dark:bg-dark-800 hover:bg-gray-50 dark:hover:bg-dark-700 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 transition-all text-left flex flex-col justify-between h-36 group"
                >
                    <div className="bg-primary-50 dark:bg-dark-700 w-10 h-10 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                        <span className="text-xl">💬</span>
                    </div>
                    <span className="font-bold text-gray-700 dark:text-gray-200">Health Chat</span>
                </button>
            </div>

            <div className="bg-primary-50 dark:bg-primary-900/20 rounded-2xl p-6 border border-primary-100 dark:border-primary-900/30">
                <h3 className="font-bold text-primary-800 dark:text-primary-300 mb-2">Daily Tip 🌿</h3>
                <p className="text-primary-700 dark:text-primary-200/80 text-sm leading-relaxed">
                    Hydration is key to recovery. Try to drink at least 8 glasses of water today, especially if you're feeling under the weather.
                </p>
            </div>
        </div>
    );
}

const App: React.FC = () => {
  const [currentView, setCurrentView] = useState<AppView>(AppView.DASHBOARD);
  
  const [userProfile, setUserProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('verdant_user');
    return saved ? JSON.parse(saved) : {
        name: '',
        age: '',
        history: '',
        notes: '',
        language: 'en',
        theme: 'light',
        usageCount: 0
    };
  });

  const [illnessHistory, setIllnessHistory] = useState<IllnessRecord[]>(() => {
     const saved = localStorage.getItem('verdant_history');
     return saved ? JSON.parse(saved) : [];
  });

  // Initialize usage count on mount
  useEffect(() => {
      const savedUser = localStorage.getItem('verdant_user');
      let profile = savedUser ? JSON.parse(savedUser) : userProfile;
      
      const updatedProfile = {
          ...profile,
          usageCount: (profile.usageCount || 0) + 1
      };
      
      setUserProfile(updatedProfile);
      localStorage.setItem('verdant_user', JSON.stringify(updatedProfile));
  }, []); // Run once on mount

  // Theme Effect
  useEffect(() => {
    const root = window.document.documentElement;
    if (userProfile.theme === 'dark') {
        root.classList.add('dark');
    } else {
        root.classList.remove('dark');
    }
    localStorage.setItem('verdant_user', JSON.stringify(userProfile));
  }, [userProfile.theme]);

  useEffect(() => {
    localStorage.setItem('verdant_history', JSON.stringify(illnessHistory));
  }, [illnessHistory]);

  const addIllnessRecord = (record: IllnessRecord) => {
    setIllnessHistory(prev => [...prev, record]);
  };

  const updateIllnessRecord = (updatedRecord: IllnessRecord) => {
    setIllnessHistory(prev => prev.map(r => r.id === updatedRecord.id ? updatedRecord : r));
  };

  const renderView = () => {
    switch (currentView) {
      case AppView.DASHBOARD:
        return <Dashboard user={userProfile} setView={setCurrentView} illnessHistory={illnessHistory} />;
      case AppView.CHAT:
        return <ChatInterface />;
      case AppView.CHECKER:
        return <SymptomChecker userProfile={userProfile} addIllnessRecord={addIllnessRecord} />;
      case AppView.DOCTORS:
        return <DoctorFinder />;
      case AppView.PROFILE:
        return (
            <Profile 
                profile={userProfile} 
                setProfile={setUserProfile} 
                history={illnessHistory}
                updateIllness={updateIllnessRecord}
            />
        );
      default:
        return <Dashboard user={userProfile} setView={setCurrentView} illnessHistory={illnessHistory} />;
    }
  };

  return (
    <div className="w-full h-full bg-gray-100 dark:bg-black flex justify-center transition-colors">
      <div className="w-full max-w-md h-full bg-white dark:bg-dark-900 relative shadow-2xl overflow-hidden flex flex-col transition-colors">
        <main className="flex-1 overflow-y-auto scrollbar-hide">
          {renderView()}
        </main>
        <Navigation currentView={currentView} setView={setCurrentView} />
      </div>
    </div>
  );
};

export default App;