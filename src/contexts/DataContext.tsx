import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Workout, Meal, Exercise, Food, ProgressData, Recipe } from '../types';
import { useAuth } from './AuthContext';
import { exerciseApi } from '../services/exerciseApi';
import { recipeApi } from '../services/recipeApi';

interface DataContextType {
  workouts: Workout[];
  meals: Meal[];
  exercises: Exercise[];
  foods: Food[];
  recipes: Recipe[];
  progressData: ProgressData[];
  isLoadingExercises: boolean;
  isLoadingRecipes: boolean;
  addWorkout: (workout: Omit<Workout, 'id' | 'userId'>) => void;
  updateWorkout: (id: string, workout: Partial<Workout>) => void;
  deleteWorkout: (id: string) => void;
  addMeal: (meal: Omit<Meal, 'id' | 'userId'>) => void;
  updateMeal: (id: string, meal: Partial<Meal>) => void;
  deleteMeal: (id: string) => void;
  addRecipe: (recipe: Omit<Recipe, 'id' | 'userId' | 'createdAt' | 'useCount'>) => void;
  updateRecipe: (id: string, recipe: Partial<Recipe>) => void;
  deleteRecipe: (id: string) => void;
  addMealFromPlan: (meal: any) => void;
  addWorkoutFromPlan: (workout: any) => void;
  addProgressData: (data: Omit<ProgressData, 'id'>) => void;
  searchExercises: (query: string) => Promise<Exercise[]>;
  getExercisesByTarget: (target: string) => Promise<Exercise[]>;
  searchRecipes: (query: string) => Promise<Recipe[]>;
  seedRecipes: () => Promise<void>;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export const useData = () => {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
};

interface DataProviderProps {
  children: ReactNode;
}

// Sample data - will be replaced by API data
const sampleExercises: Exercise[] = [];

const sampleFoods: Food[] = [
  {
    id: '1',
    name: 'Chicken Breast',
    calories: 165,
    protein: 31,
    carbs: 0,
    fat: 3.6,
    servingSize: '100g'
  },
  {
    id: '2',
    name: 'White Rice',
    calories: 130,
    protein: 2.7,
    carbs: 28,
    fat: 0.3,
    servingSize: '100g'
  },
  {
    id: '3',
    name: 'Banana',
    calories: 89,
    protein: 1.1,
    carbs: 23,
    fat: 0.3,
    servingSize: '1 medium'
  },
  {
    id: '4',
    name: 'Greek Yogurt',
    calories: 59,
    protein: 10,
    carbs: 3.6,
    fat: 0.4,
    servingSize: '100g'
  }
];

export const DataProvider: React.FC<DataProviderProps> = ({ children }) => {
  const { user } = useAuth();
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [meals, setMeals] = useState<Meal[]>([]);
  const [exercises, setExercises] = useState<Exercise[]>(sampleExercises);
  const [foods, setFoods] = useState<Food[]>(sampleFoods);
  const [recipes, setRecipes] = useState<Recipe[]>([]);
  const [progressData, setProgressData] = useState<ProgressData[]>([]);
  const [isLoadingExercises, setIsLoadingExercises] = useState(false);
  const [isLoadingRecipes, setIsLoadingRecipes] = useState(false);

  useEffect(() => {
    if (user) {
      // Load user data from localStorage
      const savedWorkouts = localStorage.getItem(`workouts_${user.id}`);
      const savedMeals = localStorage.getItem(`meals_${user.id}`);
      const savedProgress = localStorage.getItem(`progress_${user.id}`);
      
      if (savedWorkouts) setWorkouts(JSON.parse(savedWorkouts));
      if (savedMeals) setMeals(JSON.parse(savedMeals));
      if (savedProgress) setProgressData(JSON.parse(savedProgress));
    }
  }, [user]);

  // Load exercises from API
  useEffect(() => {
    const loadExercises = async () => {
      if (exercises.length === 0 && !isLoadingExercises) {
        setIsLoadingExercises(true);
        try {
          const popularExercises = await exerciseApi.getPopularExercises();
          const convertedExercises = popularExercises.map(ex => exerciseApi.convertToAppExercise(ex));
          setExercises(convertedExercises);
        } catch (error) {
          console.error('Failed to load exercises:', error);
          // Fallback to some basic exercises if API fails
          setExercises([
            {
              id: 'fallback-1',
              name: 'Push-ups',
              category: 'chest',
              muscleGroups: ['chest', 'triceps', 'shoulders'],
              instructions: 'Basic push-up exercise',
              difficulty: 'beginner'
            },
            {
              id: 'fallback-2',
              name: 'Squats',
              category: 'upper legs',
              muscleGroups: ['quadriceps', 'glutes'],
              instructions: 'Basic squat exercise',
              difficulty: 'beginner'
            }
          ]);
        } finally {
          setIsLoadingExercises(false);
        }
      }
    };

    loadExercises();
  }, [exercises.length, isLoadingExercises]);

  // Load recipes from localStorage and seed if empty
  useEffect(() => {
    if (user) {
      const savedRecipes = localStorage.getItem(`recipes_${user.id}`);
      if (savedRecipes) {
        try {
          const parsedRecipes = JSON.parse(savedRecipes);
          setRecipes(parsedRecipes);
        } catch (error) {
          console.error('Failed to parse saved recipes:', error);
        }
      } else {
        // Seed recipes if none exist
        seedRecipes();
      }
    }
  }, [user]);

  const saveWorkouts = (newWorkouts: Workout[]) => {
    if (user) {
      localStorage.setItem(`workouts_${user.id}`, JSON.stringify(newWorkouts));
      setWorkouts(newWorkouts);
    }
  };

  const saveMeals = (newMeals: Meal[]) => {
    console.log('saveMeals called with:', newMeals);
    console.log('Current user in saveMeals:', user);
    
    if (user) {
      localStorage.setItem(`meals_${user.id}`, JSON.stringify(newMeals));
      setMeals(newMeals);
      console.log('Meals saved to localStorage and state updated');
    } else {
      console.log('No user found in saveMeals, cannot save');
    }
  };

  const addWorkout = (workout: Omit<Workout, 'id' | 'userId'>) => {
    if (!user) return;
    
    const newWorkout: Workout = {
      ...workout,
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id
    };
    
    const newWorkouts = [...workouts, newWorkout];
    saveWorkouts(newWorkouts);
  };

  const updateWorkout = (id: string, updates: Partial<Workout>) => {
    const newWorkouts = workouts.map(workout =>
      workout.id === id ? { ...workout, ...updates } : workout
    );
    saveWorkouts(newWorkouts);
  };

  const deleteWorkout = (id: string) => {
    const newWorkouts = workouts.filter(workout => workout.id !== id);
    saveWorkouts(newWorkouts);
  };

  const addMeal = (meal: Omit<Meal, 'id' | 'userId'>) => {
    console.log('addMeal called with:', meal);
    console.log('Current user:', user);
    console.log('Current meals:', meals);
    
    if (!user) {
      console.log('No user found, cannot add meal');
      return;
    }
    
    const newMeal: Meal = {
      ...meal,
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id
    };
    
    console.log('Created new meal:', newMeal);
    const newMeals = [...meals, newMeal];
    console.log('Updated meals array:', newMeals);
    saveMeals(newMeals);
  };

  const updateMeal = (id: string, updates: Partial<Meal>) => {
    const newMeals = meals.map(meal =>
      meal.id === id ? { ...meal, ...updates } : meal
    );
    saveMeals(newMeals);
  };

  const deleteMeal = (id: string) => {
    const newMeals = meals.filter(meal => meal.id !== id);
    saveMeals(newMeals);
  };

  const addMealFromPlan = (mealData: any) => {
    if (!user) return;
    
    const newMeal: Meal = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      type: mealData.type,
      date: mealData.date,
      entries: mealData.entries,
      notes: mealData.notes
    };
    
    const newMeals = [...meals, newMeal];
    saveMeals(newMeals);
  };

  const addWorkoutFromPlan = (workoutData: any) => {
    if (!user) return;
    
    const newWorkout: Workout = {
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      name: workoutData.name,
      date: workoutData.date,
      exercises: workoutData.exercises,
      duration: workoutData.duration,
      notes: workoutData.notes
    };
    
    const newWorkouts = [...workouts, newWorkout];
    saveWorkouts(newWorkouts);
  };

  const addProgressData = (data: Omit<ProgressData, 'id'>) => {
    if (user) {
      const newProgressData = [...progressData, data];
      localStorage.setItem(`progress_${user.id}`, JSON.stringify(newProgressData));
      setProgressData(newProgressData);
    }
  };

  // Recipe management functions
  const addRecipe = (recipe: Omit<Recipe, 'id' | 'userId' | 'createdAt' | 'useCount'>) => {
    if (!user) return;
    
    const newRecipe: Recipe = {
      ...recipe,
      id: Math.random().toString(36).substr(2, 9),
      userId: user.id,
      createdAt: new Date(),
      useCount: 0
    };
    
    const newRecipes = [...recipes, newRecipe];
    setRecipes(newRecipes);
    if (user) {
      localStorage.setItem(`recipes_${user.id}`, JSON.stringify(newRecipes));
    }
  };

  const updateRecipe = (id: string, updates: Partial<Recipe>) => {
    const newRecipes = recipes.map(recipe =>
      recipe.id === id ? { ...recipe, ...updates } : recipe
    );
    setRecipes(newRecipes);
    if (user) {
      localStorage.setItem(`recipes_${user.id}`, JSON.stringify(newRecipes));
    }
  };

  const deleteRecipe = (id: string) => {
    const newRecipes = recipes.filter(recipe => recipe.id !== id);
    setRecipes(newRecipes);
    if (user) {
      localStorage.setItem(`recipes_${user.id}`, JSON.stringify(newRecipes));
    }
  };

  const searchRecipes = async (query: string): Promise<Recipe[]> => {
    try {
      const results = await recipeApi.searchRecipes(query);
      return results.map(recipe => recipeApi.convertToAppRecipe(recipe));
    } catch (error) {
      console.error('Failed to search recipes:', error);
      return [];
    }
  };

  const seedRecipes = async (): Promise<void> => {
    console.log('seedRecipes called, current recipes length:', recipes.length);
    console.log('Current user:', user);
    
    setIsLoadingRecipes(true);
    try {
      console.log('Fetching sample recipes from API...');
      const sampleRecipes = await recipeApi.getSampleRecipes();
      console.log('Sample recipes received:', sampleRecipes.length);
      
      const convertedRecipes: Recipe[] = sampleRecipes.map(recipe => {
        const converted = recipeApi.convertToAppRecipe(recipe);
        return {
          ...converted,
          id: Math.random().toString(36).substr(2, 9),
          userId: user?.id || 'dev-user',
          createdAt: new Date(),
          useCount: 0
        };
      });
      
      console.log('Converted recipes:', convertedRecipes.length);
      setRecipes(convertedRecipes);
      
      // Save to localStorage with a fallback user ID for development
      const userId = user?.id || 'dev-user';
      localStorage.setItem(`recipes_${userId}`, JSON.stringify(convertedRecipes));
      console.log('Recipes saved to localStorage for user:', userId);
    } catch (error) {
      console.error('Failed to seed recipes:', error);
    } finally {
      setIsLoadingRecipes(false);
    }
  };

  const value = {
    workouts,
    meals,
    exercises,
    foods,
    recipes,
    progressData,
    isLoadingExercises,
    isLoadingRecipes,
    addWorkout,
    updateWorkout,
    deleteWorkout,
    addMeal,
    updateMeal,
    deleteMeal,
    addRecipe,
    updateRecipe,
    deleteRecipe,
    addMealFromPlan,
    addWorkoutFromPlan,
    addProgressData,
    searchExercises: async (query: string) => {
      try {
        const results = await exerciseApi.searchExercises(query);
        return results.map(ex => exerciseApi.convertToAppExercise(ex));
      } catch (error) {
        console.error('Failed to search exercises:', error);
        return [];
      }
    },
    getExercisesByTarget: async (target: string) => {
      try {
        const results = await exerciseApi.getExercisesByTarget(target);
        return results.map(ex => exerciseApi.convertToAppExercise(ex));
      } catch (error) {
        console.error('Failed to get exercises by target:', error);
        return [];
      }
    },
    searchRecipes,
    seedRecipes
  };

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};