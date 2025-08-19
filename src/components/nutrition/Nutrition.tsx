import React, { useState } from 'react';
import { Plus, Search, Utensils, TrendingUp, BookOpen, ChefHat } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Modal } from '../ui/Modal';
import { MealForm } from './MealForm';
import { RecipeBuilder } from './RecipeBuilder';
import { MacroChart } from '../charts/MacroChart';
import { Meal, Food } from '../../types';

export const Nutrition: React.FC = () => {
  const { meals, deleteMeal } = useData();
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingMeal, setEditingMeal] = useState<Meal | null>(null);
  const [activeTab, setActiveTab] = useState<'meals' | 'recipes'>('meals');
  const [recipes, setRecipes] = useState<any[]>([]);
  const [foods, setFoods] = useState<Food[]>([]);

  // Debug logging
  console.log('Nutrition component - Current user:', user);
  console.log('Nutrition component - Current meals:', meals);
  console.log('Nutrition component - Editing meal:', editingMeal);

  const selectedDateMeals = meals.filter(meal => {
    const mealDate = new Date(meal.date).toISOString().split('T')[0];
    return mealDate === selectedDate;
  });

  const dailyNutrition = selectedDateMeals.reduce(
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

  const mealsByType = {
    breakfast: selectedDateMeals.filter(meal => meal.type === 'breakfast'),
    lunch: selectedDateMeals.filter(meal => meal.type === 'lunch'),
    dinner: selectedDateMeals.filter(meal => meal.type === 'dinner'),
    snack: selectedDateMeals.filter(meal => meal.type === 'snack')
  };

  const handleEdit = (meal: Meal) => {
    setEditingMeal(meal);
    setShowAddModal(true);
  };

  const handleCloseModal = () => {
    setShowAddModal(false);
    setEditingMeal(null);
  };

  const handleCreateRecipe = (recipe: any) => {
    const newRecipe = {
      ...recipe,
      id: Date.now().toString(),
      createdAt: new Date(),
      useCount: 0
    };
    setRecipes(prev => [...prev, newRecipe]);
  };

  const handleEditRecipe = (recipe: any) => {
    setRecipes(prev => prev.map(r => r.id === recipe.id ? recipe : r));
  };

  const handleDeleteRecipe = (recipeId: string) => {
    setRecipes(prev => prev.filter(r => r.id !== recipeId));
  };

  const handleUseRecipe = (recipe: any) => {
    // Convert recipe to meal and open meal form
    const mealFromRecipe = {
      id: Date.now().toString(),
      userId: user?.id || 'dev-user',
      date: new Date(),
      type: 'dinner',
      entries: recipe.ingredients.map((ingredient: any) => ({
        foodId: ingredient.foodId,
        foodName: ingredient.foodName,
        quantity: ingredient.quantity,
        calories: ingredient.calories,
        protein: ingredient.protein,
        carbs: ingredient.carbs,
        fat: ingredient.fat
      })),
      notes: `Created from recipe: ${recipe.name}`
    };
    setEditingMeal(mealFromRecipe as any);
    setShowAddModal(true);
    setActiveTab('meals');
  };

  const goals = user?.goals || { calories: 2000, protein: 150, carbs: 200, fat: 70 };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Nutrition</h1>
          <p className="text-gray-600 mt-1">Track your meals and nutrition intake</p>
        </div>
        <Button onClick={() => {
          setEditingMeal(null);
          setShowAddModal(true);
        }}>
          <Plus size={20} className="mr-2" />
          Add Meal
        </Button>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {[
            { id: 'meals', label: 'Meals', icon: Utensils },
            { id: 'recipes', label: 'Recipes', icon: ChefHat }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {activeTab === 'meals' && (
        <>
          <div className="flex flex-col sm:flex-row gap-4">
            <Input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-auto"
            />
          </div>

          {/* Daily Summary */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Daily Overview</h2>
                <p className="text-gray-600">Nutrition summary for {new Date(selectedDate).toLocaleDateString()}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="text-center">
                  <div className="text-2xl font-bold text-gray-900">{Math.round(dailyNutrition.calories)}</div>
                  <div className="text-sm text-gray-600">Calories</div>
                  <div className="text-xs text-gray-500">Goal: {goals.calories}</div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${Math.min((dailyNutrition.calories / goals.calories) * 100, 100)}%` }}
                    />
                  </div>
                </div>
                <div className="grid grid-cols-1 gap-2 text-sm">
                  <div className="flex justify-between">
                    <span>Protein:</span>
                    <span className="font-medium">{Math.round(dailyNutrition.protein)}g / {goals.protein}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Carbs:</span>
                    <span className="font-medium">{Math.round(dailyNutrition.carbs)}g / {goals.carbs}g</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Fat:</span>
                    <span className="font-medium">{Math.round(dailyNutrition.fat)}g / {goals.fat}g</span>
                  </div>
                </div>
              </div>
            </Card>

            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Macro Breakdown</h2>
                <p className="text-gray-600">Distribution of macronutrients</p>
              </div>
              
              {dailyNutrition.calories > 0 ? (
                <MacroChart
                  protein={dailyNutrition.protein}
                  carbs={dailyNutrition.carbs}
                  fat={dailyNutrition.fat}
                />
              ) : (
                <div className="text-center py-8 text-gray-500">
                  No nutrition data for this date
                </div>
              )}
            </Card>
          </div>

          {/* Meals by Type */}
          <div className="space-y-6">
            {Object.entries(mealsByType).map(([type, typeMeals]) => (
              <Card key={type}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900 capitalize">{type}</h3>
                                      <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setEditingMeal(null); // Set to null for new meal
                        setShowAddModal(true);
                      }}
                    >
                      <Plus size={16} className="mr-2" />
                      Add {type}
                    </Button>
                </div>

                {typeMeals.length === 0 ? (
                  <p className="text-gray-500 text-center py-4">No {type} logged for this date</p>
                ) : (
                  <div className="space-y-3">
                    {typeMeals.map((meal) => (
                      <div key={meal.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4">
                            <div className="text-sm">
                              <span className="font-medium text-gray-900">
                                {meal.entries.reduce((acc, entry) => acc + entry.calories, 0).toFixed(0)} cal
                              </span>
                            </div>
                            <div className="text-sm text-gray-600">
                              {meal.entries.map(entry => entry.foodName).join(', ')}
                            </div>
                          </div>
                          {meal.notes && (
                            <p className="text-xs text-gray-500 mt-1">{meal.notes}</p>
                          )}
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleEdit(meal)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => deleteMeal(meal.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            Delete
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </Card>
            ))}
          </div>
        </>
      )}

      {activeTab === 'recipes' && (
        <RecipeBuilder
          recipes={recipes}
          foods={foods}
          onCreateRecipe={handleCreateRecipe}
          onEditRecipe={handleEditRecipe}
          onDeleteRecipe={handleDeleteRecipe}
          onUseRecipe={handleUseRecipe}
        />
      )}

      <Modal
        isOpen={showAddModal}
        onClose={handleCloseModal}
        title={editingMeal ? 'Edit Meal' : 'Add New Meal'}
        size="lg"
      >
        <MealForm
          meal={editingMeal}
          defaultDate={selectedDate}
          onClose={handleCloseModal}
        />
      </Modal>
    </div>
  );
};