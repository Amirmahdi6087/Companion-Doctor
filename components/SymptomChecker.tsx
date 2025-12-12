import React, { useState } from 'react';
import { analyzeSymptoms } from '../services/geminiService';
import { IllnessRecord, UserProfile, AdviceData } from '../types';

interface SymptomCheckerProps {
  userProfile: UserProfile;
  addIllnessRecord: (record: IllnessRecord) => void;
}

export const SymptomChecker: React.FC<SymptomCheckerProps> = ({ userProfile, addIllnessRecord }) => {
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState<AdviceData | null>(null);
  const [loading, setLoading] = useState(false);
  const [illnessName, setIllnessName] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleAnalysis = async () => {
    if (!symptoms.trim()) return;
    setLoading(true);
    setAnalysis(null);
    setIsSaved(false);
    setErrorMsg('');
    
    const context = `Name: ${userProfile.name}, Age: ${userProfile.age}, History: ${userProfile.history}`;
    
    const result = await analyzeSymptoms(symptoms, context);
    
    if (result) {
        setAnalysis(result);
    } else {
        setErrorMsg("Sorry, I couldn't analyze that right now. Please try being more specific.");
    }
    setLoading(false);
  };

  const saveRecord = () => {
    if (!analysis) return;
    
    const newRecord: IllnessRecord = {
      id: Date.now().toString(),
      illness: illnessName || symptoms.slice(0, 20) + '...',
      symptoms: symptoms,
      adviceRecieved: analysis,
      startDate: new Date().toISOString(),
    };
    
    addIllnessRecord(newRecord);
    setIsSaved(true);
    
    setTimeout(() => {
        setSymptoms('');
        setAnalysis(null);
        setIllnessName('');
        setIsSaved(false);
    }, 2000);
  };

  return (
    <div className="p-6 pb-28 space-y-6">
      <div className="space-y-2">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Symptom Checker</h2>
        <p className="text-gray-500 dark:text-gray-400 text-sm">Describe how you're feeling to get well-organized suggestions.</p>
      </div>

      {!analysis && (
        <div className="space-y-4">
          <textarea
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="E.g., I have a throbbing headache and I feel nauseous..."
            className="w-full h-32 p-4 rounded-2xl border border-gray-200 dark:border-dark-700 bg-white dark:bg-dark-800 text-gray-700 dark:text-gray-200 focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 resize-none transition-all outline-none"
          />
          {errorMsg && <p className="text-red-500 text-sm">{errorMsg}</p>}
          <button
            onClick={handleAnalysis}
            disabled={loading || !symptoms}
            className={`w-full py-4 rounded-xl font-semibold text-white transition-all shadow-md 
              ${loading || !symptoms 
                ? 'bg-gray-300 dark:bg-dark-700 cursor-not-allowed shadow-none' 
                : 'bg-primary-500 hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-500/30 active:scale-[0.98]'}`}
          >
            {loading ? 'Analyzing...' : 'Analyze Symptoms'}
          </button>
        </div>
      )}

      {analysis && (
        <div className="space-y-6 animate-fade-in">
            {/* Structured Results */}
            
            {/* Warning Section */}
            {analysis.redFlags && analysis.redFlags.length > 0 && (
                <div className="bg-red-50 dark:bg-red-900/20 border border-red-100 dark:border-red-900 rounded-2xl p-5">
                    <h3 className="flex items-center gap-2 text-red-700 dark:text-red-300 font-bold mb-3">
                        <span>⚠️</span> Red Flags
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-sm text-red-700 dark:text-red-200">
                        {analysis.redFlags.map((flag, idx) => <li key={idx}>{flag}</li>)}
                    </ul>
                </div>
            )}

            {/* Causes Section */}
            <div className="bg-white dark:bg-dark-800 border border-gray-100 dark:border-dark-700 rounded-2xl p-5 shadow-sm">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 mb-3">Possible Causes</h3>
                <div className="flex flex-wrap gap-2">
                    {analysis.potentialCauses.map((cause, idx) => (
                        <span key={idx} className="px-3 py-1 bg-gray-100 dark:bg-dark-700 text-gray-700 dark:text-gray-300 rounded-lg text-sm">
                            {cause}
                        </span>
                    ))}
                </div>
            </div>

            {/* Remedies Section */}
            <div className="space-y-3">
                <h3 className="font-bold text-gray-800 dark:text-gray-100 px-1">Suggested Remedies</h3>
                {analysis.remedies.map((remedy, idx) => (
                    <div key={idx} className="bg-primary-50 dark:bg-primary-900/10 border border-primary-100 dark:border-primary-900/30 rounded-2xl p-4">
                        <h4 className="font-bold text-primary-800 dark:text-primary-300 mb-1">{remedy.method}</h4>
                        <p className="text-sm text-primary-700 dark:text-primary-200/80 leading-relaxed">{remedy.explanation}</p>
                    </div>
                ))}
            </div>

            {/* Save Section */}
            {!isSaved ? (
                <div className="pt-4 border-t border-gray-100 dark:border-dark-700">
                    <h3 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-2">Save to History</h3>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            placeholder="Illness Name (e.g. Flu)"
                            value={illnessName}
                            onChange={(e) => setIllnessName(e.target.value)}
                            className="flex-1 p-3 rounded-xl border border-gray-200 dark:border-dark-600 bg-white dark:bg-dark-800 text-gray-800 dark:text-white focus:outline-none focus:ring-1 focus:ring-primary-500 text-sm"
                        />
                        <button
                            onClick={saveRecord}
                            className="px-6 bg-primary-500 text-white rounded-xl font-medium hover:bg-primary-600 transition-colors"
                        >
                            Track
                        </button>
                    </div>
                </div>
            ) : (
                <div className="p-4 bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-300 rounded-xl text-center font-medium">
                    ✅ Added to recovery tracker!
                </div>
            )}
          
          <button 
            onClick={() => { setAnalysis(null); setIsSaved(false); }}
            className="w-full text-gray-400 dark:text-gray-500 text-sm hover:text-gray-600 dark:hover:text-gray-300 py-2"
          >
            Start Over
          </button>
        </div>
      )}
    </div>
  );
};