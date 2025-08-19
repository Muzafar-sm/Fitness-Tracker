import React, { useState } from 'react';
import { Plus, BookOpen, Clock, Target, Tag, Users, Star, Copy, Edit, Trash2, Search } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { WorkoutTemplate } from '../../types';
import { useData } from '../../contexts/DataContext';

interface WorkoutTemplatesProps {
  templates: WorkoutTemplate[];
  onCreateTemplate: (template: Omit<WorkoutTemplate, 'id' | 'userId' | 'createdAt' | 'useCount'>) => void;
  onEditTemplate: (template: WorkoutTemplate) => void;
  onDeleteTemplate: (templateId: string) => void;
  onUseTemplate: (template: WorkoutTemplate) => void;
}

export const WorkoutTemplates: React.FC<WorkoutTemplatesProps> = ({
  templates,
  onCreateTemplate,
  onEditTemplate,
  onDeleteTemplate,
  onUseTemplate
}) => {
  const { isLoadingExercises } = useData();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<WorkoutTemplate | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredTemplates = templates.filter(template => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || template.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'strength', label: 'Strength' },
    { value: 'cardio', label: 'Cardio' },
    { value: 'flexibility', label: 'Flexibility' },
    { value: 'mixed', label: 'Mixed' }
  ];

  const difficultyColors = {
    beginner: 'text-green-600 bg-green-100',
    intermediate: 'text-yellow-600 bg-yellow-100',
    advanced: 'text-red-600 bg-red-100'
  };

  const handleCreateTemplate = () => {
    setShowCreateModal(true);
    setEditingTemplate(null);
  };

  const handleEditTemplate = (template: WorkoutTemplate) => {
    setEditingTemplate(template);
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingTemplate(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workout Templates</h2>
          <p className="text-gray-600 mt-1">Save and reuse your favorite workout routines</p>
        </div>
        <Button onClick={handleCreateTemplate}>
          <Plus size={20} className="mr-2" />
          Create Template
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            icon={<BookOpen size={20} className="text-gray-400" />}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {categories.map(category => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {/* Templates Grid */}
      {filteredTemplates.length === 0 ? (
        <Card className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your search terms or category filter' 
              : 'Create your first workout template to get started'}
          </p>
          {!searchTerm && selectedCategory === 'all' && (
            <Button onClick={handleCreateTemplate}>
              <Plus size={20} className="mr-2" />
              Create Your First Template
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredTemplates.map((template) => (
            <Card key={template.id} className="hover:shadow-lg transition-all duration-300">
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold text-gray-900 mb-1">
                    {template.name}
                  </h3>
                  {template.description && (
                    <p className="text-sm text-gray-600 mb-2">{template.description}</p>
                  )}
                  <div className="flex items-center space-x-2 mb-3">
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${difficultyColors[template.difficulty]}`}>
                      {template.difficulty}
                    </span>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      {template.category}
                    </span>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditTemplate(template)}
                  >
                    <Edit size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => onDeleteTemplate(template.id)}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>

              <div className="space-y-3 mb-4">
                <div className="flex items-center text-sm text-gray-600">
                  <Clock size={16} className="mr-2" />
                  {template.estimatedDuration} min
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Target size={16} className="mr-2" />
                  {template.exercises.length} exercises
                </div>
                <div className="flex items-center text-sm text-gray-600">
                  <Users size={16} className="mr-2" />
                  Used {template.useCount} times
                </div>
                {template.lastUsed && (
                  <div className="flex items-center text-sm text-gray-600">
                    <Star size={16} className="mr-2" />
                    Last used {new Date(template.lastUsed).toLocaleDateString()}
                  </div>
                )}
              </div>

              {template.tags.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-4">
                  {template.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                    >
                      <Tag size={12} className="mr-1" />
                      {tag}
                    </span>
                  ))}
                  {template.tags.length > 3 && (
                    <span className="text-xs text-gray-500">+{template.tags.length - 3} more</span>
                  )}
                </div>
              )}

              <div className="flex space-x-2">
                <Button
                  onClick={() => onUseTemplate(template)}
                  className="flex-1"
                >
                  <Copy size={16} className="mr-2" />
                  Use Template
                </Button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Template Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        title={editingTemplate ? 'Edit Template' : 'Create Template'}
        size="lg"
      >
        {isLoadingExercises ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading exercise database...</p>
          </div>
        ) : (
          <TemplateForm
            template={editingTemplate}
            onSubmit={(templateData) => {
              if (editingTemplate) {
                onEditTemplate({ ...editingTemplate, ...templateData });
              } else {
                onCreateTemplate(templateData);
              }
              handleCloseModal();
            }}
            onCancel={handleCloseModal}
          />
        )}
      </Modal>
    </div>
  );
};

// Template Form Component
interface TemplateFormProps {
  template?: WorkoutTemplate | null;
  onSubmit: (template: Omit<WorkoutTemplate, 'id' | 'userId' | 'createdAt' | 'useCount'>) => void;
  onCancel: () => void;
}

const TemplateForm: React.FC<TemplateFormProps> = ({ template, onSubmit, onCancel }) => {
  const { exercises, searchExercises, isLoadingExercises } = useData();
  const [formData, setFormData] = useState({
    name: template?.name || '',
    description: template?.description || '',
    estimatedDuration: template?.estimatedDuration || 45,
    difficulty: template?.difficulty || 'beginner',
    category: template?.category || 'strength',
    tags: template?.tags || [],
    isPublic: template?.isPublic || false,
    exercises: template?.exercises || []
  });

  const [newTag, setNewTag] = useState('');
  const [editingExercise, setEditingExercise] = useState<number | null>(null);
  const [exerciseForm, setExerciseForm] = useState({
    name: '',
    sets: [{ reps: 10, weight: 0 }]
  });
  const [exerciseSearch, setExerciseSearch] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Basic validation
    if (!formData.name.trim()) {
      alert('Please enter a template name');
      return;
    }
    
    if (formData.exercises.length === 0) {
      alert('Please add at least one exercise to the template');
      return;
    }
    
    onSubmit(formData);
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const handleExerciseSearch = async (query: string) => {
    setExerciseSearch(query);
    if (query.trim().length > 2) {
      setIsSearching(true);
      try {
        const results = await searchExercises(query);
        setSearchResults(results);
      } catch (error) {
        console.error('Failed to search exercises:', error);
        setSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    } else {
      setSearchResults([]);
    }
  };

  const addExerciseFromSearch = (exercise: any) => {
    const newExercise = {
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      sets: [{ reps: 10, weight: 0 }]
    };
    setFormData(prev => ({
      ...prev,
      exercises: [...prev.exercises, newExercise]
    }));
    setExerciseSearch('');
    setSearchResults([]);
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Template Name *
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Upper Body Strength"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Estimated Duration (minutes)
          </label>
          <Input
            type="number"
            value={formData.estimatedDuration}
            onChange={(e) => setFormData(prev => ({ ...prev, estimatedDuration: parseInt(e.target.value) }))}
            min="15"
            max="180"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Describe your workout template..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty Level
          </label>
          <select
            value={formData.difficulty}
            onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="beginner">Beginner</option>
            <option value="intermediate">Intermediate</option>
            <option value="advanced">Advanced</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="strength">Strength</option>
            <option value="cardio">Cardio</option>
            <option value="flexibility">Flexibility</option>
            <option value="mixed">Mixed</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Add a tag..."
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
          />
          <Button type="button" onClick={addTag} variant="outline">
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-blue-100 text-blue-800"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-2 text-blue-600 hover:text-blue-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isPublic"
          checked={formData.isPublic}
          onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-900">
          Make this template public for other users
        </label>
      </div>

      {/* Exercise Management */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Exercises
        </label>
        <div className="space-y-3">
          {formData.exercises.length === 0 ? (
            <p className="text-gray-500 text-center py-4">No exercises added yet</p>
          ) : (
            formData.exercises.map((exercise, index) => (
              <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <Input
                    value={exercise.exerciseName}
                    onChange={(e) => {
                      const newExercises = [...formData.exercises];
                      newExercises[index] = {
                        ...newExercises[index],
                        exerciseName: e.target.value
                      };
                      setFormData(prev => ({ ...prev, exercises: newExercises }));
                    }}
                    className="mb-2"
                  />
                  <p className="text-sm text-gray-600">{exercise.sets.length} sets</p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setEditingExercise(index);
                      setExerciseForm({
                        name: exercise.exerciseName,
                        sets: exercise.sets
                      });
                    }}
                  >
                    Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const newExercises = [...formData.exercises];
                      newExercises.splice(index, 1);
                      setFormData(prev => ({ ...prev, exercises: newExercises }));
                    }}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove
                  </Button>
                </div>
              </div>
            ))
          )}
          <div className="space-y-3">
            <div className="relative">
              <Input
                placeholder="Search exercises from ExerciseDB..."
                value={exerciseSearch}
                onChange={(e) => handleExerciseSearch(e.target.value)}
                icon={<Search size={20} className="text-gray-400" />}
              />
              {isSearching && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                  <div className="text-center text-gray-500">Searching...</div>
                </div>
              )}
              {searchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                  {searchResults.map((exercise) => (
                    <button
                      key={exercise.id}
                      type="button"
                      onClick={() => addExerciseFromSearch(exercise)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="font-medium text-gray-900">{exercise.name}</div>
                      <div className="text-sm text-gray-600">
                        {exercise.category} • {exercise.difficulty}
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="flex space-x-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  // Add a placeholder exercise that can be edited later
                  const newExercise = {
                    exerciseId: `temp-${Date.now()}`,
                    exerciseName: 'New Exercise',
                    sets: [{ reps: 10, weight: 0 }]
                  };
                  setFormData(prev => ({
                    ...prev,
                    exercises: [...prev.exercises, newExercise]
                  }));
                }}
              >
                <Plus size={16} className="mr-2" />
                Add Custom Exercise
              </Button>
              
              {exercises.length > 0 && (
                <select
                  className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  onChange={(e) => {
                    if (e.target.value) {
                      const selectedExercise = exercises.find(ex => ex.id === e.target.value);
                      if (selectedExercise) {
                        const newExercise = {
                          exerciseId: selectedExercise.id,
                          exerciseName: selectedExercise.name,
                          sets: [{ reps: 10, weight: 0 }]
                        };
                        setFormData(prev => ({
                          ...prev,
                          exercises: [...prev.exercises, newExercise]
                        }));
                      }
                      e.target.value = '';
                    }
                  }}
                >
                  <option value="">Quick Add from Library</option>
                  {exercises.slice(0, 10).map((exercise) => (
                    <option key={exercise.id} value={exercise.id}>
                      {exercise.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>
        </div>
      </div>

      <div className="flex justify-end space-x-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {template ? 'Update Template' : 'Create Template'}
        </Button>
      </div>
    </form>
  );
}; 