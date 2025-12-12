import React, { useState } from 'react';
import { findLocalDoctors } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

export const DoctorFinder: React.FC = () => {
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<{ text: string, groundingChunks: any[] } | null>(null);
  const [locationStatus, setLocationStatus] = useState<'idle' | 'locating' | 'done' | 'error'>('idle');
  const [coords, setCoords] = useState<{lat: number, lng: number} | undefined>(undefined);

  const handleLocate = () => {
    setLocationStatus('locating');
    if (!navigator.geolocation) {
        setLocationStatus('error');
        return;
    }
    navigator.geolocation.getCurrentPosition(
        (position) => {
            setCoords({
                lat: position.coords.latitude,
                lng: position.coords.longitude
            });
            setLocationStatus('done');
        },
        () => setLocationStatus('error')
    );
  };

  const handleSearch = async () => {
    if (!query.trim()) return;
    setLoading(true);
    setResults(null);
    const result = await findLocalDoctors(query, coords);
    setResults(result);
    setLoading(false);
  };

  return (
    <div className="flex flex-col h-full bg-gray-50 dark:bg-dark-900 transition-colors">
      <div className="p-6 bg-white dark:bg-dark-800 shadow-sm border-b border-gray-100 dark:border-dark-700 z-10 sticky top-0">
        <h2 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Find Care</h2>
        
        <div className="flex gap-2 mb-4">
            <button 
                onClick={handleLocate}
                className={`flex-shrink-0 px-4 py-3 rounded-xl border font-medium text-sm transition-all flex items-center gap-2
                ${locationStatus === 'done' 
                    ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-900 text-green-700 dark:text-green-300' 
                    : 'bg-white dark:bg-dark-700 border-gray-200 dark:border-dark-600 text-gray-600 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-dark-600'}`}
            >
                {locationStatus === 'locating' ? '...' : '📍 Near Me'}
            </button>
            <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Type (e.g. 'Cardiologist')"
                className="flex-1 bg-gray-50 dark:bg-dark-700 border-transparent focus:bg-white dark:focus:bg-dark-800 border focus:border-primary-500 rounded-xl px-4 text-gray-800 dark:text-white focus:outline-none transition-all"
            />
        </div>
        <button
            onClick={handleSearch}
            disabled={loading || !query}
            className="w-full bg-primary-500 text-white font-bold py-3 rounded-xl hover:bg-primary-600 hover:shadow-lg hover:shadow-primary-500/30 transition-all disabled:opacity-50"
        >
            {loading ? 'Searching...' : 'Find Doctors'}
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-6 pb-28">
        {!results && !loading && (
            <div className="text-center mt-12 opacity-50 dark:opacity-30">
                <div className="text-6xl mb-4">🏥</div>
                <p className="text-gray-600 dark:text-gray-400">Search for specialists or general practitioners in your area.</p>
            </div>
        )}

        {results && (
            <div className="space-y-6">
                 {/* Render Text Response */}
                <div className="prose prose-emerald prose-sm max-w-none text-gray-600 dark:text-gray-300">
                    <ReactMarkdown>{results.text}</ReactMarkdown>
                </div>

                {/* Render Grounding Sources nicely */}
                {results.groundingChunks && results.groundingChunks.length > 0 && (
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-800 dark:text-white">Locations Found</h3>
                        {results.groundingChunks.map((chunk, index) => {
                            const title = chunk.web?.title || `Result ${index + 1}`;
                            const uri = chunk.web?.uri;

                            return uri ? (
                                <a 
                                    key={index} 
                                    href={uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="block bg-white dark:bg-dark-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-dark-700 hover:shadow-md hover:border-primary-300 dark:hover:border-primary-700 transition-all flex items-center justify-between group"
                                >
                                    <span className="font-medium text-gray-800 dark:text-gray-200 group-hover:text-primary-600 dark:group-hover:text-primary-400 truncate">{title}</span>
                                    <span className="text-gray-400 dark:text-gray-500">↗</span>
                                </a>
                            ) : null;
                        })}
                    </div>
                )}
            </div>
        )}
      </div>
    </div>
  );
};