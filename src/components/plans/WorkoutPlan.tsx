import React from 'react';
import { Clock, Target, Zap, Plus } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface WorkoutPlanProps {
  goal: string;
  experience: string;
  workoutsPerWeek: number;
}

export const WorkoutPlan: React.FC<WorkoutPlanProps> = ({
  goal, 
  experience, 
  workoutsPerWeek
}) => {
  const { addWorkoutFromPlan } = useData();

  const getWorkoutPlan = () => {
    const plans = {
      beginner: {
        lose_weight: [
          {
            name: "Full Body Cardio Blast",
            duration: 45,
            difficulty: "Beginner",
            focus: "Fat Burning",
            exercises: [
              { name: "Bodyweight Squats", sets: 3, reps: 15, rest: 60 },
              { name: "Push-ups (Modified)", sets: 3, reps: 10, rest: 60 },
              { name: "Walking Lunges", sets: 3, reps: 12, rest: 60 },
              { name: "Plank Hold", sets: 3, reps: 30, rest: 60 },
              { name: "Jumping Jacks", sets: 3, reps: 20, rest: 60 }
            ]
          },
          {
            name: "Upper Body Strength",
            duration: 40,
            difficulty: "Beginner",
            focus: "Muscle Building",
            exercises: [
              { name: "Wall Push-ups", sets: 3, reps: 12, rest: 60 },
              { name: "Seated Rows", sets: 3, reps: 10, rest: 60 },
              { name: "Shoulder Press", sets: 3, reps: 8, rest: 60 },
              { name: "Tricep Dips", sets: 3, reps: 8, rest: 60 },
              { name: "Arm Circles", sets: 2, reps: 15, rest: 30 }
            ]
          },
          {
            name: "Lower Body Focus",
            duration: 35,
            difficulty: "Beginner",
            focus: "Leg Strength",
            exercises: [
              { name: "Goblet Squats", sets: 3, reps: 12, rest: 60 },
              { name: "Glute Bridges", sets: 3, reps: 15, rest: 60 },
              { name: "Calf Raises", sets: 3, reps: 20, rest: 45 },
              { name: "Side Leg Raises", sets: 3, reps: 12, rest: 45 },
              { name: "Wall Sit", sets: 3, reps: 30, rest: 60 }
            ]
          }
        ],
        build_muscle: [
          {
            name: "Push Day - Chest & Triceps",
            duration: 60,
            difficulty: "Beginner",
            focus: "Upper Body Push",
            exercises: [
              { name: "Push-ups", sets: 3, reps: 10, rest: 90 },
              { name: "Incline Push-ups", sets: 3, reps: 8, rest: 90 },
              { name: "Tricep Dips", sets: 3, reps: 8, rest: 90 },
              { name: "Overhead Press", sets: 3, reps: 10, rest: 90 },
              { name: "Lateral Raises", sets: 3, reps: 12, rest: 60 }
            ]
          },
          {
            name: "Pull Day - Back & Biceps",
            duration: 55,
            difficulty: "Beginner",
            focus: "Upper Body Pull",
            exercises: [
              { name: "Assisted Pull-ups", sets: 3, reps: 6, rest: 120 },
              { name: "Bent Over Rows", sets: 3, reps: 10, rest: 90 },
              { name: "Face Pulls", sets: 3, reps: 12, rest: 60 },
              { name: "Bicep Curls", sets: 3, reps: 12, rest: 60 },
              { name: "Reverse Flyes", sets: 3, reps: 10, rest: 60 }
            ]
          },
          {
            name: "Leg Day - Quads & Glutes",
            duration: 50,
            difficulty: "Beginner",
            focus: "Lower Body",
            exercises: [
              { name: "Goblet Squats", sets: 3, reps: 12, rest: 90 },
              { name: "Romanian Deadlifts", sets: 3, reps: 10, rest: 90 },
              { name: "Lunges", sets: 3, reps: 10, rest: 90 },
              { name: "Leg Press", sets: 3, reps: 15, rest: 90 },
              { name: "Calf Raises", sets: 3, reps: 20, rest: 60 }
            ]
          }
        ]
      },
      intermediate: {
        lose_weight: [
          {
            name: "HIIT Circuit Training",
            duration: 50,
            difficulty: "Intermediate",
            focus: "Fat Burning",
            exercises: [
              { name: "Burpees", sets: 4, reps: 12, rest: 45 },
              { name: "Mountain Climbers", sets: 4, reps: 20, rest: 45 },
              { name: "Jump Squats", sets: 4, reps: 15, rest: 45 },
              { name: "Push-up to T", sets: 4, reps: 10, rest: 45 },
              { name: "High Knees", sets: 4, reps: 30, rest: 60 }
            ]
          },
          {
            name: "Strength & Cardio Combo",
            duration: 55,
            difficulty: "Intermediate",
            focus: "Mixed Training",
            exercises: [
              { name: "Squat to Press", sets: 4, reps: 12, rest: 60 },
              { name: "Renegade Rows", sets: 4, reps: 8, rest: 60 },
              { name: "Reverse Lunges", sets: 4, reps: 12, rest: 60 },
              { name: "Pike Push-ups", sets: 4, reps: 8, rest: 60 },
              { name: "Russian Twists", sets: 4, reps: 20, rest: 45 }
            ]
          }
        ],
        build_muscle: [
          {
            name: "Upper Body Power",
            duration: 70,
            difficulty: "Intermediate",
            focus: "Muscle Building",
            exercises: [
              { name: "Bench Press", sets: 4, reps: 8, rest: 120 },
              { name: "Pull-ups", sets: 4, reps: 8, rest: 120 },
              { name: "Overhead Press", sets: 4, reps: 10, rest: 90 },
              { name: "Barbell Rows", sets: 4, reps: 10, rest: 90 },
              { name: "Dips", sets: 3, reps: 12, rest: 90 }
            ]
          },
          {
            name: "Lower Body Strength",
            duration: 75,
            difficulty: "Intermediate",
            focus: "Leg Development",
            exercises: [
              { name: "Squats", sets: 4, reps: 10, rest: 120 },
              { name: "Deadlifts", sets: 4, reps: 8, rest: 120 },
              { name: "Bulgarian Split Squats", sets: 3, reps: 12, rest: 90 },
              { name: "Hip Thrusts", sets: 3, reps: 15, rest: 90 },
              { name: "Walking Lunges", sets: 3, reps: 16, rest: 60 }
            ]
          }
        ]
      },
      advanced: {
        lose_weight: [
          {
            name: "Advanced HIIT Complex",
            duration: 60,
            difficulty: "Advanced",
            focus: "Maximum Fat Burn",
            exercises: [
              { name: "Burpee Box Jumps", sets: 5, reps: 10, rest: 30 },
              { name: "Thrusters", sets: 5, reps: 12, rest: 30 },
              { name: "Renegade Rows", sets: 5, reps: 10, rest: 30 },
              { name: "Jump Lunges", sets: 5, reps: 16, rest: 30 },
              { name: "Battle Ropes", sets: 5, reps: 30, rest: 60 }
            ]
          }
        ],
        build_muscle: [
          {
            name: "Heavy Compound Focus",
            duration: 90,
            difficulty: "Advanced",
            focus: "Strength & Mass",
            exercises: [
              { name: "Deadlifts", sets: 5, reps: 5, rest: 180 },
              { name: "Squats", sets: 5, reps: 6, rest: 180 },
              { name: "Bench Press", sets: 5, reps: 6, rest: 150 },
              { name: "Pull-ups (Weighted)", sets: 4, reps: 8, rest: 120 },
              { name: "Overhead Press", sets: 4, reps: 8, rest: 120 }
            ]
          }
        ]
      }
    };

    const userPlan = plans[experience as keyof typeof plans]?.[goal as keyof typeof plans.beginner] || 
                     plans.beginner.build_muscle;
    
    return userPlan.slice(0, Math.min(workoutsPerWeek, userPlan.length));
  };

  const workoutPlan = getWorkoutPlan();

  const WorkoutCard: React.FC<{ workout: any }> = ({ workout }) => (
    <Card className="hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between mb-4">
        <div>
          <h4 className="font-semibold text-gray-900 mb-1">{workout.name}</h4>
          <div className="flex items-center space-x-4 text-sm text-gray-600">
            <div className="flex items-center">
              <Clock size={14} className="mr-1" />
              {workout.duration} min
            </div>
            <div className="flex items-center">
              <Target size={14} className="mr-1" />
              {workout.focus}
            </div>
            <div className="flex items-center">
              <Zap size={14} className="mr-1" />
              {workout.difficulty}
            </div>
          </div>
        </div>
      </div>

      <div className="space-y-3 mb-4">
        <h5 className="font-medium text-gray-800">Exercises:</h5>
        {workout.exercises.slice(0, 3).map((exercise: any, index: number) => (
          <div key={index} className="flex justify-between items-center text-sm">
            <span className="text-gray-900">{exercise.name}</span>
            <span className="text-gray-600">
              {exercise.sets}x{exercise.reps} • {exercise.rest}s rest
            </span>
          </div>
        ))}
        {workout.exercises.length > 3 && (
          <p className="text-sm text-gray-500">
            +{workout.exercises.length - 3} more exercises
          </p>
        )}
      </div>

      <Button
        size="sm"
        className="w-full"
        onClick={() => addWorkoutFromPlan({
          name: workout.name,
          date: new Date(),
          duration: workout.duration,
          exercises: workout.exercises.map((ex: any) => ({
            exerciseId: Math.random().toString(),
            exerciseName: ex.name,
            sets: Array(ex.sets).fill(null).map(() => ({
              reps: ex.reps,
              weight: experience === 'beginner' ? 10 : experience === 'intermediate' ? 20 : 30,
              restTime: ex.rest
            })),
            notes: `From ${goal.replace('_', ' ')} ${experience} plan`
          })),
          notes: `Suggested workout from ${goal.replace('_', ' ')} plan`
        })}
      >
        <Plus size={16} className="mr-2" />
        Add to Workouts
      </Button>
    </Card>
  );

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Personalized Workout Plan</h2>
        <p className="text-gray-600">
          {workoutsPerWeek} workouts per week • {experience} level • {goal.replace('_', ' ')} focused
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {workoutPlan.map((workout, index) => (
          <WorkoutCard key={index} workout={workout} />
        ))}
      </div>

      <Card className="bg-gradient-to-r from-blue-50 to-emerald-50 border-blue-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-3">💡 Training Tips</h3>
        <div className="space-y-2 text-sm text-gray-700">
          {experience === 'beginner' && (
            <>
              <p>• Focus on proper form over heavy weights</p>
              <p>• Rest 48-72 hours between training the same muscle groups</p>
              <p>• Start with bodyweight exercises and progress gradually</p>
            </>
          )}
          {experience === 'intermediate' && (
            <>
              <p>• Implement progressive overload by increasing weight or reps weekly</p>
              <p>• Mix compound and isolation exercises for balanced development</p>
              <p>• Track your workouts to monitor progress</p>
            </>
          )}
          {experience === 'advanced' && (
            <>
              <p>• Utilize advanced techniques like drop sets and supersets</p>
              <p>• Periodize your training for optimal results</p>
              <p>• Focus on weak points and muscle imbalances</p>
            </>
          )}
        </div>
      </Card>
    </div>
  );
};