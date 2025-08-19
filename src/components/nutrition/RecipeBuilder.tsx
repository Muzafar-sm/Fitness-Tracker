import React, { useState } from 'react';
import { Plus, Utensils, Clock, Users, Save, Edit, Trash2, Search, BookOpen } from 'lucide-react';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { Food, Recipe } from '../../types';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';

interface RecipeIngredient {
  foodId: string;
  foodName: string;
  quantity: number;
  unit: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
}

interface RecipeBuilderProps {
  recipes: Recipe[];
  foods: Food[];
  onCreateRecipe: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'useCount'>) => void;
  onEditRecipe: (recipe: Recipe) => void;
  onDeleteRecipe: (recipeId: string) => void;
  onUseRecipe: (recipe: Recipe) => void;
}

export const RecipeBuilder: React.FC<RecipeBuilderProps> = ({
  recipes,
  foods,
  onCreateRecipe,
  onEditRecipe,
  onDeleteRecipe,
  onUseRecipe
}) => {
  const { searchRecipes, seedRecipes, isLoadingRecipes, addRecipe } = useData();
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [editingRecipe, setEditingRecipe] = useState<Recipe | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [apiSearchResults, setApiSearchResults] = useState<Recipe[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  const handleApiSearch = async (query: string) => {
    if (query.trim().length > 2) {
      setIsSearching(true);
      try {
        const results = await searchRecipes(query);
        setApiSearchResults(results);
      } catch (error) {
        console.error('Failed to search recipes:', error);
        setApiSearchResults([]);
      } finally {
        setIsSearching(false);
      }
    } else {
      setApiSearchResults([]);
    }
  };

  const handleSeedRecipes = async () => {
    console.log('handleSeedRecipes called');
    console.log('seedRecipes function:', seedRecipes);
    console.log('isLoadingRecipes:', isLoadingRecipes);
    
    try {
      console.log('Calling seedRecipes...');
      await seedRecipes();
      console.log('Recipes seeded successfully');
    } catch (error) {
      console.error('Failed to seed recipes:', error);
    }
  };

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
    const matchesCategory = selectedCategory === 'all' || recipe.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [
    { value: 'all', label: 'All Categories' },
    { value: 'breakfast', label: 'Breakfast' },
    { value: 'lunch', label: 'Lunch' },
    { value: 'dinner', label: 'Dinner' },
    { value: 'snack', label: 'Snack' },
    { value: 'dessert', label: 'Dessert' }
  ];

  const difficultyColors = {
    easy: 'text-green-600 bg-green-100',
    medium: 'text-yellow-600 bg-yellow-100',
    hard: 'text-red-600 bg-red-100'
  };

  const handleCreateRecipe = () => {
    setShowCreateModal(true);
    setEditingRecipe(null);
  };

  const handleEditRecipe = (recipe: Recipe) => {
    setEditingRecipe(recipe);
    setShowCreateModal(true);
  };

  const handleCloseModal = () => {
    setShowCreateModal(false);
    setEditingRecipe(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recipe Builder</h2>
          <p className="text-gray-600 mt-1">Create and manage your custom recipes</p>
        </div>
        <div className="flex space-x-3">
          {recipes.length === 0 && (
            <Button 
              variant="outline" 
              onClick={handleSeedRecipes} 
              disabled={isLoadingRecipes}
            >
              {isLoadingRecipes ? 'Loading...' : 'Load Sample Recipes'}
            </Button>
          )}
          <Button onClick={handleCreateRecipe}>
            <Plus size={20} className="mr-2" />
            Create Recipe
          </Button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => {
              setSearchTerm(e.target.value);
              handleApiSearch(e.target.value);
            }}
            icon={<Search size={20} className="text-gray-400" />}
          />
        </div>
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          {categories.map(category => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </select>
      </div>

      {/* API Search Results */}
      {apiSearchResults.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-900">Search Results from Recipe Database</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {apiSearchResults.map((recipe) => (
              <Card key={recipe.id} className="overflow-hidden">
                <div className="h-48 bg-gray-200 relative">
                  {recipe.imageUrl ? (
                    <img 
                      src={recipe.imageUrl} 
                      alt={recipe.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Utensils className="w-12 h-12 text-gray-400" />
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">{recipe.name}</h4>
                  
                  <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                    <span className="flex items-center">
                      <Clock size={14} className="mr-1" />
                      {recipe.prepTime} min
                    </span>
                    <span className="flex items-center">
                      <BookOpen size={14} className="mr-1" />
                      {recipe.nutrition.calories} cal
                    </span>
                    <span className="flex items-center">
                      <Users size={14} className="mr-1" />
                      {recipe.nutrition.protein}g
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-1 mb-3">
                    {recipe.tags.slice(0, 3).map((tag, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    className="w-full"
                    onClick={() => {
                      // Add recipe to local collection
                      onCreateRecipe(recipe);
                      setApiSearchResults([]);
                      setSearchTerm('');
                    }}
                  >
                    <Plus size={16} className="mr-2" />
                    Add Recipe
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Recipes Grid */}
      {filteredRecipes.length === 0 ? (
        <Card className="text-center py-12">
          <Utensils className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No recipes found</h3>
          <p className="text-gray-600 mb-6">
            {searchTerm || selectedCategory !== 'all' 
              ? 'Try adjusting your search terms or category filter' 
              : 'Create your first recipe to get started'}
          </p>
          {!searchTerm && selectedCategory === 'all' && (
            <Button onClick={handleCreateRecipe}>
              <Plus size={20} className="mr-2" />
              Create Your First Recipe
            </Button>
          )}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredRecipes.map((recipe) => (
            <Card key={recipe.id} className="overflow-hidden hover:shadow-lg transition-all duration-300">
              <div className="h-48 bg-gray-200 relative">
                {recipe.imageUrl ? (
                  <img 
                    src={recipe.imageUrl} 
                    alt={recipe.name}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center">
                    <Utensils className="w-12 h-12 text-gray-400" />
                  </div>
                )}
              </div>
              <div className="p-4">
                <h4 className="font-medium text-gray-900 mb-2 line-clamp-2">{recipe.name}</h4>
                
                <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                  <span className="flex items-center">
                    <Clock size={14} className="mr-1" />
                    {recipe.prepTime} min
                  </span>
                  <span className="flex items-center">
                    <BookOpen size={14} className="mr-1" />
                    {recipe.nutrition.calories} cal
                  </span>
                  <span className="flex items-center">
                    <Users size={14} className="mr-1" />
                    {recipe.nutrition.protein}g
                  </span>
                </div>

                <div className="flex flex-wrap gap-1 mb-3">
                  {recipe.tags.slice(0, 3).map((tag, index) => (
                    <span
                      key={index}
                      className="px-2 py-1 text-xs bg-blue-100 text-blue-800 rounded-full"
                    >
                      {tag}
                    </span>
                  ))}
                </div>

                <div className="flex space-x-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEditRecipe(recipe)}
                  >
                    <Edit size={16} className="mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => onUseRecipe(recipe)}
                  >
                    <BookOpen size={16} className="mr-1" />
                    View Recipe
                  </Button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Create/Edit Recipe Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={handleCloseModal}
        title={editingRecipe ? 'Edit Recipe' : 'Create Recipe'}
        size="xl"
      >
        <RecipeForm
          recipe={editingRecipe}
          foods={foods}
          categories={categories}
          onSubmit={(recipeData) => {
            if (editingRecipe) {
              onEditRecipe({ ...editingRecipe, ...recipeData });
            } else {
              onCreateRecipe(recipeData);
            }
            handleCloseModal();
          }}
          onCancel={handleCloseModal}
        />
      </Modal>
    </div>
  );
};

// Recipe Form Component
interface RecipeFormProps {
  recipe?: Recipe | null;
  foods: Food[];
  categories: { value: string; label: string; }[];
  onSubmit: (recipe: Omit<Recipe, 'id' | 'createdAt' | 'useCount'>) => void;
  onCancel: () => void;
}

const RecipeForm: React.FC<RecipeFormProps> = ({ recipe, foods, categories, onSubmit, onCancel }) => {
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: recipe?.name || '',
    description: recipe?.description || '',
    prepTime: recipe?.prepTime || 15,
    cookTime: recipe?.cookTime || 30,
    servings: recipe?.servings || 4,
    difficulty: recipe?.difficulty || 'medium',
    category: recipe?.category || 'dinner',
    tags: recipe?.tags || [],
    instructions: recipe?.instructions || [''],
    ingredients: recipe?.ingredients || [],
    isPublic: recipe?.isPublic || false
  });

  const [newTag, setNewTag] = useState('');
  const [newInstruction, setNewInstruction] = useState('');
  const [searchFood, setSearchFood] = useState('');
  const [selectedFood, setSelectedFood] = useState<Food | null>(null);
  const [ingredientQuantity, setIngredientQuantity] = useState(1);
  const [ingredientUnit, setIngredientUnit] = useState('g');

  const units = ['g', 'kg', 'ml', 'l', 'cup', 'tbsp', 'tsp', 'piece', 'slice'];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Calculate nutrition totals
    const nutrition = formData.ingredients.reduce((acc, ingredient) => ({
      calories: acc.calories + ingredient.calories,
      protein: acc.protein + ingredient.protein,
      carbs: acc.carbs + ingredient.carbs,
      fat: acc.fat + ingredient.fat
    }), { calories: 0, protein: 0, carbs: 0, fat: 0 });

    onSubmit({
      ...formData,
      nutrition,
      userId: user?.id || 'dev-user'
    });
  };

  const addTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }));
      setNewTag('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }));
  };

  const addInstruction = () => {
    if (newInstruction.trim()) {
      setFormData(prev => ({
        ...prev,
        instructions: [...prev.instructions, newInstruction.trim()]
      }));
      setNewInstruction('');
    }
  };

  const removeInstruction = (index: number) => {
    setFormData(prev => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index)
    }));
  };

  const addIngredient = () => {
    if (selectedFood && ingredientQuantity > 0) {
      const newIngredient: RecipeIngredient = {
        foodId: selectedFood.id,
        foodName: selectedFood.name,
        quantity: ingredientQuantity,
        unit: ingredientUnit,
        calories: (selectedFood.calories * ingredientQuantity) / 100,
        protein: (selectedFood.protein * ingredientQuantity) / 100,
        carbs: (selectedFood.carbs * ingredientQuantity) / 100,
        fat: (selectedFood.fat * ingredientQuantity) / 100
      };

      setFormData(prev => ({
        ...prev,
        ingredients: [...prev.ingredients, newIngredient]
      }));

      setSelectedFood(null);
      setIngredientQuantity(1);
    }
  };

  const removeIngredient = (index: number) => {
    setFormData(prev => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index)
    }));
  };

  const filteredFoods = foods.filter(food =>
    food.name.toLowerCase().includes(searchFood.toLowerCase())
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Recipe Name *
          </label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
            placeholder="e.g., Grilled Chicken Salad"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Category
          </label>
          <select
            value={formData.category}
            onChange={(e) => setFormData(prev => ({ ...prev, category: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            {categories.slice(1).map(category => (
              <option key={category.value} value={category.value}>
                {category.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Description
        </label>
        <textarea
          value={formData.description}
          onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
          placeholder="Describe your recipe..."
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          rows={3}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Prep Time (min)
          </label>
          <Input
            type="number"
            value={formData.prepTime}
            onChange={(e) => setFormData(prev => ({ ...prev, prepTime: parseInt(e.target.value) }))}
            min="0"
            max="180"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Cook Time (min)
          </label>
          <Input
            type="number"
            value={formData.cookTime}
            onChange={(e) => setFormData(prev => ({ ...prev, cookTime: parseInt(e.target.value) }))}
            min="0"
            max="180"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Servings
          </label>
          <Input
            type="number"
            value={formData.servings}
            onChange={(e) => setFormData(prev => ({ ...prev, servings: parseInt(e.target.value) }))}
            min="1"
            max="20"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Difficulty
          </label>
          <select
            value={formData.difficulty}
            onChange={(e) => setFormData(prev => ({ ...prev, difficulty: e.target.value as any }))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Ingredients */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Ingredients
        </label>
        <div className="border border-gray-300 rounded-lg p-4 bg-gray-50">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mb-4">
            <Input
              placeholder="Search foods..."
              value={searchFood}
              onChange={(e) => setSearchFood(e.target.value)}
            />
            <Input
              type="number"
              placeholder="Quantity"
              value={ingredientQuantity}
              onChange={(e) => setIngredientQuantity(parseFloat(e.target.value))}
              min="0.1"
              step="0.1"
            />
            <select
              value={ingredientUnit}
              onChange={(e) => setIngredientUnit(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              {units.map(unit => (
                <option key={unit} value={unit}>{unit}</option>
              ))}
            </select>
            <Button type="button" onClick={addIngredient} disabled={!selectedFood}>
              Add
            </Button>
          </div>

          {searchFood && (
            <div className="max-h-32 overflow-y-auto border border-gray-200 rounded-lg bg-white">
              {filteredFoods.slice(0, 5).map(food => (
                <div
                  key={food.id}
                  className="p-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                  onClick={() => setSelectedFood(food)}
                >
                  <div className="font-medium">{food.name}</div>
                  <div className="text-sm text-gray-600">
                    {food.calories} cal, {food.protein}g protein, {food.carbs}g carbs, {food.fat}g fat
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 space-y-2">
            {formData.ingredients.map((ingredient, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-white rounded border">
                <span className="font-medium">{ingredient.foodName}</span>
                <span className="text-gray-600">
                  {ingredient.quantity} {ingredient.unit}
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => removeIngredient(index)}
                  className="text-red-600"
                >
                  <Trash2 size={14} />
                </Button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Instructions */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Instructions
        </label>
        <div className="space-y-2">
          {formData.instructions.map((instruction, index) => (
            <div key={index} className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-500 w-8">{index + 1}.</span>
              <Input
                value={instruction}
                onChange={(e) => {
                  const newInstructions = [...formData.instructions];
                  newInstructions[index] = e.target.value;
                  setFormData(prev => ({ ...prev, instructions: newInstructions }));
                }}
                placeholder={`Step ${index + 1}`}
              />
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => removeInstruction(index)}
                className="text-red-600"
              >
                <Trash2 size={14} />
              </Button>
            </div>
          ))}
          <div className="flex items-center space-x-2">
            <span className="text-sm font-medium text-gray-500 w-8">{formData.instructions.length + 1}.</span>
            <Input
              value={newInstruction}
              onChange={(e) => setNewInstruction(e.target.value)}
              placeholder="Add new step..."
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addInstruction())}
            />
            <Button type="button" onClick={addInstruction} variant="outline">
              Add
            </Button>
          </div>
        </div>
      </div>

      {/* Tags */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Tags
        </label>
        <div className="flex gap-2 mb-2">
          <Input
            value={newTag}
            onChange={(e) => setNewTag(e.target.value)}
            placeholder="Add a tag..."
            onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addTag())}
          />
          <Button type="button" onClick={addTag} variant="outline">
            Add
          </Button>
        </div>
        <div className="flex flex-wrap gap-2">
          {formData.tags.map((tag, index) => (
            <span
              key={index}
              className="inline-flex items-center px-3 py-1 rounded-full text-sm bg-emerald-100 text-emerald-800"
            >
              {tag}
              <button
                type="button"
                onClick={() => removeTag(tag)}
                className="ml-2 text-emerald-600 hover:text-emerald-800"
              >
                ×
              </button>
            </span>
          ))}
        </div>
      </div>

      <div className="flex items-center">
        <input
          type="checkbox"
          id="isPublic"
          checked={formData.isPublic}
          onChange={(e) => setFormData(prev => ({ ...prev, isPublic: e.target.checked }))}
          className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
        />
        <label htmlFor="isPublic" className="ml-2 block text-sm text-gray-900">
          Make this recipe public for other users
        </label>
      </div>

      <div className="flex justify-end space-x-3">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {recipe ? 'Update Recipe' : 'Create Recipe'}
        </Button>
      </div>
    </form>
  );
}; 