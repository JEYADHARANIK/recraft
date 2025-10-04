import { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { Project, User } from '../types';
import { storageService } from '../lib/storage';

interface CreateProjectProps {
  user: User;
  onProjectCreated: () => void;
}

const MATERIAL_TYPES = [
  { value: 'plastic', label: 'Plastic', emoji: '♻️' },
  { value: 'cardboard', label: 'Cardboard', emoji: '📦' },
  { value: 'metal', label: 'Metal', emoji: '🔩' },
  { value: 'glass', label: 'Glass', emoji: '🪟' },
  { value: 'e-waste', label: 'E-Waste', emoji: '💾' },
];


export function CreateProject({ user, onProjectCreated }: CreateProjectProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [materialType, setMaterialType] = useState<string>('plastic');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageUrl, setImageUrl] = useState('');
  const [processing, setProcessing] = useState(false);
  const [imageError, setImageError] = useState('');
  const [imageLoading, setImageLoading] = useState(false);
  const [imageValid, setImageValid] = useState(false);

  // Handle file selection and validation
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    
    if (!file) {
      setSelectedFile(null);
      setImageUrl('');
      setImageError('');
      setImageValid(false);
      return;
    }

    // Validate file type
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
    if (!allowedTypes.includes(file.type)) {
      setImageError('Please select a valid image file (JPEG, PNG, GIF, or WebP)');
      setImageValid(false);
      return;
    }

    // Validate file size (max 5MB)
    const maxSize = 5 * 1024 * 1024; // 5MB
    if (file.size > maxSize) {
      setImageError('File size must be less than 5MB');
      setImageValid(false);
      return;
    }

    setSelectedFile(file);
    setImageError('');
    setImageLoading(true);

    // Convert file to data URL
    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      setImageUrl(dataUrl);
      setImageValid(true);
      setImageLoading(false);
    };
    reader.onerror = () => {
      setImageError('Failed to read the file. Please try again.');
      setImageValid(false);
      setImageLoading(false);
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate file before submission
    if (!imageValid || !selectedFile) {
      setImageError('Please select a valid image file');
      return;
    }
    
    setProcessing(true);

    // Create project immediately without AI processing
    const project: Project = {
      id: crypto.randomUUID(),
      userId: user.id,
      userName: user.fullName,
      userAvatar: user.avatarUrl,
      title,
      description,
      materialType: materialType as 'plastic' | 'cardboard' | 'metal' | 'glass' | 'e-waste',
      imageUrl,
      designUrl: '', // No AI-generated design
      likesCount: 0,
      viewsCount: 0,
      isPublic: true,
      status: 'completed',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    storageService.saveProject(project);
    setProcessing(false);
    setTitle('');
    setDescription('');
    setSelectedFile(null);
    setImageUrl('');
    setImageError('');
    setImageValid(false);
    onProjectCreated();
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="bg-white rounded-2xl shadow-lg p-8">
        <div className="flex items-center gap-3 mb-6">
          <Sparkles className="w-8 h-8 text-green-600" />
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Create New Project</h2>
            <p className="text-gray-600">Share your creative recycling projects with the community</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Project Title
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Give your project a creative name"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Description
            </label>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-transparent"
              placeholder="Describe what you want to create..."
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Material Type
            </label>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              {MATERIAL_TYPES.map((type) => (
                <button
                  key={type.value}
                  type="button"
                  onClick={() => setMaterialType(type.value)}
                  className={`p-4 border-2 rounded-lg transition-all ${
                    materialType === type.value
                      ? 'border-green-500 bg-green-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="text-3xl mb-1">{type.emoji}</div>
                  <div className="text-sm font-medium text-gray-700">{type.label}</div>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Upload Image
            </label>
            <div className="space-y-4">
              {/* File input */}
              <div className="relative">
                <input
                  type="file"
                  accept="image/jpeg,image/jpg,image/png,image/gif,image/webp"
                  onChange={handleFileChange}
                  required
                  className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-green-50 file:text-green-700 hover:file:bg-green-100 file:cursor-pointer cursor-pointer"
                />
                <div className="mt-1 text-xs text-gray-500">
                  Supported formats: JPEG, PNG, GIF, WebP (Max 5MB)
                </div>
              </div>
              
              {/* Image validation feedback */}
              {imageLoading && (
                <div className="flex items-center gap-2 text-blue-600">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Processing image...</span>
                </div>
              )}
              
              {imageError && (
                <div className="text-red-600 text-sm">
                  {imageError}
                </div>
              )}
              
              {imageValid && !imageLoading && selectedFile && (
                <div className="text-green-600 text-sm">
                  ✓ {selectedFile.name} loaded successfully
                </div>
              )}
              
              {/* Image preview */}
              {imageUrl && imageValid && !imageLoading && (
                <div className="mt-3">
                  <img
                    src={imageUrl}
                    alt="Preview"
                    className="w-full h-48 object-cover rounded-lg border"
                  />
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={processing || (imageUrl ? !imageValid : false)}
            className="w-full bg-green-600 text-white py-4 rounded-lg font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {processing ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                Creating Project...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5" />
                Create Project
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
