import React, { useState } from 'react';
import { TrendingUp, Calendar, Target, Award } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { ProgressChart } from '../charts/ProgressChart';

export const Progress: React.FC = () => {
  const { workouts, meals } = useData();
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'year'>('month');

  // Calculate progress data
  const now = new Date();
  const getRangeStart = (range: string) => {
    const date = new Date(now);
    switch (range) {
      case 'week':
        date.setDate(date.getDate() - 7);
        break;
      case 'month':
        date.setMonth(date.getMonth() - 1);
        break;
      case 'year':
        date.setFullYear(date.getFullYear() - 1);
        break;
      default:
        date.setMonth(date.getMonth() - 1);
    }
    return date;
  };

  const rangeStart = getRangeStart(timeRange);
  const workoutsInRange = workouts.filter(w => new Date(w.date) >= rangeStart);
  const mealsInRange = meals.filter(m => new Date(m.date) >= rangeStart);

  // Group workouts by week for charting
  const workoutsByWeek = workoutsInRange.reduce((acc, workout) => {
    const weekStart = new Date(workout.date);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!acc[weekKey]) {
      acc[weekKey] = [];
    }
    acc[weekKey].push(workout);
    return acc;
  }, {} as Record<string, typeof workouts>);

  const workoutChartData = Object.entries(workoutsByWeek)
    .map(([date, workouts]) => ({
      date: new Date(date).toLocaleDateString(),
      value: workouts.length
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Calculate average daily calories
  const dailyCalories = mealsInRange.reduce((acc, meal) => {
    const dateKey = new Date(meal.date).toISOString().split('T')[0];
    const mealCalories = meal.entries.reduce((total, entry) => total + entry.calories, 0);
    
    if (!acc[dateKey]) {
      acc[dateKey] = 0;
    }
    acc[dateKey] += mealCalories;
    return acc;
  }, {} as Record<string, number>);

  const calorieChartData = Object.entries(dailyCalories)
    .map(([date, calories]) => ({
      date: new Date(date).toLocaleDateString(),
      value: calories
    }))
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(-14); // Show last 14 days

  // Calculate stats
  const totalWorkouts = workoutsInRange.length;
  const totalExercises = workoutsInRange.reduce((acc, w) => acc + w.exercises.length, 0);
  const totalSets = workoutsInRange.reduce(
    (acc, w) => acc + w.exercises.reduce((setAcc, e) => setAcc + e.sets.length, 0),
    0
  );
  const averageCalories = Object.values(dailyCalories).reduce((a, b) => a + b, 0) / 
    Math.max(Object.keys(dailyCalories).length, 1);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Progress</h1>
          <p className="text-gray-600 mt-1">Track your fitness journey and achievements</p>
        </div>
        
        <div className="flex space-x-2">
          {(['week', 'month', 'year'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range.charAt(0).toUpperCase() + range.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-50 mr-4">
              <Target className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Workouts</p>
              <p className="text-2xl font-bold text-gray-900">{totalWorkouts}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-emerald-50 mr-4">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Exercises</p>
              <p className="text-2xl font-bold text-gray-900">{totalExercises}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-50 mr-4">
              <Award className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Sets</p>
              <p className="text-2xl font-bold text-gray-900">{totalSets}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-50 mr-4">
              <Calendar className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Daily Calories</p>
              <p className="text-2xl font-bold text-gray-900">{Math.round(averageCalories)}</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <Card>
          <ProgressChart
            data={workoutChartData}
            title="Workouts Per Week"
            color="#3B82F6"
          />
        </Card>

        <Card>
          <ProgressChart
            data={calorieChartData}
            title="Daily Calories (Last 14 Days)"
            color="#10B981"
            unit=" cal"
          />
        </Card>
      </div>

      {/* Achievements */}
      <Card>
        <div className="mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Recent Achievements</h2>
          <p className="text-gray-600">Your fitness milestones and streaks</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
            <div className="flex items-center mb-2">
              <Award className="w-5 h-5 text-blue-600 mr-2" />
              <span className="font-medium text-blue-900">Consistency Champion</span>
            </div>
            <p className="text-sm text-blue-700">
              {totalWorkouts > 0 ? `${totalWorkouts} workouts completed!` : 'Start your first workout!'}
            </p>
          </div>

          <div className="bg-gradient-to-r from-emerald-50 to-emerald-100 p-4 rounded-lg border border-emerald-200">
            <div className="flex items-center mb-2">
              <Target className="w-5 h-5 text-emerald-600 mr-2" />
              <span className="font-medium text-emerald-900">Nutrition Tracker</span>
            </div>
            <p className="text-sm text-emerald-700">
              {Object.keys(dailyCalories).length > 0 ? 
                `${Object.keys(dailyCalories).length} days of nutrition logged!` : 
                'Start tracking your meals!'
              }
            </p>
          </div>

          <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg border border-orange-200">
            <div className="flex items-center mb-2">
              <TrendingUp className="w-5 h-5 text-orange-600 mr-2" />
              <span className="font-medium text-orange-900">Progress Maker</span>
            </div>
            <p className="text-sm text-orange-700">
              {totalSets > 0 ? `${totalSets} total sets completed!` : 'Complete your first set!'}
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};