import { Recycle, User, LogOut, Bot } from 'lucide-react';
import { User as UserType } from '../types';

interface HeaderProps {
  user: UserType;
  onSignOut: () => void;
  currentView: string;
  onViewChange: (view: string) => void;
}

export function Header({ user, onSignOut, currentView, onViewChange }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center gap-8">
            <button
              onClick={() => onViewChange('discover')}
              className="flex items-center gap-2 text-green-600 hover:text-green-700 transition-colors"
            >
              <Recycle className="w-8 h-8" />
              <span className="text-xl font-bold">ReCraft</span>
            </button>

            <nav className="hidden md:flex gap-1">
              <button
                onClick={() => onViewChange('discover')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'discover'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Discover
              </button>
              <button
                onClick={() => onViewChange('create')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'create'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                Create
              </button>
              <button
                onClick={() => onViewChange('my-projects')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentView === 'my-projects'
                    ? 'bg-green-100 text-green-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                My Projects
              </button>
              <button
                onClick={() => onViewChange('ai-responses')}
                className={`px-4 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 ${
                  currentView === 'ai-responses'
                    ? 'bg-purple-100 text-purple-700'
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <Bot className="w-4 h-4" />
                AI Responses
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            <button
              onClick={() => onViewChange('profile')}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg transition-colors ${
                currentView === 'profile'
                  ? 'bg-gray-100'
                  : 'hover:bg-gray-100'
              }`}
            >
              <User className="w-5 h-5 text-gray-600" />
              <span className="hidden md:block text-sm font-medium text-gray-700">
                {user.fullName}
              </span>
            </button>

            <button
              onClick={onSignOut}
              className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              title="Sign Out"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
