import React, { useEffect, useState } from 'react';
import { AppData, UserProfile } from './types';
import { getAppData, saveAppData, updateStreak } from './services/storageService';
import { initializeLeaderboard, needsWeeklyReset, resetWeeklyLeaderboard } from './services/leaderboardService';
import { Header } from './components/Header';
import { Button } from './components/Button';

// Placeholder for future components
const ViewPlaceholder: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <div className="max-w-4xl mx-auto mt-24 p-6 bg-white rounded-2xl shadow-sm border border-gray-100 animate-fade-in">
    <h2 className="text-2xl font-bold text-gray-800 mb-4">{title}</h2>
    {children}
  </div>
);

function App() {
  const [data, setData] = useState<AppData | null>(null);
  const [loading, setLoading] = useState(true);

  // Phase 3 Integration: Load data on mount
  useEffect(() => {
    const loadData = () => {
      let currentData = getAppData();

      // Check for weekly leaderboard reset
      if (needsWeeklyReset(currentData.leaderboard.lastReset)) {
        console.log('Performing weekly leaderboard reset...');
        currentData.leaderboard = resetWeeklyLeaderboard(currentData.leaderboard);
        saveAppData(currentData);
      }

      // Check streak if user exists
      if (currentData.user) {
        const updatedUser = updateStreak(currentData.user);
        if (updatedUser.lastActiveDate !== currentData.user.lastActiveDate) {
          currentData.user = updatedUser;
          saveAppData(currentData);
        }
      }

      setData(currentData);
      setLoading(false);
    };

    loadData();
  }, []);

  const handleCreateUser = () => {
    if (!data) return;
    
    // Simulating user creation for Phase 4 testing
    // In Phase 9, this will come from an input field
    const newUser: UserProfile = {
      username: 'Guest_User',
      totalPoints: 0,
      streak: 1,
      lastActiveDate: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      progress: {}
    };

    const newData = { ...data, user: newUser };
    setData(newData);
    saveAppData(newData);
  };

  const handleLogout = () => {
    if (!data) return;
    const newData = { ...data, user: null };
    setData(newData);
    saveAppData(newData);
  };

  if (loading || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F2F2F7]">
        <div className="animate-pulse text-blue-600 font-semibold">Loading Lumina...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F2F2F7] pb-10 font-sans text-gray-900">
      <Header 
        user={data.user} 
        onLogout={handleLogout}
        onOpenAdmin={() => alert('Admin Panel coming in Phase 7')}
      />

      <main className="container mx-auto px-4">
        {!data.user ? (
          <div className="flex flex-col items-center justify-center min-h-[80vh] animate-fade-in">
            <h1 className="text-4xl md:text-5xl font-bold mb-6 text-center bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-cyan-500">
              Memorize Scripture.<br/>Master Your Faith.
            </h1>
            <p className="text-gray-500 text-lg mb-8 max-w-md text-center">
              Lumina uses AI and spaced repetition to help you write God's word on your heart.
            </p>
            <Button onClick={handleCreateUser} className="shadow-lg shadow-blue-200">
              Start Your Journey
            </Button>
          </div>
        ) : (
          <ViewPlaceholder title="Dashboard (Phase 9)">
            <p className="text-gray-600 mb-4">
              Welcome back, <strong>{data.user.username}</strong>! Your data is successfully loaded.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-blue-50 rounded-xl border border-blue-100">
                <h3 className="font-semibold text-blue-800 mb-2">Service Status</h3>
                <ul className="space-y-2 text-sm text-blue-700">
                  <li>✅ Storage Service: Connected</li>
                  <li>✅ Spaced Repetition: Ready</li>
                  <li>✅ Leaderboard: Initialized</li>
                  <li>✅ Gemini AI: Configured</li>
                </ul>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                 <h3 className="font-semibold text-gray-800 mb-2">Next Steps</h3>
                 <p className="text-sm text-gray-600">Proceed to build GameArea.tsx (Phase 5) to implement memorization logic.</p>
              </div>
            </div>
          </ViewPlaceholder>
        )}
      </main>
    </div>
  );
}

export default App;