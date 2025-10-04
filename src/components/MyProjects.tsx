import { useState, useEffect, useCallback } from 'react';
import { Trash2, Eye } from 'lucide-react';
import { User, Project } from '../types';
import { storageService } from '../lib/storage';
import { ProjectModal } from './ProjectModal';

interface MyProjectsProps {
  user: User;
}

export function MyProjects({ user }: MyProjectsProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [userLikes, setUserLikes] = useState<string[]>([]);

  const loadProjects = useCallback(() => {
    const allProjects = storageService.getProjects();
    setProjects(allProjects.filter(p => p.userId === user.id));
  }, [user.id]);

  useEffect(() => {
    loadProjects();
    setUserLikes(storageService.getLikes(user.id));
  }, [user.id, loadProjects]);

  const handleDelete = (projectId: string) => {
    if (confirm('Are you sure you want to delete this project?')) {
      storageService.deleteProject(projectId);
      loadProjects();
    }
  };

  const handleLike = (projectId: string) => {
    storageService.toggleLike(user.id, projectId);
    setUserLikes(storageService.getLikes(user.id));
  };

  return (
    <>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">My Projects</h1>
          <p className="text-gray-600">Manage and view all your creative projects</p>
        </div>

        {projects.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="text-6xl mb-4">🎨</div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">No projects yet</h3>
            <p className="text-gray-600">Start creating your first project to see it here!</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {projects.map((project) => (
              <div key={project.id} className="bg-white rounded-xl shadow-md overflow-hidden">
                <div className="relative">
                  <img
                    src={project.imageUrl}
                    alt={project.title}
                    className="w-full h-48 object-cover"
                  />
                </div>

                <div className="p-4">
                  <h3 className="font-bold text-lg text-gray-900 mb-1">{project.title}</h3>
                  <p className="text-gray-600 text-sm mb-3 line-clamp-2">{project.description}</p>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Eye className="w-4 h-4" />
                        <span>{project.viewsCount}</span>
                      </div>
                      <span className="capitalize">{project.materialType}</span>
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => setSelectedProject(project)}
                        className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(project.id)}
                        className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {selectedProject && (
        <ProjectModal
          project={selectedProject}
          user={user}
          isLiked={userLikes.includes(selectedProject.id)}
          onLike={() => handleLike(selectedProject.id)}
          onClose={() => setSelectedProject(null)}
        />
      )}
    </>
  );
}
