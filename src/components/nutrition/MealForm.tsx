import React, { useState } from 'react';
import { Plus, Minus, Search, Utensils, BookOpen } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';
import { Meal, MealEntry, Recipe } from '../../types';
import { recipeApi } from '../../services/recipeApi';

interface MealFormProps {
  meal?: Meal | null;
  defaultDate?: string;
  onClose: () => void;
}

export const MealForm: React.FC<MealFormProps> = ({
  meal,
  defaultDate,
  onClose
}) => {
  const { foods, addMeal, updateMeal } = useData();
  const [mealType, setMealType] = useState<'breakfast' | 'lunch' | 'dinner' | 'snack'>(
    meal?.type || 'breakfast'
  );
  const [mealDate, setMealDate] = useState(
    meal?.date ? new Date(meal.date).toISOString().split('T')[0] : 
    defaultDate || new Date().toISOString().split('T')[0]
  );
  const [entries, setEntries] = useState<MealEntry[]>(meal?.entries || []);
  const [notes, setNotes] = useState(meal?.notes || '');
  const [foodSearch, setFoodSearch] = useState('');
  const [activeTab, setActiveTab] = useState<'foods' | 'recipes'>('foods');
  const [recipeSearch, setRecipeSearch] = useState('');
  const [recipeSearchResults, setRecipeSearchResults] = useState<Recipe[]>([]);
  const [isSearchingRecipes, setIsSearchingRecipes] = useState(false);

  const filteredFoods = foods.filter(food =>
    food.name.toLowerCase().includes(foodSearch.toLowerCase())
  );

  const handleRecipeSearch = async (query: string) => {
    if (query.trim().length > 2) {
      setIsSearchingRecipes(true);
      try {
        console.log('Searching for recipes:', query);
        const results = await recipeApi.searchRecipes(query);
        console.log('Raw API results:', results);
        
        const convertedRecipes = results.map(recipe => {
          const converted = recipeApi.convertToAppRecipe(recipe);
          console.log('Converted recipe:', converted);
          return converted;
        });
        
        console.log('All converted recipes:', convertedRecipes);
        setRecipeSearchResults(convertedRecipes);
      } catch (error) {
        console.error('Failed to search recipes:', error);
        setRecipeSearchResults([]);
      } finally {
        setIsSearchingRecipes(false);
      }
    } else {
      setRecipeSearchResults([]);
    }
  };

  const addRecipeToMeal = (recipe: Recipe) => {
    console.log('Adding recipe to meal:', recipe);
    console.log('Recipe ingredients:', recipe.ingredients);
    
    // Convert recipe ingredients to meal entries
    const recipeEntries: MealEntry[] = recipe.ingredients.map(ingredient => {
      console.log('Processing ingredient:', ingredient);
      return {
        foodId: `recipe-${ingredient.foodId}`, // Mark as recipe ingredient
        foodName: ingredient.foodName,
        quantity: ingredient.quantity,
        calories: ingredient.calories,
        protein: ingredient.protein,
        carbs: ingredient.carbs,
        fat: ingredient.fat
      };
    });

    console.log('Converted recipe entries:', recipeEntries);
    setEntries([...entries, ...recipeEntries]);
    setRecipeSearch('');
    setRecipeSearchResults([]);
  };

  const addFoodEntry = (foodId: string) => {
    const food = foods.find(f => f.id === foodId);
    if (!food) return;

    const newEntry: MealEntry = {
      foodId: food.id,
      foodName: food.name,
      quantity: 1,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat
    };

    setEntries([...entries, newEntry]);
    setFoodSearch('');
  };

  const updateEntry = (index: number, quantity: number) => {
    const entry = entries[index];
    
    // Check if this is a recipe ingredient
    if (entry.foodId.startsWith('recipe-')) {
      // For recipe ingredients, we need to recalculate based on the original nutrition values
      // and the new quantity ratio
      const originalQuantity = entry.quantity;
      const quantityRatio = quantity / originalQuantity;
      
      const updatedEntry = {
        ...entry,
        quantity,
        calories: Math.round(entry.calories * quantityRatio),
        protein: Math.round(entry.protein * quantityRatio * 10) / 10,
        carbs: Math.round(entry.carbs * quantityRatio * 10) / 10,
        fat: Math.round(entry.fat * quantityRatio * 10) / 10
      };

      const updatedEntries = [...entries];
      updatedEntries[index] = updatedEntry;
      setEntries(updatedEntries);
    } else {
      // For regular foods, use the food database
      const food = foods.find(f => f.id === entry.foodId);
      if (!food) return;

      const updatedEntry = {
        ...entry,
        quantity,
        calories: food.calories * quantity,
        protein: food.protein * quantity,
        carbs: food.carbs * quantity,
        fat: food.fat * quantity
      };

      const updatedEntries = [...entries];
      updatedEntries[index] = updatedEntry;
      setEntries(updatedEntries);
    }
  };

  const removeEntry = (index: number) => {
    setEntries(entries.filter((_, i) => i !== index));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (entries.length === 0) {
      return;
    }

    const mealData = {
      type: mealType,
      date: new Date(mealDate),
      entries,
      notes
    };

    console.log('Submitting meal:', mealData);
    console.log('Is editing:', !!meal);
    console.log('Meal ID:', meal?.id);

    if (meal) {
      console.log('Updating existing meal');
      updateMeal(meal.id, mealData);
    } else {
      console.log('Creating new meal');
      addMeal(mealData);
    }

    onClose();
  };

  const totalNutrition = entries.reduce(
    (acc, entry) => ({
      calories: acc.calories + entry.calories,
      protein: acc.protein + entry.protein,
      carbs: acc.carbs + entry.carbs,
      fat: acc.fat + entry.fat
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-1">
            Meal Type
          </label>
          <select
            value={mealType}
            onChange={(e) => setMealType(e.target.value as any)}
            className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            required
          >
            <option value="breakfast">Breakfast</option>
            <option value="lunch">Lunch</option>
            <option value="dinner">Dinner</option>
            <option value="snack">Snack</option>
          </select>
        </div>
        <Input
          label="Date"
          type="date"
          value={mealDate}
          onChange={(e) => setMealDate(e.target.value)}
          required
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Add Foods & Recipes
        </label>
        
        {/* Tab Navigation */}
        <div className="flex space-x-1 mb-4 bg-gray-100 p-1 rounded-lg">
          <button
            type="button"
            onClick={() => setActiveTab('foods')}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'foods'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Search size={16} className="inline mr-2" />
            Foods
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('recipes')}
            className={`flex-1 px-3 py-2 text-sm font-medium rounded-md transition-colors ${
              activeTab === 'recipes'
                ? 'bg-white text-blue-600 shadow-sm'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <Utensils size={16} className="inline mr-2" />
            Recipes
          </button>
        </div>

        {/* Foods Tab */}
        {activeTab === 'foods' && (
          <div className="relative mb-4">
            <Input
              placeholder="Search foods..."
              value={foodSearch}
              onChange={(e) => setFoodSearch(e.target.value)}
              icon={<Search size={20} className="text-gray-400" />}
            />
            {foodSearch && (
              <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-48 overflow-y-auto">
                {filteredFoods.map((food) => (
                  <button
                    key={food.id}
                    type="button"
                    onClick={() => addFoodEntry(food.id)}
                    className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                  >
                    <div className="font-medium text-gray-900">{food.name}</div>
                    <div className="text-sm text-gray-600">
                      {food.calories} cal, {food.protein}g protein per {food.servingSize}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Recipes Tab */}
        {activeTab === 'recipes' && (
          <div className="space-y-4">
            <div className="relative">
              <Input
                placeholder="Search recipes from Spoonacular..."
                value={recipeSearch}
                onChange={(e) => {
                  setRecipeSearch(e.target.value);
                  handleRecipeSearch(e.target.value);
                }}
                icon={<Search size={20} className="text-gray-400" />}
              />
              
              {isSearchingRecipes && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg p-4">
                  <div className="text-center text-gray-500">Searching recipes...</div>
                </div>
              )}
              
              {recipeSearchResults.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-64 overflow-y-auto">
                  {recipeSearchResults.map((recipe) => (
                    <button
                      key={recipe.id}
                      type="button"
                      onClick={() => addRecipeToMeal(recipe)}
                      className="w-full px-4 py-3 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0"
                    >
                      <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-gray-200 rounded-lg flex items-center justify-center">
                          {recipe.imageUrl ? (
                            <img 
                              src={recipe.imageUrl} 
                              alt={recipe.name}
                              className="w-full h-full object-cover rounded-lg"
                            />
                          ) : (
                            <Utensils size={20} className="text-gray-400" />
                          )}
                        </div>
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{recipe.name}</div>
                          <div className="text-sm text-gray-600">
                            {recipe.prepTime} min • {recipe.nutrition.calories} cal • {recipe.ingredients.length} ingredients
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {recipe.tags.slice(0, 2).map((tag, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="text-blue-600">
                          <Plus size={20} />
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            
            <div className="text-sm text-gray-600 bg-blue-50 p-3 rounded-lg">
              <BookOpen size={16} className="inline mr-2 text-blue-600" />
              <strong>Tip:</strong> Search for recipes and they'll be automatically converted to meal entries with all ingredients and nutrition information.
            </div>
          </div>
        )}
      </div>

      {entries.length > 0 && (
        <Card padding="sm">
          <h4 className="font-medium text-gray-900 mb-4">Food Entries</h4>
          <div className="space-y-3">
            {entries.map((entry, index) => (
              <div key={index} className="flex items-center space-x-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-medium text-gray-900">{entry.foodName}</span>
                    {entry.foodId.startsWith('recipe-') && (
                      <span className="px-2 py-1 text-xs bg-green-100 text-green-800 rounded-full">
                        Recipe
                      </span>
                    )}
                  </div>
                  <div className="text-sm text-gray-600">
                    {entry.calories.toFixed(0)} cal, {entry.protein.toFixed(1)}g protein
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-gray-600">Qty:</span>
                  <Input
                    type="number"
                    value={entry.quantity}
                    onChange={(e) => updateEntry(index, Number(e.target.value))}
                    min="0.1"
                    step="0.1"
                    className="w-20 text-sm"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => removeEntry(index)}
                  >
                    <Minus size={14} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <div className="grid grid-cols-4 gap-4 text-sm">
              <div className="text-center">
                <div className="font-semibold text-gray-900">{totalNutrition.calories.toFixed(0)}</div>
                <div className="text-gray-600">Calories</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">{totalNutrition.protein.toFixed(1)}g</div>
                <div className="text-gray-600">Protein</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">{totalNutrition.carbs.toFixed(1)}g</div>
                <div className="text-gray-600">Carbs</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-gray-900">{totalNutrition.fat.toFixed(1)}g</div>
                <div className="text-gray-600">Fat</div>
              </div>
            </div>
          </div>
        </Card>
      )}

      <Input
        label="Notes (optional)"
        value={notes}
        onChange={(e) => setNotes(e.target.value)}
        placeholder="Meal notes..."
      />

      <div className="flex space-x-4 pt-4 border-t border-gray-200">
        <Button type="button" variant="outline" onClick={onClose} className="flex-1">
          Cancel
        </Button>
        <Button
          type="submit"
          className="flex-1"
          disabled={entries.length === 0}
        >
          {meal ? 'Update Meal' : 'Save Meal'}
        </Button>
      </div>
    </form>
  );
};