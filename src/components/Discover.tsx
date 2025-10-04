import { useState, useEffect } from 'react';
import { Search } from 'lucide-react';
import { User, Project } from '../types';
import { storageService } from '../lib/storage';
import { ProjectCard } from './ProjectCard';
import { ProjectModal } from './ProjectModal';

interface DiscoverProps {
  user: User;
}

export function Discover({ user }: DiscoverProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterMaterial, setFilterMaterial] = useState<string>('all');
  const [selectedProject, setSelectedProject] = useState<Project | null>(null);
  const [userLikes, setUserLikes] = useState<string[]>([]);

  useEffect(() => {
    loadProjects();
    setUserLikes(storageService.getLikes(user.id));
  }, [user.id]);

  const loadProjects = () => {
    const allProjects = storageService.getProjects();
    setProjects(allProjects.filter(p => p.isPublic));
  };

  const handleLike = (projectId: string) => {
    const liked = storageService.toggleLike(user.id, projectId);
    setUserLikes(storageService.getLikes(user.id));

    const projectsCopy = [...projects];
    const projectIndex = projectsCopy.findIndex(p => p.id === projectId);
    if (projectIndex !== -1) {
      projectsCopy[projectIndex].likesCount += liked ? 1 : -1;
      storageService.saveProject(projectsCopy[projectIndex]);
      setProjects(projectsCopy);
    }
  };

  const filteredProjects = projects.filter(project => {
    const matchesSearch = project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         project.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesMaterial = filterMaterial === 'all' || project.materialType === filterMaterial;
    return matchesSearch && matchesMaterial;
  });

  return (
    <>
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Discover Creative Projects</h1>
          <p className="text-gray-600">Explore amazing designs created from recyclable materials</p>
        </div>

        <div className="bg-white rounded-xl shadow-md p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Search projects..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              />
            </div>

            <select
              value={filterMaterial}
              onChange={(e) => setFilterMaterial(e.target.value)}
              className="px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
            >
              <option value="all">All Materials</option>
              <option value="plastic">Plastic</option>
              <option value="cardboard">Cardboard</option>
              <option value="metal">Metal</option>
              <option value="glass">Glass</option>
              <option value="e-waste">E-Waste</option>
            </select>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              isLiked={userLikes.includes(project.id)}
              onLike={() => handleLike(project.id)}
              onClick={() => setSelectedProject(project)}
            />
          ))}
        </div>

        {filteredProjects.length === 0 && (
          <div className="text-center py-12">
            <p className="text-gray-500 text-lg">No projects found</p>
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
