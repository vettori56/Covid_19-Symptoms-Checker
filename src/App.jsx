import React, { useState, useEffect } from 'react';
import { Moon, Sun, Activity, TrendingUp, AlertCircle, CheckCircle } from 'lucide-react'

const symptomList = [
  { id: 'fever', label: 'Fever', emoji: '🤒' },
  { id: 'cough', label: 'Cough', emoji: '😷' },
  { id: 'breath', label: 'Shortness of Breath', emoji: '😮‍💨' },
  { id: 'taste', label: 'Loss of Taste/Smell', emoji: '👃' },
  { id: 'body', label: 'Body Aches', emoji: '💪' },
  { id: 'throat', label: 'Sore Throat', emoji: '🤧' },
  { id: 'head', label: 'Headache', emoji: '🤕' },
  { id: 'fatigue', label: 'Fatigue', emoji: '😴' },
  { id: 'diarrhea', label: 'Diarrhea', emoji: '🚽' },
  { id: 'chest', label: 'Chest Pain/Pressure', emoji: '❤️' }
];

export default function App() {
  const [symptoms, setSymptoms] = useState({
    fever: 0, cough: 0, breath: 0, taste: 0, body: 0,
    throat: 0, head: 0, fatigue: 0, diarrhea: 0, chest: 0
  });

  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [timestamp, setTimestamp] = useState(null);

  const [darkMode, setDarkMode] = useState(localStorage.getItem('darkMode') !== 'false');

  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark')
      localStorage.setItem('darkMode', 'true')
    } else {
      document.documentElement.classList.remove('dark')
      localStorage.setItem('darkMode', 'false')
    }
  }, [darkMode]);
  // Live COVID Stats
  const [covidStats, setCovidStats] = useState({
    cases: 0, deaths: 0, recovered: 0, active: 0
  });

  useEffect(() => {
    fetch('https://disease.sh/v3/covid-19/all')
      .then(res => res.json())
      .then(data => setCovidStats(data))
      .catch(err => console.log('API Error:', err));
  }, []);

  // Calculate Risk Percentage
  const calculateRisk = () => {
    const values = Object.values(symptoms);
    const yesCount = values.filter(v => v === 1).length;
    return Math.round((yesCount / 10) * 100);
  };

  const riskPercent = calculateRisk();
  const getRiskLevel = () => {
    if (riskPercent >= 70) return { level: 'High', color: 'text-red-500', bg: 'bg-red-500' };
    if (riskPercent >= 40) return { level: 'Medium', color: 'text-yellow-500', bg: 'bg-yellow-500' };
    return { level: 'Low', color: 'text-green-500', bg: 'bg-green-500' };
  };

  const risk = getRiskLevel();

  const handleToggle = (id, val) => {
    setSymptoms(prev => ({ ...prev, [id]: val }));
  };

  const selectedCount = Object.values(symptoms).filter(v => v === 1).length;
  const totalCount = symptomList.length;
  const progressPercentage = (selectedCount / totalCount) * 100;

  const handleSubmit = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:5000/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(symptoms)
      });

      if (!response.ok) throw new Error('Server error');

      const data = await response.json();
      setResult(data);

      const now = new Date();
      const formattedDate = now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
      const formattedTime = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
      setTimestamp(`${formattedDate}, ${formattedTime}`);

    } catch (err) {
      setError("Server offline. Please ensure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setSymptoms({
      fever: 0, cough: 0, breath: 0, taste: 0, body: 0,
      throat: 0, head: 0, fatigue: 0, diarrhea: 0, chest: 0
    });
    setResult(null);
    setError(null);
    setTimestamp(null);
  };

  return (
    <div className={`min-h-screen font-sans transition-colors duration-300 ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>

      {/* Header Section */}
      <header className="relative overflow-hidden bg-gradient-to-r from-blue-600 to-blue-800 text-white py-12 shadow-lg">
        <div className="absolute top-0 right-0 p-4">
          <button
            onClick={() => setDarkMode(!darkMode)}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 transition-colors backdrop-blur-sm"
            aria-label="Toggle Dark Mode"
          >
            {darkMode ? '☀️' : '🌙'}
          </button>
        </div>
        <div className="max-w-4xl mx-auto px-6 text-center z-10 relative">
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-3 flex items-center justify-center gap-3">
            <span className="text-blue-200">⚕️</span>
            AI COVID-19 Risk Assessment
          </h1>
          <p className="text-blue-100 text-lg md:text-xl font-medium opacity-90">
            Powered by Machine Learning - Logistic Regression Model
          </p>
        </div>
        <div className="absolute -bottom-10 -left-10 w-40 h-40 bg-blue-500 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-blob"></div>
        <div className="absolute top-0 -right-10 w-40 h-40 bg-blue-400 rounded-full mix-blend-multiply filter blur-2xl opacity-50 animate-blob animation-delay-2000"></div>
      </header>

      <main className="max-w-4xl mx-auto px-6 py-10">

        {/* 👇 YAHAN PASTE KARO - LINE 154 PE */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Total Cases</p>
            <p className="text-2xl font-bold text-blue-400">{covidStats.cases.toLocaleString()}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Active Cases</p>
            <p className="text-2xl font-bold text-yellow-400">{covidStats.active.toLocaleString()}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Recovered</p>
            <p className="text-2xl font-bold text-green-400">{covidStats.recovered.toLocaleString()}</p>
          </div>
          <div className="bg-gray-800 p-4 rounded-lg border border-gray-700">
            <p className="text-gray-400 text-sm">Deaths</p>
            <p className="text-2xl font-bold text-red-400">{covidStats.deaths.toLocaleString()}</p>
          </div>
        </div>

        {/* Risk Meter */}
        <div className="bg-gray-800 p-6 rounded-lg border border-gray-700 mb-8">
          <h3 className="text-xl font-bold mb-4 flex items-center gap-2">
            <Activity className="text-blue-400" />
            Risk Assessment
          </h3>
          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32">
              <svg className="w-32 h-32 transform -rotate-90">
                <circle cx="64" cy="64" r="56" stroke="#374151" strokeWidth="12" fill="none" />
                <circle
                  cx="64" cy="64" r="56"
                  stroke="currentColor"
                  strokeWidth="12"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 56}`}
                  strokeDashoffset={`${2 * Math.PI * 56 * (1 - riskPercent / 100)}`}
                  className={risk.color}
                  strokeLinecap="round"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center flex-col">
                <span className="text-3xl font-bold">{riskPercent}%</span>
                <span className={`text-sm ${risk.color}`}>{risk.level}</span>
              </div>
              <div>
                <p className="text-gray-400 mb-2">Based on your symptoms:</p>
                <p className={`text-2xl font-bold ${risk.color}`}>{risk.level} Risk</p>
              </div>
            </div>
          </div>
        </div>

        {/* Instructions Card */}
          <div className={`mb-8 p-6 rounded-2xl shadow-sm border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-blue-100'} transition-all`}>
            <div className="flex items-start gap-4">
              <div className="text-2xl mt-1">🩺</div>
              <div>
                <h2 className="text-xl font-bold mb-1">Instructions</h2>
                <p className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                  Select all symptoms you are experiencing. Answer honestly for accurate results.
                </p>
              </div>
            </div>
          </div>

          {/* Form Section */}
          {!result && (
            <div className="space-y-8 animate-fade-in-up">

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {symptomList.map((symp) => (
                  <div
                    key={symp.id}
                    className={`flex items-center justify-between p-4 rounded-xl border transition-all duration-200 hover:shadow-md hover:-translate-y-1 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} ${symptoms[symp.id] ? 'ring-2 ring-blue-500 border-transparent' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="text-2xl">{symp.emoji}</span>
                      <span className="font-semibold">{symp.label}</span>
                    </div>
                    <div className="flex bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                      <button
                        onClick={() => handleToggle(symp.id, 0)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${!symptoms[symp.id] ? 'bg-white dark:bg-gray-600 shadow-sm text-gray-800 dark:text-white' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                      >
                        No
                      </button>
                      <button
                        onClick={() => handleToggle(symp.id, 1)}
                        className={`px-4 py-1.5 text-sm font-medium rounded-md transition-colors ${symptoms[symp.id] ? 'bg-blue-500 text-white shadow-sm' : 'text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:hover:text-gray-200'}`}
                      >
                        Yes
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Progress and Counter */}
              <div className="bg-gray-200 dark:bg-gray-700 h-2 rounded-full overflow-hidden">
                <div
                  className="h-full bg-blue-500 transition-all duration-500 ease-out"
                  style={{ width: `${progressPercentage}%` }}
                ></div>
              </div>
              <div className="text-center font-medium text-blue-600 dark:text-blue-400">
                {selectedCount} of {totalCount} symptoms selected
              </div>

              {/* Error Message */}
              {error && (
                <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 rounded-xl text-center font-medium animate-pulse">
                  ⚠️ {error}
                </div>
              )}

              {/* Action Button */}
              <div className="flex flex-col items-center gap-3">
                <button
                  onClick={handleSubmit}
                  disabled={loading}
                  className="w-full md:w-auto px-10 py-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-blue-500/30 transition-all transform active:scale-95 disabled:opacity-70 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-2 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Analyzing Data...
                    </>
                  ) : (
                    'Analyze Symptoms'
                  )}
                </button>
                <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                  <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Model trained on 5000+ patient records with 94% accuracy
                </p>
              </div>

            </div>
          )}

          {/* Results Section */}
          {result && (
            <div className="space-y-6 animate-fade-in-up">

              <div className={`p-8 rounded-2xl shadow-xl text-white transform transition-all ${result.prediction === 1
                ? 'bg-gradient-to-br from-red-500 to-red-700'
                : 'bg-gradient-to-br from-green-500 to-green-700'
                }`}>
                <div className="flex flex-col md:flex-row items-center gap-6 text-center md:text-left">
                  <div className="text-6xl md:text-7xl p-4 bg-white/20 rounded-full shadow-inner">
                    {result.prediction === 1 ? '⚠️' : '✅'}
                  </div>
                  <div>
                    <h2 className="text-3xl font-extrabold mb-2">
                      {result.prediction === 1 ? 'High Risk - COVID-19 Positive' : 'Low Risk - COVID-19 Negative'}
                    </h2>
                    <p className="text-lg opacity-90 font-medium">
                      {result.prediction === 1
                        ? 'Isolate immediately and contact your doctor. Get tested ASAP.'
                        : 'Continue following safety precautions. Monitor symptoms.'}
                    </p>
                  </div>
                </div>
              </div>

              {timestamp && (
                <div className="text-center text-sm text-gray-500 dark:text-gray-400 font-medium">
                  Last checked: {timestamp}
                </div>
              )}

              {/* Risk Factors */}
              <div className={`p-6 rounded-2xl border ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'}`}>
                <h3 className="text-lg font-bold mb-4 border-b pb-2 dark:border-gray-700">Common Risk Factors to Watch</h3>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Older age (65+)</li>
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Lung problems, including asthma</li>
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Heart disease</li>
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Brain and nervous system conditions</li>
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Diabetes and obesity</li>
                  <li className="flex items-center gap-2"><span className="text-blue-500">•</span> Weakened immune system</li>
                </ul>
              </div>

              <div className="flex justify-center pt-4">
                <button
                  onClick={handleReset}
                  className={`px-8 py-3 font-semibold rounded-xl transition-all shadow-md hover:shadow-lg ${darkMode
                    ? 'bg-gray-700 hover:bg-gray-600 text-white'
                    : 'bg-white hover:bg-gray-50 text-gray-800 border border-gray-200'
                    }`}
                >
                  Check Again
                </button>
              </div>

            </div>
          )}

      </main>

      {/* Footer */}
      <footer className={`mt-12 py-8 border-t ${darkMode ? 'bg-gray-900 border-gray-800' : 'bg-gray-100 border-gray-200'} text-center px-6`}>
        <div className="max-w-3xl mx-auto space-y-4">
          <p className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <span className="mr-1">⚕️</span>
            <strong>Disclaimer:</strong> This tool is for educational purposes only. Not a substitute for professional medical advice, diagnosis, or treatment.
          </p>
          <div className="flex flex-wrap justify-center gap-2 mt-4">
            <span className="px-3 py-1 bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300 text-xs font-bold rounded-full">React</span>
            <span className="px-3 py-1 bg-teal-100 text-teal-800 dark:bg-teal-900/30 dark:text-teal-300 text-xs font-bold rounded-full">Tailwind</span>
            <span className="px-3 py-1 bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300 text-xs font-bold rounded-full">Flask</span>
            <span className="px-3 py-1 bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-300 text-xs font-bold rounded-full">Scikit-learn</span>
          </div>
        </div>
      </footer>

      {/* Basic Keyframe Animations for inline use without external CSS */}
      <style dangerouslySetInnerHTML={{
        __html: `
        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fade-in-up 0.6s ease-out forwards;
        }
        @keyframes blob {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(30px, -50px) scale(1.1); }
          66% { transform: translate(-20px, 20px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }
        .animate-blob {
          animation: blob 7s infinite;
        }
        .animation-delay-2000 {
          animation-delay: 2s;
        }
      `}} />
    </div>
  );
}
