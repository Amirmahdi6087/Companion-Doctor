import React, { useState, useRef } from 'react';
import { UserProfile, IllnessRecord, AdviceData } from '../types';

interface ProfileProps {
  profile: UserProfile;
  setProfile: (p: UserProfile) => void;
  history: IllnessRecord[];
  updateIllness: (record: IllnessRecord) => void;
}

export const Profile: React.FC<ProfileProps> = ({ profile, setProfile, history, updateIllness }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState(profile);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // State for recovery dialog
  const [recoveryId, setRecoveryId] = useState<string | null>(null);
  const [recoveryDaysInput, setRecoveryDaysInput] = useState<number>(1);

  const handleSave = () => {
    setProfile(formData);
    setIsEditing(false);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData({ ...formData, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const initiateRecovery = (record: IllnessRecord) => {
    const end = new Date();
    const start = new Date(record.startDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    
    setRecoveryDaysInput(diffDays || 1);
    setRecoveryId(record.id);
  };

  const confirmRecovery = () => {
     if (!recoveryId) return;
     const record = history.find(h => h.id === recoveryId);
     if (record) {
         updateIllness({
            ...record,
            endDate: new Date().toISOString(),
            recoveryDays: recoveryDaysInput
         });
     }
     setRecoveryId(null);
  };

  const toggleTheme = () => {
    const newTheme = formData.theme === 'dark' ? 'light' : 'dark';
    const updated = { ...formData, theme: newTheme };
    setFormData(updated);
    setProfile(updated); // Immediate effect
  };

  const renderAdvicePreview = (advice: string | AdviceData | undefined) => {
      if (!advice) return "No advice recorded.";
      if (typeof advice === 'string') return advice;
      return advice.potentialCauses.join(', ');
  };

  const formatDate = (isoString: string) => {
    return new Date(isoString).toLocaleDateString(undefined, {
      weekday: 'long',
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="p-6 pb-28 space-y-8">
      {/* Header */}
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">My Wellness</h2>
        <div className="flex items-center gap-4">
             <button 
                onClick={toggleTheme} 
                className="p-2 bg-gray-100 dark:bg-dark-700 rounded-full text-xl"
                title="Toggle Theme"
             >
                {formData.theme === 'dark' ? '🌙' : '☀️'}
             </button>
            <button
            onClick={() => isEditing ? handleSave() : setIsEditing(true)}
            className="text-primary-600 dark:text-primary-400 font-semibold text-sm hover:text-primary-700"
            >
            {isEditing ? 'Save' : 'Edit'}
            </button>
        </div>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-dark-800 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 overflow-hidden relative">
        <div className="bg-primary-500 p-6 h-32 relative">
             <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/20 rounded-full"></div>
             <div className="absolute -left-6 -bottom-6 w-20 h-20 bg-white/20 rounded-full"></div>
             
             {/* Usage Stat Badge */}
             <div className="absolute top-4 left-4 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-semibold">
                {profile.usageCount || 0} visits
             </div>
        </div>
        
        <div className="px-6 pb-6 mt-[-3rem] flex flex-col items-center relative z-10">
            <div className="relative group">
                <div className="w-24 h-24 bg-white dark:bg-dark-800 rounded-full p-1 shadow-md">
                    <img 
                        src={formData.avatar || "https://via.placeholder.com/150/10b981/FFFFFF?text=U"} 
                        alt="Profile" 
                        className="w-full h-full rounded-full object-cover bg-gray-200 dark:bg-dark-700"
                    />
                </div>
                {isEditing && (
                    <button 
                        onClick={() => fileInputRef.current?.click()}
                        className="absolute bottom-0 right-0 bg-primary-600 text-white p-2 rounded-full shadow-lg hover:bg-primary-700"
                    >
                        📷
                    </button>
                )}
                <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" accept="image/*" />
            </div>

            <div className="text-center mt-3 w-full">
                {isEditing ? (
                    <input 
                        className="bg-gray-50 dark:bg-dark-700 dark:text-white text-center font-bold text-lg rounded px-2 py-1 outline-none w-full border border-gray-200 dark:border-dark-600"
                        value={formData.name}
                        onChange={(e) => setFormData({...formData, name: e.target.value})}
                        placeholder="Your Name"
                    />
                ) : (
                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">{profile.name || 'Guest User'}</h3>
                )}
                 <p className="text-gray-500 dark:text-gray-400 text-sm mt-1">
                    {isEditing ? (
                         <div className="flex justify-center items-center gap-2">
                            <span>Age:</span>
                            <input 
                                className="bg-gray-50 dark:bg-dark-700 dark:text-white rounded px-2 py-1 outline-none w-16 border border-gray-200 dark:border-dark-600"
                                value={formData.age}
                                onChange={(e) => setFormData({...formData, age: e.target.value})}
                            />
                         </div>
                    ) : `${profile.age ? profile.age + ' years old' : 'Age not set'}`}
                 </p>
            </div>
        </div>
        
        <div className="px-6 pb-6 space-y-4 border-t border-gray-100 dark:border-dark-700 pt-4">
            <div>
                <label className="text-xs font-bold text-gray-400 uppercase tracking-wider">Health History</label>
                {isEditing ? (
                    <textarea 
                        className="w-full mt-2 p-3 bg-gray-50 dark:bg-dark-900 rounded-xl border border-gray-200 dark:border-dark-700 text-sm text-gray-700 dark:text-gray-300 focus:ring-primary-500 focus:border-primary-500"
                        rows={2}
                        value={formData.history}
                        onChange={(e) => setFormData({...formData, history: e.target.value})}
                        placeholder="Allergies, conditions..."
                    />
                ) : (
                    <p className="mt-1 text-gray-600 dark:text-gray-300 text-sm">{profile.history || 'No history added.'}</p>
                )}
            </div>
        </div>
      </div>

      {/* Recovery Tracking List */}
      <div className="space-y-4">
        <h3 className="text-lg font-bold text-gray-800 dark:text-white">Recovery History</h3>
        {history.length === 0 && (
            <p className="text-center text-gray-400 dark:text-gray-500 text-sm py-4">No illness records found.</p>
        )}
        {[...history].reverse().map((record) => (
            <div key={record.id} className="bg-white dark:bg-dark-800 p-5 rounded-2xl shadow-sm border border-gray-100 dark:border-dark-700 flex flex-col gap-3">
                <div className="flex justify-between items-start">
                    <div>
                        <h4 className="font-bold text-gray-800 dark:text-gray-100">{record.illness}</h4>
                        <p className="text-xs text-gray-500 dark:text-gray-400 font-medium mt-1">
                            Started: {formatDate(record.startDate)}
                        </p>
                    </div>
                    {record.endDate ? (
                        <span className="bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 text-xs px-2 py-1 rounded-full font-bold">
                            {record.recoveryDays} days
                        </span>
                    ) : (
                        <span className="bg-yellow-100 dark:bg-yellow-900/30 text-yellow-700 dark:text-yellow-300 text-xs px-2 py-1 rounded-full font-bold animate-pulse">
                            Active
                        </span>
                    )}
                </div>
                
                {!record.endDate && (
                    <button 
                        onClick={() => initiateRecovery(record)}
                        className="w-full mt-2 py-2 border-2 border-primary-500 text-primary-600 dark:text-primary-400 rounded-xl text-sm font-bold hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
                    >
                        Mark as Recovered
                    </button>
                )}
                
                {/* Recovery Dialog Overlay */}
                {recoveryId === record.id && (
                    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm animate-fade-in">
                        <div className="bg-white dark:bg-dark-800 p-6 rounded-2xl w-full max-w-xs shadow-2xl border border-gray-100 dark:border-dark-600">
                            <h3 className="font-bold text-lg mb-2 text-gray-800 dark:text-white">Recovery Time</h3>
                            <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">How many days did it take to feel better?</p>
                            <input 
                                type="number" 
                                min="1"
                                value={recoveryDaysInput}
                                onChange={(e) => setRecoveryDaysInput(parseInt(e.target.value) || 1)}
                                className="w-full p-3 border border-gray-200 dark:border-dark-600 rounded-xl mb-4 bg-gray-50 dark:bg-dark-900 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                            />
                            <div className="flex gap-2">
                                <button onClick={() => setRecoveryId(null)} className="flex-1 py-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-dark-700 rounded-xl transition-colors">Cancel</button>
                                <button onClick={confirmRecovery} className="flex-1 py-2 bg-primary-500 text-white rounded-xl font-bold shadow-md shadow-primary-500/30">Confirm</button>
                            </div>
                        </div>
                    </div>
                )}
                
                <details className="text-xs text-gray-500 dark:text-gray-400 cursor-pointer group">
                    <summary className="hover:text-primary-600 dark:hover:text-primary-400 transition-colors list-none font-semibold">View Details</summary>
                    <div className="mt-2 p-3 bg-gray-50 dark:bg-dark-900 rounded-lg text-gray-600 dark:text-gray-300">
                        {renderAdvicePreview(record.adviceRecieved)}
                    </div>
                </details>
            </div>
        ))}
      </div>
    </div>
  );
};