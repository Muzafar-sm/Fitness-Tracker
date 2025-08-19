import React, { useState } from 'react';
import { Calendar, TrendingUp, Target, Award, BarChart3, Clock, Dumbbell, Zap, Star } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Workout, WorkoutHistory } from '../../types';

interface WorkoutHistoryProps {
  workouts: Workout[];
  history: WorkoutHistory[];
}

export const WorkoutHistoryComponent: React.FC<WorkoutHistoryProps> = ({ workouts, history }) => {
  const [timeRange, setTimeRange] = useState<'week' | 'month' | '3months' | 'year'>('month');
  const [selectedWorkout, setSelectedWorkout] = useState<string>('all');

  // Calculate date range
  const getDateRange = (range: string) => {
    const now = new Date();
    const start = new Date(now);
    
    switch (range) {
      case 'week':
        start.setDate(start.getDate() - 7);
        break;
      case 'month':
        start.setMonth(start.getMonth() - 1);
        break;
      case '3months':
        start.setMonth(start.getMonth() - 3);
        break;
      case 'year':
        start.setFullYear(start.getFullYear() - 1);
        break;
    }
    
    return { start, end: now };
  };

  const { start, end } = getDateRange(timeRange);
  
  // Filter workouts by date range
  const filteredWorkouts = workouts.filter(workout => {
    const workoutDate = new Date(workout.date);
    return workoutDate >= start && workoutDate <= end;
  });

  // Calculate performance metrics
  const calculatePerformance = (workout: Workout) => {
    let totalVolume = 0;
    let totalReps = 0;
    let totalWeight = 0;
    let maxWeight = 0;
    let exerciseCount = 0;

    workout.exercises.forEach(exercise => {
      exercise.sets.forEach(set => {
        totalVolume += set.weight * set.reps;
        totalReps += set.reps;
        totalWeight += set.weight;
        maxWeight = Math.max(maxWeight, set.weight);
        exerciseCount++;
      });
    });

    return {
      totalVolume,
      totalReps,
      averageWeight: exerciseCount > 0 ? totalWeight / exerciseCount : 0,
      maxWeight,
      exerciseCount
    };
  };

  // Calculate trends
  const calculateTrends = () => {
    const sortedWorkouts = [...filteredWorkouts].sort((a, b) => 
      new Date(a.date).getTime() - new Date(b.date).getTime()
    );

    if (sortedWorkouts.length < 2) return null;

    const firstWorkout = calculatePerformance(sortedWorkouts[0]);
    const lastWorkout = calculatePerformance(sortedWorkouts[sortedWorkouts.length - 1]);

    return {
      volumeChange: ((lastWorkout.totalVolume - firstWorkout.totalVolume) / firstWorkout.totalVolume) * 100,
      weightChange: ((lastWorkout.averageWeight - firstWorkout.averageWeight) / firstWorkout.averageWeight) * 100,
      frequencyChange: sortedWorkouts.length - 1 // Assuming weekly frequency
    };
  };

  const trends = calculateTrends();

  // Group workouts by week for charting
  const workoutsByWeek = filteredWorkouts.reduce((acc, workout) => {
    const weekStart = new Date(workout.date);
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    const weekKey = weekStart.toISOString().split('T')[0];
    
    if (!acc[weekKey]) {
      acc[weekKey] = [];
    }
    acc[weekKey].push(workout);
    return acc;
  }, {} as Record<string, typeof workouts>);

  const weeklyData = Object.entries(workoutsByWeek)
    .map(([date, workouts]) => {
      const totalVolume = workouts.reduce((acc, w) => {
        const perf = calculatePerformance(w);
        return acc + perf.totalVolume;
      }, 0);
      
      return {
        date: new Date(date).toLocaleDateString(),
        volume: totalVolume,
        count: workouts.length
      };
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  // Personal records
  const personalRecords = filteredWorkouts.reduce((acc, workout) => {
    workout.exercises.forEach(exercise => {
      exercise.sets.forEach(set => {
        const key = exercise.exerciseName;
        if (!acc[key] || set.weight > acc[key].weight) {
          acc[key] = {
            exerciseName: key,
            weight: set.weight,
            reps: set.reps,
            date: workout.date
          };
        }
      });
    });
    return acc;
  }, {} as Record<string, { exerciseName: string; weight: number; reps: number; date: Date }>);

  const recordsList = Object.values(personalRecords).sort((a, b) => b.weight - a.weight);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Workout History</h2>
          <p className="text-gray-600 mt-1">Track your performance and progress over time</p>
        </div>
        
        <div className="flex space-x-2">
          {(['week', 'month', '3months', 'year'] as const).map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'primary' : 'outline'}
              size="sm"
              onClick={() => setTimeRange(range)}
            >
              {range === '3months' ? '3M' : range.charAt(0).toUpperCase() + range.slice(1)}
            </Button>
          ))}
        </div>
      </div>

      {/* Performance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-blue-50 mr-4">
              <Dumbbell className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Workouts</p>
              <p className="text-2xl font-bold text-gray-900">{filteredWorkouts.length}</p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-emerald-50 mr-4">
              <TrendingUp className="w-6 h-6 text-emerald-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Total Volume</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredWorkouts.reduce((acc, w) => acc + calculatePerformance(w).totalVolume, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-orange-50 mr-4">
              <Target className="w-6 h-6 text-orange-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Avg Weight</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredWorkouts.length > 0 
                  ? Math.round(filteredWorkouts.reduce((acc, w) => acc + calculatePerformance(w).averageWeight, 0) / filteredWorkouts.length)
                  : 0
                } lbs
              </p>
            </div>
          </div>
        </Card>

        <Card>
          <div className="flex items-center">
            <div className="p-3 rounded-lg bg-purple-50 mr-4">
              <Zap className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-gray-600">Max Weight</p>
              <p className="text-2xl font-bold text-gray-900">
                {filteredWorkouts.length > 0 
                  ? Math.max(...filteredWorkouts.map(w => calculatePerformance(w).maxWeight))
                  : 0
                } lbs
              </p>
            </div>
          </div>
        </Card>
      </div>

      {/* Trends */}
      {trends && (
        <Card>
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Trends</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <p className="text-sm text-gray-600">Volume Change</p>
              <p className={`text-xl font-bold ${trends.volumeChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trends.volumeChange >= 0 ? '+' : ''}{trends.volumeChange.toFixed(1)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Weight Change</p>
              <p className={`text-xl font-bold ${trends.weightChange >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {trends.weightChange >= 0 ? '+' : ''}{trends.weightChange.toFixed(1)}%
              </p>
            </div>
            <div className="text-center">
              <p className="text-sm text-gray-600">Frequency</p>
              <p className="text-xl font-bold text-blue-600">
                {trends.frequencyChange} workouts
              </p>
            </div>
          </div>
        </Card>
      )}

      {/* Weekly Progress Chart */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Weekly Progress</h3>
        <div className="h-64 flex items-end justify-between space-x-2">
          {weeklyData.map((week, index) => {
            const maxVolume = Math.max(...weeklyData.map(w => w.volume));
            const height = maxVolume > 0 ? (week.volume / maxVolume) * 100 : 0;
            
            return (
              <div key={index} className="flex-1 flex flex-col items-center">
                <div className="w-full bg-gray-200 rounded-t" style={{ height: `${height}%` }}>
                  <div className="w-full bg-blue-500 rounded-t transition-all duration-300" style={{ height: '100%' }} />
                </div>
                <div className="text-xs text-gray-600 mt-2 text-center">
                  <div className="font-medium">{week.count}</div>
                  <div className="text-xs">workouts</div>
                </div>
                <div className="text-xs text-gray-500 mt-1">{week.date}</div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Personal Records */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Personal Records</h3>
        {recordsList.length === 0 ? (
          <p className="text-gray-500 text-center py-8">No personal records yet. Keep working out to set new PRs!</p>
        ) : (
          <div className="space-y-3">
            {recordsList.slice(0, 10).map((record, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center">
                  <Award className="w-5 h-5 text-yellow-500 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">{record.exerciseName}</p>
                    <p className="text-sm text-gray-600">
                      {record.weight} lbs × {record.reps} reps
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-500">
                    {new Date(record.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>

      {/* Recent Workouts */}
      <Card>
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Workouts</h3>
        <div className="space-y-3">
          {filteredWorkouts
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
            .slice(0, 5)
            .map((workout) => {
              const perf = calculatePerformance(workout);
              return (
                <div key={workout.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <Calendar className="w-5 h-5 text-blue-500 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">{workout.name}</p>
                      <p className="text-sm text-gray-600">
                        {perf.exerciseCount} exercises, {perf.totalVolume.toLocaleString()} total volume
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-500">
                      {new Date(workout.date).toLocaleDateString()}
                    </p>
                    {workout.rating && (
                      <div className="flex items-center mt-1">
                        {[...Array(5)].map((_, i) => (
                          <Star
                            key={i}
                            className={`w-4 h-4 ${i < workout.rating! ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
        </div>
      </Card>
    </div>
  );
}; 