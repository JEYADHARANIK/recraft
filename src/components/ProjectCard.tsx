import { Heart, Eye, MessageCircle, Sparkles } from 'lucide-react';
import { Project } from '../types';

interface ProjectCardProps {
  project: Project;
  isLiked: boolean;
  onLike: () => void;
  onClick: () => void;
}

export function ProjectCard({ project, isLiked, onLike, onClick }: ProjectCardProps) {
  const materialEmoji = {
    plastic: '♻️',
    cardboard: '📦',
    metal: '🔩',
    glass: '🪟',
    'e-waste': '💾',
  };

  return (
    <div className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition-shadow cursor-pointer">
      <div onClick={onClick} className="relative">
        <img
          src={project.imageUrl}
          alt={project.title}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-2 left-2 bg-white px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1">
          <span>{materialEmoji[project.materialType]}</span>
          <span className="capitalize">{project.materialType}</span>
        </div>
      </div>

      <div className="p-4">
        <h3 className="font-bold text-lg text-gray-900 mb-1">{project.title}</h3>
        <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>

        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-1 text-gray-600">
            <div className="w-6 h-6 bg-gray-200 rounded-full flex items-center justify-center text-xs">
              {project.userName[0]}
            </div>
            <span>{project.userName}</span>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                onLike();
              }}
              className={`flex items-center gap-1 transition-colors ${
                isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
              }`}
            >
              <Heart className={`w-5 h-5 ${isLiked ? 'fill-current' : ''}`} />
              <span className="font-medium">{project.likesCount}</span>
            </button>

            <div className="flex items-center gap-1 text-gray-500">
              <Eye className="w-5 h-5" />
              <span className="font-medium">{project.viewsCount}</span>
            </div>

            <div className="flex items-center gap-1 text-gray-500">
              <MessageCircle className="w-5 h-5" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
