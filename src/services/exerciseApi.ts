const EXERCISE_API_KEY = '7ff0db800emsh95e635e99b179d2p120826jsn9b89bd89e7b5';
const EXERCISE_API_HOST = 'exercisedb.p.rapidapi.com';

export interface ExerciseDBExercise {
  id: string;
  name: string;
  target: string;
  bodyPart: string;
  equipment: string;
  gifUrl: string;
}

export interface ExerciseDBTarget {
  name: string;
  exercises: ExerciseDBExercise[];
}

class ExerciseAPIService {
  private async makeRequest(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`https://exercisedb.p.rapidapi.com${endpoint}`, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': EXERCISE_API_HOST,
          'x-rapidapi-key': EXERCISE_API_KEY,
        },
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Exercise API request failed:', error);
      throw error;
    }
  }

  // Get all target muscle groups
  async getTargetList(): Promise<string[]> {
    try {
      const response = await this.makeRequest('/exercises/targetList');
      return response;
    } catch (error) {
      console.error('Failed to fetch target list:', error);
      return [];
    }
  }

  // Get exercises by target muscle
  async getExercisesByTarget(target: string): Promise<ExerciseDBExercise[]> {
    try {
      const response = await this.makeRequest(`/exercises/target/${target}`);
      return response;
    } catch (error) {
      console.error(`Failed to fetch exercises for target ${target}:`, error);
      return [];
    }
  }

  // Get exercises by body part
  async getExercisesByBodyPart(bodyPart: string): Promise<ExerciseDBExercise[]> {
    try {
      const response = await this.makeRequest(`/exercises/bodyPart/${bodyPart}`);
      return response;
    } catch (error) {
      console.error(`Failed to fetch exercises for body part ${bodyPart}:`, error);
      return [];
    }
  }

  // Get all body parts
  async getBodyPartList(): Promise<string[]> {
    try {
      const response = await this.makeRequest('/exercises/bodyPartList');
      return response;
    } catch (error) {
      console.error('Failed to fetch body part list:', error);
      return [];
    }
  }

  // Get exercise by ID
  async getExerciseById(id: string): Promise<ExerciseDBExercise | null> {
    try {
      const response = await this.makeRequest(`/exercises/exercise/${id}`);
      return response;
    } catch (error) {
      console.error(`Failed to fetch exercise ${id}:`, error);
      return null;
    }
  }

  // Search exercises by name
  async searchExercises(query: string): Promise<ExerciseDBExercise[]> {
    try {
      const response = await this.makeRequest(`/exercises/name/${query}`);
      return response;
    } catch (error) {
      console.error(`Failed to search exercises for "${query}":`, error);
      return [];
    }
  }

  // Get popular exercises (most common targets)
  async getPopularExercises(): Promise<ExerciseDBExercise[]> {
    try {
      const popularTargets = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'quadriceps', 'hamstrings'];
      const allExercises: ExerciseDBExercise[] = [];
      
      // Fetch exercises for popular targets (limit to first 5 per target to avoid too many requests)
      for (const target of popularTargets) {
        try {
          const exercises = await this.getExercisesByTarget(target);
          allExercises.push(...exercises.slice(0, 5));
        } catch (error) {
          console.warn(`Failed to fetch exercises for ${target}:`, error);
        }
      }
      
      return allExercises;
    } catch (error) {
      console.error('Failed to fetch popular exercises:', error);
      return [];
    }
  }

  // Convert ExerciseDB exercise to our app's Exercise format
  convertToAppExercise(dbExercise: ExerciseDBExercise) {
    return {
      id: dbExercise.id,
      name: dbExercise.name,
      category: dbExercise.bodyPart,
      muscleGroups: [dbExercise.target, dbExercise.bodyPart],
      instructions: `Target: ${dbExercise.target}, Equipment: ${dbExercise.equipment}`,
      difficulty: this.getDifficultyFromEquipment(dbExercise.equipment),
      gifUrl: dbExercise.gifUrl
    };
  }

  private getDifficultyFromEquipment(equipment: string): 'beginner' | 'intermediate' | 'advanced' {
    const beginnerEquipment = ['body weight', 'dumbbell', 'barbell', 'kettlebell'];
    const advancedEquipment = ['cable', 'machine', 'smith machine'];
    
    if (advancedEquipment.some(eq => equipment.toLowerCase().includes(eq))) {
      return 'advanced';
    } else if (beginnerEquipment.some(eq => equipment.toLowerCase().includes(eq))) {
      return 'beginner';
    } else {
      return 'intermediate';
    }
  }
}

export const exerciseApi = new ExerciseAPIService(); 