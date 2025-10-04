export interface User {
  id: string;
  email: string;
  fullName: string;
  avatarUrl?: string;
  bio?: string;
  location?: string;
  website?: string;
  phone?: string;
  createdAt?: string;
}

export interface Project {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  title: string;
  description: string;
  materialType: 'plastic' | 'cardboard' | 'metal' | 'glass' | 'e-waste';
  imageUrl: string;
  designUrl?: string;
  arModelUrl?: string;
  likesCount: number;
  viewsCount: number;
  isPublic: boolean;
  status: 'draft' | 'processing' | 'completed';
  createdAt: string;
  updatedAt: string;
}


export interface Comment {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  projectId: string;
  content: string;
  createdAt: string;
}
