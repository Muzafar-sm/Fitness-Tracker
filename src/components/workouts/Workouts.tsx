import React, { useState } from 'react';
import { Plus, Search, Calendar, Clock, Dumbbell, BookOpen, History, TrendingUp } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { WorkoutForm } from './WorkoutForm';
import { WorkoutTemplates } from './WorkoutTemplates';
import { WorkoutHistoryComponent } from './WorkoutHistory';
import { Workout, WorkoutTemplate } from '../../types';

export const Workouts: React.FC = () => {
  const { workouts, deleteWorkout } = useData();
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [activeTab, setActiveTab] = useState<'workouts' | 'templates' | 'history'>('workouts');
  const [templates, setTemplates] = useState<WorkoutTemplate[]>([]);
  const [workoutHistory, setWorkoutHistory] = useState<any[]>([]);

  const filteredWorkouts = workouts.filter(workout =>
    workout.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    workout.exercises.some(exercise =>
      exercise.exerciseName.toLowerCase().includes(searchTerm.toLowerCase())
    )
  );

  const handleEdit = (workout: Workout) => {
    setEditingWorkout(workout);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingWorkout(null);
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const handleCreateTemplate = (template: Omit<WorkoutTemplate, 'id' | 'userId' | 'createdAt' | 'useCount'>) => {
    const newTemplate: WorkoutTemplate = {
      ...template,
      id: Date.now().toString(),
      userId: 'current-user',
      createdAt: new Date(),
      useCount: 0
    };
    setTemplates(prev => [...prev, newTemplate]);
  };

  const handleEditTemplate = (template: WorkoutTemplate) => {
    setTemplates(prev => prev.map(t => t.id === template.id ? template : t));
  };

  const handleDeleteTemplate = (templateId: string) => {
    setTemplates(prev => prev.filter(t => t.id !== templateId));
  };

  const handleUseTemplate = (template: WorkoutTemplate) => {
    // Convert template to workout and open workout form
    const workoutFromTemplate: Workout = {
      id: Date.now().toString(),
      userId: 'current-user',
      date: new Date(),
      name: template.name,
      exercises: template.exercises,
      duration: template.estimatedDuration,
      notes: `Created from template: ${template.name}`,
      templateId: template.id
    };
    setEditingWorkout(workoutFromTemplate);
    setShowAddModal(true);
    setActiveTab('workouts');
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Workouts</h1>
          <p className="text-gray-600 mt-1">Track and manage your training sessions</p>
        </div>
        <Button onClick={() => setShowAddModal(true)}>
          <Plus size={20} className="mr-2" />
          Add Workout
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'workouts', label: 'Workouts', icon: Dumbbell },
            { id: 'templates', label: 'Templates', icon: BookOpen },
            { id: 'history', label: 'History', icon: History }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'workouts' && (
        <>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search workouts or exercises..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                icon={<Search size={20} className="text-gray-400" />}
              />
            </div>
          </div>

          {filteredWorkouts.length === 0 ? (
            <Card className="text-center py-12">
              <Dumbbell className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No workouts found</h3>
              <p className="text-gray-600 mb-6">
                {searchTerm ? 'Try adjusting your search terms' : 'Start your fitness journey by adding your first workout'}
              </p>
              {!searchTerm && (
                <Button onClick={() => setShowAddModal(true)}>
                  <Plus size={20} className="mr-2" />
                  Add Your First Workout
                </Button>
              )}
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredWorkouts
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((workout) => (
                  <Card key={workout.id} className="hover:shadow-lg transition-all duration-300">
                    <div className="flex items-start justify-between mb-4">
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {workout.name}
                        </h3>
                        <div className="flex items-center text-sm text-gray-600 space-x-4">
                          <div className="flex items-center">
                            <Calendar size={16} className="mr-1" />
                            {new Date(workout.date).toLocaleDateString()}
                          </div>
                          <div className="flex items-center">
                            <Clock size={16} className="mr-1" />
                            {formatDuration(workout.duration)}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3 mb-4">
                      {workout.exercises.slice(0, 3).map((exercise, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">
                            {exercise.exerciseName}
                          </span>
                          <span className="text-sm text-gray-600">
                            {exercise.sets.length} set{exercise.sets.length !== 1 ? 's' : ''}
                          </span>
                        </div>
                      ))}
                      {workout.exercises.length > 3 && (
                        <p className="text-sm text-gray-500 text-center">
                          +{workout.exercises.length - 3} more exercises
                        </p>
                      )}
                    </div>

                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        onClick={() => handleEdit(workout)}
                        className="flex-1"
                      >
                        Edit
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => deleteWorkout(workout.id)}
                        className="text-red-600 hover:text-red-700"
                      >
                        Delete
                      </Button>
                    </div>
                  </Card>
                ))}
            </div>
          )}
        </>
      )}

      {activeTab === 'templates' && (
        <WorkoutTemplates
          templates={templates}
          onCreateTemplate={handleCreateTemplate}
          onEditTemplate={handleEditTemplate}
          onDeleteTemplate={handleDeleteTemplate}
          onUseTemplate={handleUseTemplate}
        />
      )}

      {activeTab === 'history' && (
        <WorkoutHistoryComponent
          workouts={workouts}
          history={workoutHistory}
        />
      )}

      <Modal
        isOpen={showAddModal}
        onClose={handleCloseModal}
        title={editingWorkout ? 'Edit Workout' : 'Add New Workout'}
        size="lg"
      >
        <WorkoutForm
          workout={editingWorkout}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};