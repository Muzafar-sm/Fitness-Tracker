const RECIPE_API_KEY = 'b085484a5296427c9b7ef93153e93158';
const RECIPE_API_BASE = 'https://api.spoonacular.com/recipes';

export interface RecipeAPIRecipe {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  nutrition: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
  diets: string[];
  cuisines: string[];
  dishTypes: string[];
  instructions: string;
  analyzedInstructions: Array<{
    name: string;
    steps: Array<{
      number: number;
      step: string;
      ingredients: Array<{
        id: number;
        name: string;
        localizedName: string;
        image: string;
      }>;
    }>;
  }>;
  extendedIngredients: Array<{
    id: number;
    original: string;
    amount: number;
    unit: string;
    name: string;
  }>;
}

export interface RecipeSearchResult {
  id: number;
  title: string;
  image: string;
  readyInMinutes: number;
  servings: number;
  nutrition: {
    nutrients: Array<{
      name: string;
      amount: number;
      unit: string;
    }>;
  };
  diets: string[];
  cuisines: string[];
  dishTypes: string[];
  extendedIngredients?: Array<{
    id: number;
    original: string;
    amount: number;
    unit: string;
    name: string;
  }>;
  instructions?: string;
}

class RecipeAPIService {
  private async makeRequest(endpoint: string, params: Record<string, any> = {}): Promise<any> {
    try {
      const queryParams = new URLSearchParams({
        apiKey: RECIPE_API_KEY,
        ...params
      });

      const response = await fetch(`${RECIPE_API_BASE}${endpoint}?${queryParams}`);
      
      if (!response.ok) {
        throw new Error(`API request failed: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('Recipe API request failed:', error);
      throw error;
    }
  }

  // Search recipes by query
  async searchRecipes(query: string, offset: number = 0, number: number = 20): Promise<RecipeSearchResult[]> {
    try {
      const response = await this.makeRequest('/complexSearch', {
        query,
        offset,
        number,
        addRecipeInformation: true,
        fillIngredients: true,
        addRecipeNutrition: true
      });
      return response.results || [];
    } catch (error) {
      console.error(`Failed to search recipes for "${query}":`, error);
      return [];
    }
  }

  // Get random recipes
  async getRandomRecipes(number: number = 20): Promise<RecipeSearchResult[]> {
    try {
      const response = await this.makeRequest('/random', { number });
      return response.recipes || [];
    } catch (error) {
      console.error('Failed to fetch random recipes:', error);
      return [];
    }
  }

  // Get recipe by ID with full details
  async getRecipeById(id: number): Promise<RecipeAPIRecipe | null> {
    try {
      const response = await this.makeRequest(`/${id}/information`, {
        includeNutrition: true
      });
      return response;
    } catch (error) {
      console.error(`Failed to fetch recipe ${id}:`, error);
      return null;
    }
  }

  // Get popular recipes
  async getPopularRecipes(): Promise<RecipeSearchResult[]> {
    try {
      const response = await this.makeRequest('/complexSearch', {
        sort: 'popularity',
        number: 20,
        addRecipeInformation: true,
        addRecipeNutrition: true
      });
      return response.results || [];
    } catch (error) {
      console.error('Failed to fetch popular recipes:', error);
      return [];
    }
  }

  // Get recipes by cuisine
  async getRecipesByCuisine(cuisine: string): Promise<RecipeSearchResult[]> {
    try {
      const response = await this.makeRequest('/complexSearch', {
        cuisine,
        number: 20,
        addRecipeInformation: true,
        addRecipeNutrition: true
      });
      return response.results || [];
    } catch (error) {
      console.error(`Failed to fetch recipes for cuisine ${cuisine}:`, error);
      return [];
    }
  }

  // Get recipes by diet
  async getRecipesByDiet(diet: string): Promise<RecipeSearchResult[]> {
    try {
      const response = await this.makeRequest('/complexSearch', {
        diet,
        number: 20,
        addRecipeInformation: true,
        addRecipeNutrition: true
      });
      return response.results || [];
    } catch (error) {
      console.error(`Failed to fetch recipes for diet ${diet}:`, error);
      return [];
    }
  }

  // Convert API recipe to our app's Recipe format
  convertToAppRecipe(apiRecipe: RecipeSearchResult | RecipeAPIRecipe) {
    const getNutrientValue = (name: string) => {
      const nutrient = apiRecipe.nutrition?.nutrients?.find(n => 
        n.name.toLowerCase().includes(name.toLowerCase())
      );
      return nutrient ? Math.round(nutrient.amount) : 0;
    };

    // Common food nutrition estimates (per 100g)
    const getEstimatedNutrition = (foodName: string, quantity: number, unit: string) => {
      const foodNameLower = foodName.toLowerCase();
      let calories = 0, protein = 0, carbs = 0, fat = 0;
      
      // Convert quantity to grams for estimation
      let grams = quantity;
      if (unit === 'cup') grams = quantity * 128;
      else if (unit === 'tbsp') grams = quantity * 15;
      else if (unit === 'tsp') grams = quantity * 5;
      else if (unit === 'piece' || unit === 'slice') grams = quantity * 30;
      else if (unit === 'kg') grams = quantity * 1000;
      else if (unit === 'l') grams = quantity * 1000;
      else if (unit === 'ml') grams = quantity;
      
      // Estimate nutrition based on food type
      if (foodNameLower.includes('chicken') || foodNameLower.includes('breast')) {
        calories = 165; protein = 31; carbs = 0; fat = 3.6;
      } else if (foodNameLower.includes('egg')) {
        calories = 155; protein = 13; carbs = 1.1; fat = 11;
      } else if (foodNameLower.includes('bread') || foodNameLower.includes('crumb')) {
        calories = 265; protein = 9; carbs = 49; fat = 3.2;
      } else if (foodNameLower.includes('pasta') || foodNameLower.includes('sauce')) {
        calories = 131; protein = 5; carbs = 25; fat = 1.1;
      } else if (foodNameLower.includes('cheese') || foodNameLower.includes('mozzarella')) {
        calories = 280; protein = 22; carbs = 2.2; fat = 22;
      } else if (foodNameLower.includes('rice')) {
        calories = 130; protein = 2.7; carbs = 28; fat = 0.3;
      } else if (foodNameLower.includes('beef') || foodNameLower.includes('steak')) {
        calories = 250; protein = 26; carbs = 0; fat = 15;
      } else if (foodNameLower.includes('fish') || foodNameLower.includes('salmon')) {
        calories = 208; protein = 25; carbs = 0; fat = 12;
      } else if (foodNameLower.includes('vegetable') || foodNameLower.includes('broccoli')) {
        calories = 34; protein = 2.8; carbs = 7; fat = 0.4;
      } else if (foodNameLower.includes('fruit') || foodNameLower.includes('apple')) {
        calories = 52; protein = 0.3; carbs = 14; fat = 0.2;
      } else {
        // Default estimates for unknown foods
        calories = 100; protein = 5; carbs = 15; fat = 3;
      }
      
      // Calculate based on grams
      const multiplier = grams / 100;
      return {
        calories: Math.round(calories * multiplier),
        protein: Math.round(protein * multiplier * 10) / 10,
        carbs: Math.round(carbs * multiplier * 10) / 10,
        fat: Math.round(fat * multiplier * 10) / 10
      };
    };

    return {
      id: apiRecipe.id.toString(),
      userId: 'system',
      name: apiRecipe.title,
      description: '',
      ingredients: apiRecipe.extendedIngredients ? apiRecipe.extendedIngredients.map((ing: any) => {
        const nutrition = getEstimatedNutrition(ing.name, ing.amount, ing.unit);
        return {
          foodId: ing.id.toString(),
          foodName: ing.name,
          quantity: ing.amount,
          unit: ing.unit,
          calories: nutrition.calories,
          protein: nutrition.protein,
          carbs: nutrition.carbs,
          fat: nutrition.fat
        };
      }) : [],
      instructions: apiRecipe.instructions ? 
        apiRecipe.instructions.split('\n').filter((step: string) => step.trim()) : [],
      prepTime: apiRecipe.readyInMinutes || 30,
      cookTime: 0,
      servings: apiRecipe.servings || 4,
      difficulty: 'medium' as const,
      category: apiRecipe.dishTypes?.[0] || 'main course',
      tags: [
        ...(apiRecipe.diets || []),
        ...(apiRecipe.cuisines || []),
        ...(apiRecipe.dishTypes || [])
      ],
      nutrition: {
        calories: getNutrientValue('calories'),
        protein: getNutrientValue('protein'),
        carbs: getNutrientValue('carbohydrates'),
        fat: getNutrientValue('fat')
      },
      isPublic: true,
      createdAt: new Date(),
      useCount: 0,
      imageUrl: apiRecipe.image,
      apiSource: 'spoonacular'
    };
  }

  // Get sample recipes for seeding the database
  async getSampleRecipes(): Promise<RecipeSearchResult[]> {
    try {
      const popularRecipes = await this.getPopularRecipes();
      const randomRecipes = await this.getRandomRecipes(10);
      
      // Combine and deduplicate
      const allRecipes = [...popularRecipes, ...randomRecipes];
      const uniqueRecipes = allRecipes.filter((recipe, index, self) => 
        index === self.findIndex(r => r.id === recipe.id)
      );
      
      return uniqueRecipes.slice(0, 20); // Return up to 20 unique recipes
    } catch (error) {
      console.error('Failed to get sample recipes:', error);
      return [];
    }
  }
}

export const recipeApi = new RecipeAPIService(); 