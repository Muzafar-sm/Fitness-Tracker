import React from 'react';
import { Clock, Users, ChefHat, Utensils } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';

interface MealPlanProps {
  goal: string;
  calories: number;
  dietaryRestrictions: string[];
}

export const MealPlan: React.FC<MealPlanProps> = ({
  goal, 
  calories, 
  dietaryRestrictions
}) => {
  const { addMealFromPlan } = useData();

  const getMealPlan = () => {
    const baseMeals = {
      lose_weight: {
        breakfast: [
          {
            name: "Greek Yogurt Berry Bowl",
            calories: 280,
            protein: 20,
            carbs: 35,
            fat: 8,
            ingredients: ["Greek yogurt", "Mixed berries", "Granola", "Honey"],
            prepTime: 5,
            difficulty: "Easy"
          },
          {
            name: "Veggie Egg White Scramble",
            calories: 220,
            protein: 25,
            carbs: 12,
            fat: 6,
            ingredients: ["Egg whites", "Spinach", "Tomatoes", "Bell peppers", "Mushrooms"],
            prepTime: 10,
            difficulty: "Easy"
          }
        ],
        lunch: [
          {
            name: "Grilled Chicken Salad",
            calories: 350,
            protein: 35,
            carbs: 20,
            fat: 15,
            ingredients: ["Chicken breast", "Mixed greens", "Cherry tomatoes", "Cucumber", "Olive oil"],
            prepTime: 15,
            difficulty: "Medium"
          },
          {
            name: "Quinoa Buddha Bowl",
            calories: 380,
            protein: 18,
            carbs: 45,
            fat: 16,
            ingredients: ["Quinoa", "Roasted vegetables", "Chickpeas", "Tahini dressing"],
            prepTime: 25,
            difficulty: "Medium"
          }
        ],
        dinner: [
          {
            name: "Baked Salmon with Vegetables",
            calories: 420,
            protein: 40,
            carbs: 25,
            fat: 20,
            ingredients: ["Salmon fillet", "Broccoli", "Sweet potato", "Lemon", "Herbs"],
            prepTime: 30,
            difficulty: "Medium"
          },
          {
            name: "Turkey Zucchini Boats",
            calories: 320,
            protein: 30,
            carbs: 18,
            fat: 14,
            ingredients: ["Ground turkey", "Zucchini", "Tomatoes", "Onions", "Cheese"],
            prepTime: 35,
            difficulty: "Medium"
          }
        ],
        snacks: [
          {
            name: "Apple with Almond Butter",
            calories: 190,
            protein: 6,
            carbs: 20,
            fat: 12,
            ingredients: ["Apple", "Almond butter"],
            prepTime: 2,
            difficulty: "Easy"
          },
          {
            name: "Protein Smoothie",
            calories: 180,
            protein: 25,
            carbs: 15,
            fat: 4,
            ingredients: ["Protein powder", "Banana", "Spinach", "Almond milk"],
            prepTime: 5,
            difficulty: "Easy"
          }
        ]
      },
      build_muscle: {
        breakfast: [
          {
            name: "Protein Pancakes",
            calories: 450,
            protein: 35,
            carbs: 40,
            fat: 18,
            ingredients: ["Protein powder", "Oats", "Eggs", "Banana", "Peanut butter"],
            prepTime: 15,
            difficulty: "Medium"
          },
          {
            name: "Overnight Oats with Nuts",
            calories: 420,
            protein: 20,
            carbs: 50,
            fat: 16,
            ingredients: ["Oats", "Greek yogurt", "Milk", "Mixed nuts", "Berries"],
            prepTime: 5,
            difficulty: "Easy"
          }
        ],
        lunch: [
          {
            name: "Chicken Rice Bowl",
            calories: 550,
            protein: 45,
            carbs: 60,
            fat: 12,
            ingredients: ["Chicken breast", "Brown rice", "Black beans", "Avocado", "Salsa"],
            prepTime: 20,
            difficulty: "Medium"
          },
          {
            name: "Tuna Pasta Salad",
            calories: 480,
            protein: 35,
            carbs: 55,
            fat: 14,
            ingredients: ["Whole wheat pasta", "Tuna", "Vegetables", "Olive oil", "Herbs"],
            prepTime: 15,
            difficulty: "Easy"
          }
        ],
        dinner: [
          {
            name: "Steak with Sweet Potato",
            calories: 620,
            protein: 50,
            carbs: 45,
            fat: 25,
            ingredients: ["Lean steak", "Sweet potato", "Asparagus", "Butter", "Garlic"],
            prepTime: 25,
            difficulty: "Medium"
          },
          {
            name: "Chicken Stir Fry",
            calories: 580,
            protein: 42,
            carbs: 50,
            fat: 22,
            ingredients: ["Chicken thigh", "Mixed vegetables", "Brown rice", "Soy sauce", "Sesame oil"],
            prepTime: 20,
            difficulty: "Medium"
          }
        ],
        snacks: [
          {
            name: "Trail Mix",
            calories: 280,
            protein: 12,
            carbs: 20,
            fat: 18,
            ingredients: ["Mixed nuts", "Dried fruit", "Dark chocolate chips"],
            prepTime: 2,
            difficulty: "Easy"
          },
          {
            name: "Cottage Cheese Bowl",
            calories: 220,
            protein: 25,
            carbs: 15,
            fat: 8,
            ingredients: ["Cottage cheese", "Pineapple", "Granola", "Honey"],
            prepTime: 3,
            difficulty: "Easy"
          }
        ]
      },
      maintain_weight: {
        breakfast: [
          {
            name: "Avocado Toast with Egg",
            calories: 380,
            protein: 18,
            carbs: 35,
            fat: 20,
            ingredients: ["Whole grain bread", "Avocado", "Egg", "Tomato", "Herbs"],
            prepTime: 10,
            difficulty: "Easy"
          },
          {
            name: "Smoothie Bowl",
            calories: 350,
            protein: 15,
            carbs: 45,
            fat: 14,
            ingredients: ["Frozen berries", "Banana", "Greek yogurt", "Granola", "Coconut"],
            prepTime: 8,
            difficulty: "Easy"
          }
        ],
        lunch: [
          {
            name: "Mediterranean Wrap",
            calories: 420,
            protein: 25,
            carbs: 45,
            fat: 18,
            ingredients: ["Whole wheat tortilla", "Hummus", "Grilled chicken", "Vegetables", "Feta"],
            prepTime: 12,
            difficulty: "Easy"
          },
          {
            name: "Lentil Soup with Bread",
            calories: 390,
            protein: 20,
            carbs: 55,
            fat: 10,
            ingredients: ["Lentils", "Vegetables", "Broth", "Whole grain bread", "Olive oil"],
            prepTime: 30,
            difficulty: "Medium"
          }
        ],
        dinner: [
          {
            name: "Grilled Fish with Quinoa",
            calories: 480,
            protein: 38,
            carbs: 40,
            fat: 18,
            ingredients: ["White fish", "Quinoa", "Roasted vegetables", "Lemon", "Herbs"],
            prepTime: 25,
            difficulty: "Medium"
          },
          {
            name: "Vegetable Curry with Rice",
            calories: 450,
            protein: 15,
            carbs: 65,
            fat: 16,
            ingredients: ["Mixed vegetables", "Coconut milk", "Curry spices", "Brown rice", "Cilantro"],
            prepTime: 35,
            difficulty: "Medium"
          }
        ],
        snacks: [
          {
            name: "Hummus with Vegetables",
            calories: 150,
            protein: 6,
            carbs: 18,
            fat: 8,
            ingredients: ["Hummus", "Carrots", "Cucumber", "Bell peppers"],
            prepTime: 3,
            difficulty: "Easy"
          },
          {
            name: "Greek Yogurt with Honey",
            calories: 160,
            protein: 15,
            carbs: 20,
            fat: 4,
            ingredients: ["Greek yogurt", "Honey", "Walnuts", "Cinnamon"],
            prepTime: 2,
            difficulty: "Easy"
          }
        ]
      }
    };

    return baseMeals[goal as keyof typeof baseMeals] || baseMeals.maintain_weight;
  };

  const mealPlan = getMealPlan();

  const filterMealsByDiet = (meals: any[]) => {
    return meals.filter(meal => {
      if (dietaryRestrictions.includes('Vegetarian')) {
        return !meal.ingredients.some((ing: string) => 
          ['chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'turkey', 'steak'].some(meat => 
            ing.toLowerCase().includes(meat)
          )
        );
      }
      if (dietaryRestrictions.includes('Vegan')) {
        return !meal.ingredients.some((ing: string) => 
          ['chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna', 'turkey', 'steak', 'egg', 'cheese', 'yogurt', 'milk', 'butter'].some(animal => 
            ing.toLowerCase().includes(animal)
          )
        );
      }
      return true;
    });
  };

  const MealCard: React.FC<{ meal: any; mealType: string }> = ({ meal, mealType }) => (
    <Card className="hover:shadow-lg transition-all duration-300">
      <div className="flex items-start justify-between mb-3">
        <h4 className="font-semibold text-gray-900">{meal.name}</h4>
        <span className="text-sm font-medium text-blue-600">{meal.calories} cal</span>
      </div>
      
      <div className="grid grid-cols-3 gap-2 mb-3 text-sm">
        <div className="text-center">
          <div className="font-medium text-gray-900">{meal.protein}g</div>
          <div className="text-gray-600">Protein</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">{meal.carbs}g</div>
          <div className="text-gray-600">Carbs</div>
        </div>
        <div className="text-center">
          <div className="font-medium text-gray-900">{meal.fat}g</div>
          <div className="text-gray-600">Fat</div>
        </div>
      </div>

      <div className="flex items-center space-x-4 mb-3 text-sm text-gray-600">
        <div className="flex items-center">
          <Clock size={14} className="mr-1" />
          {meal.prepTime} min
        </div>
        <div className="flex items-center">
          <ChefHat size={14} className="mr-1" />
          {meal.difficulty}
        </div>
      </div>

      <div className="mb-4">
        <div className="text-sm font-medium text-gray-700 mb-1">Ingredients:</div>
        <div className="text-sm text-gray-600">
          {meal.ingredients.join(', ')}
        </div>
      </div>

      <Button
        size="sm"
        className="w-full"
        onClick={() => addMealFromPlan({
          type: mealType,
          date: new Date(),
          entries: [{
            foodId: Math.random().toString(),
            foodName: meal.name,
            quantity: 1,
            calories: meal.calories,
            protein: meal.protein,
            carbs: meal.carbs,
            fat: meal.fat
          }],
          notes: `Suggested meal from ${goal.replace('_', ' ')} plan`
        })}
      >
        <Utensils size={16} className="mr-2" />
        Add to Meals
      </Button>
    </Card>
  );

  return (
    <div className="space-y-8">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Personalized Meal Plan</h2>
        <p className="text-gray-600">
          Designed for your {goal.replace('_', ' ')} goal with {calories} daily calories
        </p>
        {dietaryRestrictions.length > 0 && (
          <p className="text-sm text-blue-600 mt-1">
            Filtered for: {dietaryRestrictions.join(', ')}
          </p>
        )}
      </div>

      {Object.entries(mealPlan).map(([mealType, meals]) => (
        <div key={mealType}>
          <h3 className="text-xl font-semibold text-gray-900 mb-4 capitalize">
            {mealType} Options
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filterMealsByDiet(meals).slice(0, 2).map((meal, index) => (
              <MealCard key={index} meal={meal} mealType={mealType} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};