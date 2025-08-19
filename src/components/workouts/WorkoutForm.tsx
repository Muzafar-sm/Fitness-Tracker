import React, { useState } from 'react';
import { Plus, Minus, Search } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Workout, WorkoutExercise, WorkoutSet } from '../../types';

interface WorkoutFormProps {
  workout?: Workout | null;
  onClose: () => void;
}

export const WorkoutForm: React.FC<WorkoutFormProps> = ({
  workout,
  onClose
}) => {
  const { exercises, addWorkout, updateWorkout } = useData();
  const [workoutName, setWorkoutName] = useState(workout?.name || '');
  const [workoutDate, setWorkoutDate] = useState(
    workout?.date ? new Date(workout.date).toISOString().split('T')[0] : 
    new Date().toISOString().split('T')[0]
  );
  const [workoutExercises, setWorkoutExercises] = useState<WorkoutExercise[]>(
    workout?.exercises || []
  );
  const [duration, setDuration] = useState(workout?.duration || 60);
  const [notes, setNotes] = useState(workout?.notes || '');
  const [exerciseSearch, setExerciseSearch] = useState('');

  const filteredExercises = exercises.filter(exercise =>
    exercise.name.toLowerCase().includes(exerciseSearch.toLowerCase())
  );

  const addExercise = (exerciseId: string, exerciseName: string) => {
    const newExercise: WorkoutExercise = {
      exerciseId,
      exerciseName,
      sets: [{ reps: 10, weight: 50 }],
      notes: ''
    };
    setWorkoutExercises([...workoutExercises, newExercise]);
    setExerciseSearch('');
  };

  const removeExercise = (index: number) => {
    setWorkoutExercises(workoutExercises.filter((_, i) => i !== index));
  };

  const updateExercise = (exerciseIndex: number, updates: Partial<WorkoutExercise>) => {
    const updated = workoutExercises.map((exercise, index) =>
      index === exerciseIndex ? { ...exercise, ...updates } : exercise
    );
    setWorkoutExercises(updated);
  };

  const addSet = (exerciseIndex: number) => {
    const exercise = workoutExercises[exerciseIndex];
    const lastSet = exercise.sets[exercise.sets.length - 1];
    const newSet: WorkoutSet = {
      reps: lastSet.reps,
      weight: lastSet.weight,
      restTime: 60
    };
    
    updateExercise(exerciseIndex, {
      sets: [...exercise.sets, newSet]
    });
  };

  const removeSet = (exerciseIndex: number, setIndex: number) => {
    const exercise = workoutExercises[exerciseIndex];
    if (exercise.sets.length > 1) {
      updateExercise(exerciseIndex, {
        sets: exercise.sets.filter((_, i) => i !== setIndex)
      });
    }
  };

  const updateSet = (exerciseIndex: number, setIndex: number, updates: Partial<WorkoutSet>) => {
    const exercise = workoutExercises[exerciseIndex];
    const updatedSets = exercise.sets.map((set, index) =>
      index === setIndex ? { ...set, ...updates } : set
    );
    updateExercise(exerciseIndex, { sets: updatedSets });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!workoutName.trim() || workoutExercises.length === 0) {
      return;
    }

    const workoutData = {
      name: workoutName,
      date: new Date(workoutDate),
      exercises: workoutExercises,
      duration,
      notes
    };

    if (workout) {
      updateWorkout(workout.id, workoutData);
    } else {
      addWorkout(workoutData);
    }

    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Workout Name"
          value={workoutName}
          onChange={(e) => setWorkoutName(e.target.value)}
          placeholder="e.g., Push Day, Leg Day"
          required
        />
        <Input
          label="Date"
          type="date"
          value={workoutDate}
          onChange={(e) => setWorkoutDate(e.target.value)}
          required
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Input
          label="Duration (minutes)"
          type="number"
          value={duration}
          onChange={(e) => setDuration(Number(e.target.value))}
          min="1"
          required
        />
        <Input
          label="Notes (optional)"
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          placeholder="Workout notes..."
        />
      </div>

      {/* Add Exercise Section */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Exercises
        </label>
        <div className="relative mb-4">
          <Input
            placeholder="Search exercises..."
            value={exerciseSearch}
            onChange={(e) => setExerciseSearch(e.target.value)}
            icon={<Search size={20} className="text-gray-400" />}
          />
          {exerciseSearch && (
            <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
              {filteredExercises.map((exercise) => (
                <button
                  key={exercise.id}
                  type="button"
                  onClick={() => addExercise(exercise.id, exercise.name)}
                  className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                >
                  <div className="font-medium text-gray-900">{exercise.name}</div>
                  <div className="text-sm text-gray-600">{exercise.category}</div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Exercise List */}
      <div className="space-y-4">
        {workoutExercises.map((exercise, exerciseIndex) => (
          <Card key={exerciseIndex} padding="sm">
            <div className="flex items-center justify-between mb-4">
              <h4 className="font-medium text-gray-900">{exercise.exerciseName}</h4>
              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => removeExercise(exerciseIndex)}
              >
                <Minus size={16} />
              </Button>
            </div>

            <div className="space-y-2">
              <div className="grid grid-cols-4 gap-2 text-sm font-medium text-gray-600 mb-2">
                <span>Set</span>
                <span>Reps</span>
                <span>Weight (kg)</span>
                <span></span>
              </div>
              
              {exercise.sets.map((set, setIndex) => (
                <div key={setIndex} className="grid grid-cols-4 gap-2 items-center">
                  <span className="text-sm text-gray-600">{setIndex + 1}</span>
                  <Input
                    type="number"
                    value={set.reps}
                    onChange={(e) => updateSet(exerciseIndex, setIndex, { reps: Number(e.target.value) })}
                    min="1"
                    className="text-sm"
                  />
                  <Input
                    type="number"
                    value={set.weight}
                    onChange={(e) => updateSet(exerciseIndex, setIndex, { weight: Number(e.target.value) })}
                    min="0"
                    step="0.5"
                    className="text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeSet(exerciseIndex, setIndex)}
                    disabled={exercise.sets.length === 1}
                  >
                    <Minus size={14} />
                  </Button>
                </div>
              ))}
              
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => addSet(exerciseIndex)}
                className="w-full mt-2"
              >
                <Plus size={16} className="mr-1" />
                Add Set
              </Button>
            </div>
          </Card>
        ))}
      </div>

      <div className="flex space-x-4 pt-4 border-t border-gray-200">
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={!workoutName.trim() || workoutExercises.length === 0}
        >
          {workout ? 'Update Workout' : 'Save Workout'}
        </Button>
      </div>
    </form>
  );
};