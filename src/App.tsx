import { useState, useEffect } from 'react';
import { Auth } from './components/Auth';
import { Header } from './components/Header';
import { Discover } from './components/Discover';
import { CreateProject } from './components/CreateProject';
import { MyProjects } from './components/MyProjects';
import { Profile } from './components/Profile';
import { AIResponses } from './components/AIResponses';
import { authService } from './lib/auth';
import { User } from './types';

function App() {
  const [user, setUser] = useState<User | null>(null);
  const [currentView, setCurrentView] = useState<string>('discover');

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  }, []);

  const handleAuthSuccess = () => {
    const currentUser = authService.getCurrentUser();
    setUser(currentUser);
  };

  const handleSignOut = () => {
    authService.signOut();
    setUser(null);
  };

  const handleUserUpdate = (updatedUser: User) => {
    setUser(updatedUser);
  };

  if (!user) {
    return <Auth onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <Header
        user={user}
        onSignOut={handleSignOut}
        currentView={currentView}
        onViewChange={setCurrentView}
      />

      <main className="flex-1 py-8 px-4 sm:px-6 lg:px-8">
        {currentView === 'discover' && <Discover user={user} />}
        {currentView === 'create' && (
          <CreateProject
            user={user}
            onProjectCreated={() => setCurrentView('my-projects')}
          />
        )}
        {currentView === 'my-projects' && <MyProjects user={user} />}
        {currentView === 'ai-responses' && <AIResponses user={user} />}
        {currentView === 'profile' && (
          <Profile user={user} onUpdate={handleUserUpdate} />
        )}
      </main>

      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center text-sm text-gray-600">
            <p className="font-medium mb-1">ReCraft - Transforming Waste into Creative Designs</p>
            <p>Aligned with SDG 9: Industry, Innovation & Infrastructure</p>
            <p className="mt-2">HACKTRIX'25 | Team: Swift Coders</p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
