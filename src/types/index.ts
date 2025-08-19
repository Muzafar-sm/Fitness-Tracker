export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
  goals: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
    weeklyWorkouts: number;
  };
  preferences: {
    darkMode: boolean;
    units: 'metric' | 'imperial';
  };
}

export interface Exercise {
  id: string;
  name: string;
  category: string;
  muscleGroups: string[];
  instructions: string;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
}

export interface WorkoutSet {
  reps: number;
  weight: number;
  restTime?: number;
}

export interface WorkoutExercise {
  exerciseId: string;
  exerciseName: string;
  sets: WorkoutSet[];
  notes?: string;
}

export interface Workout {
  id: string;
  userId: string;
  date: Date;
  name: string;
  exercises: WorkoutExercise[];
  duration: number;
  notes?: string;
  templateId?: string; // Reference to template if created from one
  rating?: number; // User rating of the workout
  difficulty?: 'easy' | 'moderate' | 'hard';
  energy?: number; // Energy level after workout (1-10)
}

export interface WorkoutTemplate {
  id: string;
  userId: string;
  name: string;
  description?: string;
  exercises: WorkoutExercise[];
  estimatedDuration: number;
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  category: 'strength' | 'cardio' | 'flexibility' | 'mixed';
  tags: string[];
  isPublic: boolean;
  createdAt: Date;
  lastUsed?: Date;
  useCount: number;
}

export interface WorkoutHistory {
  workoutId: string;
  date: Date;
  performance: {
    totalVolume: number; // Total weight lifted
    totalReps: number;
    averageWeight: number;
    maxWeight: number;
  };
  personalRecords: {
    exerciseId: string;
    exerciseName: string;
    weight: number;
    reps: number;
    date: Date;
  }[];
}

export interface Food {
  id: string;
  name: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize: string;
}

export interface MealEntry {
  foodId: string;
  foodName: string;
  quantity: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Meal {
  id: string;
  userId: string;
  date: Date;
  type: 'breakfast' | 'lunch' | 'dinner' | 'snack';
  entries: MealEntry[];
  notes?: string;
}

export interface RecipeIngredient {
  foodId: string;
  foodName: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

export interface Recipe {
  id: string;
  userId: string;
  name: string;
  description?: string;
  ingredients: RecipeIngredient[];
  instructions: string[];
  prepTime: number; // minutes
  cookTime: number; // minutes
  servings: number;
  difficulty: 'easy' | 'medium' | 'hard';
  category: string;
  tags: string[];
  nutrition: {
    calories: number;
    protein: number;
    carbs: number;
    fat: number;
  };
  isPublic: boolean;
  createdAt: Date;
  lastUsed?: Date;
  useCount: number;
  imageUrl?: string;
  apiSource?: string;
}

export interface ProgressData {
  date: Date;
  weight?: number;
  bodyFat?: number;
  measurements?: {
    chest?: number;
    waist?: number;
    hips?: number;
    arms?: number;
    thighs?: number;
  };
}