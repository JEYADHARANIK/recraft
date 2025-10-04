import { Project, Comment } from '../types';

const PROJECTS_KEY = 'recraft_projects';
const LIKES_KEY = 'recraft_likes';
const COMMENTS_KEY = 'recraft_comments';

export const storageService = {
  // Projects
  getProjects: (): Project[] => {
    return JSON.parse(localStorage.getItem(PROJECTS_KEY) || '[]');
  },

  saveProject: (project: Project) => {
    const projects = storageService.getProjects();
    const existingIndex = projects.findIndex(p => p.id === project.id);

    if (existingIndex !== -1) {
      projects[existingIndex] = project;
    } else {
      projects.push(project);
    }

    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  },

  deleteProject: (projectId: string) => {
    const projects = storageService.getProjects().filter(p => p.id !== projectId);
    localStorage.setItem(PROJECTS_KEY, JSON.stringify(projects));
  },

  // Likes
  getLikes: (userId: string): string[] => {
    const likes = JSON.parse(localStorage.getItem(LIKES_KEY) || '{}');
    return likes[userId] || [];
  },

  toggleLike: (userId: string, projectId: string) => {
    const likes = JSON.parse(localStorage.getItem(LIKES_KEY) || '{}');
    const userLikes = likes[userId] || [];

    if (userLikes.includes(projectId)) {
      likes[userId] = userLikes.filter((id: string) => id !== projectId);
    } else {
      likes[userId] = [...userLikes, projectId];
    }

    localStorage.setItem(LIKES_KEY, JSON.stringify(likes));
    return !userLikes.includes(projectId);
  },

  // Comments
  getComments: (projectId: string): Comment[] => {
    const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY) || '[]');
    return comments.filter((c: Comment) => c.projectId === projectId);
  },

  addComment: (comment: Comment) => {
    const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY) || '[]');
    comments.push(comment);
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(comments));
  },

  deleteComment: (commentId: string) => {
    const comments = JSON.parse(localStorage.getItem(COMMENTS_KEY) || '[]');
    const filtered = comments.filter((c: Comment) => c.id !== commentId);
    localStorage.setItem(COMMENTS_KEY, JSON.stringify(filtered));
  }
};
