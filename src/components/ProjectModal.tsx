import { useState, useEffect } from 'react';
import { X, Heart, Eye, MessageCircle, Send, Sparkles } from 'lucide-react';
import { Project, User, Comment } from '../types';
import { storageService } from '../lib/storage';

interface ProjectModalProps {
  project: Project;
  user: User;
  isLiked: boolean;
  onLike: () => void;
  onClose: () => void;
}

export function ProjectModal({ project, user, isLiked, onLike, onClose }: ProjectModalProps) {
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');

  useEffect(() => {
    loadComments();
  }, [project.id]);

  const loadComments = () => {
    setComments(storageService.getComments(project.id));
  };

  const handleAddComment = () => {
    if (!newComment.trim()) return;

    const comment: Comment = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.fullName,
      userAvatar: user.avatarUrl,
      projectId: project.id,
      content: newComment,
      createdAt: new Date().toISOString(),
    };

    storageService.addComment(comment);
    setNewComment('');
    loadComments();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-2xl max-w-6xl w-full max-h-[90vh] overflow-hidden flex flex-col">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <h2 className="text-2xl font-bold text-gray-900">{project.title}</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          <div className="grid md:grid-cols-2 gap-6 p-6">
            <div className="space-y-4">
              <div className="relative rounded-xl overflow-hidden">
                <img
                  src={project.imageUrl}
                  alt={project.title}
                  className="w-full h-64 object-cover"
                />
                <div className="absolute top-3 left-3 bg-white px-3 py-1.5 rounded-full text-sm font-medium">
                  Original Material
                </div>
              </div>

              {project.designUrl && (
                <div className="relative rounded-xl overflow-hidden">
                  <img
                    src={project.designUrl}
                    alt={`${project.title} design`}
                    className="w-full h-64 object-cover"
                  />
                  <div className="absolute top-3 left-3 bg-green-500 text-white px-3 py-1.5 rounded-full text-sm font-medium flex items-center gap-1">
                    <Sparkles className="w-4 h-4" />
                    AI Generated Design
                  </div>
                </div>
              )}

            </div>

            <div className="space-y-6">
              <div>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gray-200 rounded-full flex items-center justify-center">
                    {project.userName[0]}
                  </div>
                  <div>
                    <p className="font-medium text-gray-900">{project.userName}</p>
                    <p className="text-sm text-gray-500">
                      {new Date(project.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                <p className="text-gray-700 leading-relaxed">{project.description}</p>

                <div className="flex items-center gap-6 mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={onLike}
                    className={`flex items-center gap-2 transition-colors ${
                      isLiked ? 'text-red-500' : 'text-gray-500 hover:text-red-500'
                    }`}
                  >
                    <Heart className={`w-6 h-6 ${isLiked ? 'fill-current' : ''}`} />
                    <span className="font-medium">{project.likesCount}</span>
                  </button>

                  <div className="flex items-center gap-2 text-gray-500">
                    <Eye className="w-6 h-6" />
                    <span className="font-medium">{project.viewsCount}</span>
                  </div>

                  <div className="flex items-center gap-2 text-gray-500">
                    <MessageCircle className="w-6 h-6" />
                    <span className="font-medium">{comments.length}</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-gray-200 pt-6">
                <h3 className="font-bold text-lg mb-4">Comments</h3>

                <div className="space-y-4 mb-4 max-h-64 overflow-y-auto">
                  {comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-sm flex-shrink-0">
                        {comment.userName[0]}
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-100 rounded-lg p-3">
                          <p className="font-medium text-sm text-gray-900">{comment.userName}</p>
                          <p className="text-gray-700 text-sm mt-1">{comment.content}</p>
                        </div>
                        <p className="text-xs text-gray-500 mt-1">
                          {new Date(comment.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  ))}

                  {comments.length === 0 && (
                    <p className="text-gray-500 text-center py-4">No comments yet</p>
                  )}
                </div>

                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddComment()}
                    placeholder="Add a comment..."
                    className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
                  />
                  <button
                    onClick={handleAddComment}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    <Send className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
