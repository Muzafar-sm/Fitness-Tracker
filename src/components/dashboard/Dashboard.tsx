import React from 'react';
import { Calendar, Dumbbell, Utensils, TrendingUp, Target, Award } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { MacroChart } from '../charts/MacroChart';

export const Dashboard: React.FC = () => {
  const { workouts, meals } = useData();
  const { user } = useAuth();

  // Calculate stats for the current week
  const today = new Date();
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - today.getDay());
  
  const thisWeekWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    return workoutDate >= weekStart;
  });

  const todayMeals = meals.filter(meal => {
    const mealDate = new Date(meal.date);
    return mealDate.toDateString() === today.toDateString();
  });

  const todayNutrition = todayMeals.reduce(
    (acc, meal) => {
      meal.entries.forEach(entry => {
        acc.calories += entry.calories;
        acc.protein += entry.protein;
        acc.carbs += entry.carbs;
        acc.fat += entry.fat;
      });
      return acc;
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const totalExercises = thisWeekWorkouts.reduce((acc, workout) => acc + workout.exercises.length, 0);
  const totalSets = thisWeekWorkouts.reduce(
    (acc, workout) => acc + workout.exercises.reduce(
      (setAcc, exercise) => setAcc + exercise.sets.length, 0
    ), 0
  );

  const stats = [
    {
      title: 'Workouts This Week',
      value: thisWeekWorkouts.length,
      target: user?.goals.weeklyWorkouts || 4,
      icon: Dumbbell,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    {
      title: 'Today\'s Calories',
      value: Math.round(todayNutrition.calories),
      target: user?.goals.calories || 2000,
      icon: Utensils,
      color: 'text-emerald-600',
      bgColor: 'bg-emerald-50'
    },
    {
      title: 'Total Exercises',
      value: totalExercises,
      target: null,
      icon: Target,
      color: 'text-orange-600',
      bgColor: 'bg-orange-50'
    },
    {
      title: 'Total Sets',
      value: totalSets,
      target: null,
      icon: Award,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          Welcome back, {user?.name}!
        </h1>
        <p className="text-gray-600">Here's your fitness overview for today</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          const progress = stat.target ? (stat.value / stat.target) * 100 : null;
          
          return (
            <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
              <div className="flex items-center">
                <div className={`p-3 rounded-lg ${stat.bgColor} mr-4`}>
                  <Icon className={`w-6 h-6 ${stat.color}`} />
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                  <p className="text-2xl font-bold text-gray-900">
                    {stat.value}
                    {stat.target && (
                      <span className="text-sm font-normal text-gray-500">
                        /{stat.target}
                      </span>
                    )}
                  </p>
                  {progress !== null && (
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full transition-all duration-300 ${
                            progress >= 100 ? 'bg-emerald-500' : 'bg-blue-500'
                          }`}
                          style={{ width: `${Math.min(progress, 100)}%` }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Today's Macros</h2>
            <p className="text-gray-600">Your macro breakdown for today</p>
          </div>
          
          {todayNutrition.calories > 0 ? (
            <MacroChart
              protein={todayNutrition.protein}
              carbs={todayNutrition.carbs}
              fat={todayNutrition.fat}
              size={250}
            />
          ) : (
            <div className="text-center py-12">
              <Utensils className="w-12 h-12 text-gray-300 mx-auto mb-4" />
              <p className="text-gray-500">No meals logged today</p>
              <p className="text-sm text-gray-400">Start tracking your nutrition!</p>
            </div>
          )}
        </Card>

        <Card>
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-2">Recent Activity</h2>
            <p className="text-gray-600">Your latest workouts and meals</p>
          </div>
          
          <div className="space-y-4">
            {thisWeekWorkouts.slice(0, 3).map((workout, index) => (
              <div key={`workout-${index}`} className="flex items-center p-3 bg-blue-50 rounded-lg">
                <Dumbbell className="w-5 h-5 text-blue-600 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900">{workout.name}</p>
                  <p className="text-sm text-gray-600">
                    {new Date(workout.date).toLocaleDateString()} • {workout.exercises.length} exercises
                  </p>
                </div>
              </div>
            ))}
            
            {todayMeals.slice(0, 2).map((meal, index) => (
              <div key={`meal-${index}`} className="flex items-center p-3 bg-emerald-50 rounded-lg">
                <Utensils className="w-5 h-5 text-emerald-600 mr-3" />
                <div className="flex-1">
                  <p className="font-medium text-gray-900 capitalize">{meal.type}</p>
                  <p className="text-sm text-gray-600">
                    {meal.entries.reduce((acc, entry) => acc + entry.calories, 0)} calories
                  </p>
                </div>
              </div>
            ))}
            
            {thisWeekWorkouts.length === 0 && todayMeals.length === 0 && (
              <div className="text-center py-8">
                <Calendar className="w-12 h-12 text-gray-300 mx-auto mb-4" />
                <p className="text-gray-500">No recent activity</p>
                <p className="text-sm text-gray-400">Start logging your workouts and meals!</p>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
};