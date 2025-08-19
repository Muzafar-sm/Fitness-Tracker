import React, { useState } from 'react';
import { User, Target, Activity, Utensils, ArrowRight, ArrowLeft } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Card } from '../ui/Card';

interface UserGoals {
  age: number;
  gender: 'male' | 'female';
  height: number; // cm
  weight: number; // kg
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
  goal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  targetWeight?: number;
  workoutsPerWeek: number;
  dietaryRestrictions: string[];
  experience: 'beginner' | 'intermediate' | 'advanced';
}

interface OnboardingFlowProps {
  onComplete: (goals: UserGoals, calculatedCalories: number) => void;
}

export const OnboardingFlow: React.FC<OnboardingFlowProps> = ({ onComplete }) => {
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [goals, setGoals] = useState<UserGoals>({
    age: 25,
    gender: 'male',
    height: 175,
    weight: 70,
    activityLevel: 'moderately_active',
    goal: 'maintain_weight',
    workoutsPerWeek: 3,
    dietaryRestrictions: [],
    experience: 'beginner'
  });

  const totalSteps = 4;

  const calculateCalories = (userGoals: UserGoals): number => {
    // Calculate BMR using Mifflin-St Jeor Equation
    let bmr: number;
    if (userGoals.gender === 'male') {
      bmr = 88.362 + (13.397 * userGoals.weight) + (4.799 * userGoals.height) - (5.677 * userGoals.age);
    } else {
      bmr = 447.593 + (9.247 * userGoals.weight) + (3.098 * userGoals.height) - (4.330 * userGoals.age);
    }

    // Apply activity multiplier
    const activityMultipliers = {
      sedentary: 1.2,
      lightly_active: 1.375,
      moderately_active: 1.55,
      very_active: 1.725,
      extremely_active: 1.9
    };

    let tdee = bmr * activityMultipliers[userGoals.activityLevel];

    // Adjust based on goal
    switch (userGoals.goal) {
      case 'lose_weight':
        tdee -= 500; // 500 calorie deficit for 1lb/week loss
        break;
      case 'gain_weight':
      case 'build_muscle':
        tdee += 300; // 300 calorie surplus for gradual weight gain
        break;
      default:
        break;
    }

    return Math.round(tdee);
  };

  const calculateMacros = (calories: number, goal: string) => {
    let proteinRatio, carbRatio, fatRatio;

    switch (goal) {
      case 'lose_weight':
        proteinRatio = 0.35;
        carbRatio = 0.35;
        fatRatio = 0.30;
        break;
      case 'build_muscle':
        proteinRatio = 0.30;
        carbRatio = 0.45;
        fatRatio = 0.25;
        break;
      case 'gain_weight':
        proteinRatio = 0.25;
        carbRatio = 0.50;
        fatRatio = 0.25;
        break;
      default:
        proteinRatio = 0.30;
        carbRatio = 0.40;
        fatRatio = 0.30;
    }

    return {
      protein: Math.round((calories * proteinRatio) / 4), // 4 calories per gram
      carbs: Math.round((calories * carbRatio) / 4),
      fat: Math.round((calories * fatRatio) / 9) // 9 calories per gram
    };
  };

  const handleNext = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    } else {
      const calculatedCalories = calculateCalories(goals);
      onComplete(goals, calculatedCalories);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const updateGoals = (updates: Partial<UserGoals>) => {
    setGoals({ ...goals, ...updates });
  };

  const toggleDietaryRestriction = (restriction: string) => {
    const current = goals.dietaryRestrictions;
    if (current.includes(restriction)) {
      updateGoals({ dietaryRestrictions: current.filter(r => r !== restriction) });
    } else {
      updateGoals({ dietaryRestrictions: [...current, restriction] });
    }
  };

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <User className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Tell us about yourself</h2>
              <p className="text-gray-600">We'll use this information to personalize your experience</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Age"
                type="number"
                value={goals.age}
                onChange={(e) => updateGoals({ age: Number(e.target.value) })}
                min="13"
                max="100"
              />
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                <select
                  value={goals.gender}
                  onChange={(e) => updateGoals({ gender: e.target.value as 'male' | 'female' })}
                  className="block w-full rounded-lg border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                >
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                </select>
              </div>
              <Input
                label="Height (cm)"
                type="number"
                value={goals.height}
                onChange={(e) => updateGoals({ height: Number(e.target.value) })}
                min="100"
                max="250"
              />
              <Input
                label="Weight (kg)"
                type="number"
                value={goals.weight}
                onChange={(e) => updateGoals({ weight: Number(e.target.value) })}
                min="30"
                max="300"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Activity Level</label>
              <div className="space-y-2">
                {[
                  { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
                  { value: 'lightly_active', label: 'Lightly Active', desc: 'Light exercise 1-3 days/week' },
                  { value: 'moderately_active', label: 'Moderately Active', desc: 'Moderate exercise 3-5 days/week' },
                  { value: 'very_active', label: 'Very Active', desc: 'Hard exercise 6-7 days/week' },
                  { value: 'extremely_active', label: 'Extremely Active', desc: 'Very hard exercise, physical job' }
                ].map((level) => (
                  <label key={level.value} className="flex items-center p-3 border rounded-lg cursor-pointer hover:bg-gray-50">
                    <input
                      type="radio"
                      name="activityLevel"
                      value={level.value}
                      checked={goals.activityLevel === level.value}
                      onChange={(e) => updateGoals({ activityLevel: e.target.value as any })}
                      className="mr-3"
                    />
                    <div>
                      <div className="font-medium text-gray-900">{level.label}</div>
                      <div className="text-sm text-gray-600">{level.desc}</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 2:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Target className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">What's your goal?</h2>
              <p className="text-gray-600">Choose your primary fitness objective</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[
                { value: 'lose_weight', label: 'Lose Weight', desc: 'Burn fat and get leaner', icon: '🔥' },
                { value: 'maintain_weight', label: 'Maintain Weight', desc: 'Stay healthy and fit', icon: '⚖️' },
                { value: 'gain_weight', label: 'Gain Weight', desc: 'Increase overall body weight', icon: '📈' },
                { value: 'build_muscle', label: 'Build Muscle', desc: 'Increase muscle mass and strength', icon: '💪' }
              ].map((goal) => (
                <label key={goal.value} className={`flex items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                  goals.goal === goal.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                }`}>
                  <input
                    type="radio"
                    name="goal"
                    value={goal.value}
                    checked={goals.goal === goal.value}
                    onChange={(e) => updateGoals({ goal: e.target.value as any })}
                    className="sr-only"
                  />
                  <div className="text-2xl mr-4">{goal.icon}</div>
                  <div>
                    <div className="font-medium text-gray-900">{goal.label}</div>
                    <div className="text-sm text-gray-600">{goal.desc}</div>
                  </div>
                </label>
              ))}
            </div>

            {(goals.goal === 'lose_weight' || goals.goal === 'gain_weight') && (
              <Input
                label={`Target Weight (kg)`}
                type="number"
                value={goals.targetWeight || ''}
                onChange={(e) => updateGoals({ targetWeight: Number(e.target.value) })}
                placeholder="Enter your target weight"
                min="30"
                max="300"
              />
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Fitness Experience</label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                {[
                  { value: 'beginner', label: 'Beginner', desc: 'New to fitness' },
                  { value: 'intermediate', label: 'Intermediate', desc: '6+ months experience' },
                  { value: 'advanced', label: 'Advanced', desc: '2+ years experience' }
                ].map((level) => (
                  <label key={level.value} className={`flex flex-col items-center p-4 border-2 rounded-lg cursor-pointer transition-all ${
                    goals.experience === level.value ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="experience"
                      value={level.value}
                      checked={goals.experience === level.value}
                      onChange={(e) => updateGoals({ experience: e.target.value as any })}
                      className="sr-only"
                    />
                    <div className="font-medium text-gray-900">{level.label}</div>
                    <div className="text-sm text-gray-600 text-center">{level.desc}</div>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 3:
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Activity className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Workout Preferences</h2>
              <p className="text-gray-600">Help us create your perfect workout plan</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                How many days per week do you want to work out?
              </label>
              <div className="grid grid-cols-4 gap-3">
                {[2, 3, 4, 5, 6, 7].map((days) => (
                  <label key={days} className={`flex items-center justify-center p-3 border-2 rounded-lg cursor-pointer transition-all ${
                    goals.workoutsPerWeek === days ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="radio"
                      name="workoutsPerWeek"
                      value={days}
                      checked={goals.workoutsPerWeek === days}
                      onChange={(e) => updateGoals({ workoutsPerWeek: Number(e.target.value) })}
                      className="sr-only"
                    />
                    <div className="text-center">
                      <div className="font-bold text-lg text-gray-900">{days}</div>
                      <div className="text-xs text-gray-600">days</div>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">Dietary Restrictions (Optional)</label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {[
                  'Vegetarian',
                  'Vegan',
                  'Gluten-Free',
                  'Dairy-Free',
                  'Keto',
                  'Paleo',
                  'Low-Carb',
                  'Halal',
                  'Kosher'
                ].map((restriction) => (
                  <label key={restriction} className={`flex items-center p-3 border rounded-lg cursor-pointer transition-all ${
                    goals.dietaryRestrictions.includes(restriction) ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-gray-300'
                  }`}>
                    <input
                      type="checkbox"
                      checked={goals.dietaryRestrictions.includes(restriction)}
                      onChange={() => toggleDietaryRestriction(restriction)}
                      className="mr-2"
                    />
                    <span className="text-sm font-medium text-gray-900">{restriction}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>
        );

      case 4:
        const calculatedCalories = calculateCalories(goals);
        const macros = calculateMacros(calculatedCalories, goals.goal);
        
        return (
          <div className="space-y-6">
            <div className="text-center mb-8">
              <Utensils className="w-16 h-16 text-blue-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-gray-900 mb-2">Your Personalized Plan</h2>
              <p className="text-gray-600">Based on your goals, here's what we recommend</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Daily Nutrition Goals</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Daily Calories:</span>
                    <span className="font-bold text-xl text-blue-600">{calculatedCalories}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Protein:</span>
                    <span className="font-semibold text-gray-900">{macros.protein}g</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Carbohydrates:</span>
                    <span className="font-semibold text-gray-900">{macros.carbs}g</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Fat:</span>
                    <span className="font-semibold text-gray-900">{macros.fat}g</span>
                  </div>
                </div>
              </Card>

              <Card>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Workout Schedule</h3>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Frequency:</span>
                    <span className="font-semibold text-gray-900">{goals.workoutsPerWeek} days/week</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Experience Level:</span>
                    <span className="font-semibold text-gray-900 capitalize">{goals.experience}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-gray-600">Primary Goal:</span>
                    <span className="font-semibold text-gray-900 capitalize">
                      {goals.goal.replace('_', ' ')}
                    </span>
                  </div>
                </div>
              </Card>
            </div>

            <Card className="bg-gradient-to-r from-blue-50 to-emerald-50 border-blue-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">🎯 Personalized Recommendations</h3>
              <div className="space-y-3 text-sm">
                {goals.goal === 'lose_weight' && (
                  <>
                    <p>• Focus on compound exercises and cardio for maximum calorie burn</p>
                    <p>• Maintain a moderate calorie deficit of 500 calories per day</p>
                    <p>• Prioritize protein to preserve muscle mass during weight loss</p>
                  </>
                )}
                {goals.goal === 'build_muscle' && (
                  <>
                    <p>• Emphasize progressive overload with compound movements</p>
                    <p>• Consume protein within 30 minutes post-workout</p>
                    <p>• Allow adequate rest between training sessions for recovery</p>
                  </>
                )}
                {goals.goal === 'maintain_weight' && (
                  <>
                    <p>• Balance strength training with cardiovascular exercise</p>
                    <p>• Focus on consistency rather than intensity</p>
                    <p>• Maintain current calorie intake with balanced macros</p>
                  </>
                )}
                {goals.goal === 'gain_weight' && (
                  <>
                    <p>• Focus on strength training to build lean muscle mass</p>
                    <p>• Eat frequent, nutrient-dense meals throughout the day</p>
                    <p>• Limit cardio to maintain calorie surplus</p>
                  </>
                )}
              </div>
            </Card>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center px-4">
      <div className="max-w-4xl w-full">
        <Card className="p-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-600">Step {currentStep} of {totalSteps}</span>
              <span className="text-sm font-medium text-gray-600">{Math.round((currentStep / totalSteps) * 100)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${(currentStep / totalSteps) * 100}%` }}
              />
            </div>
          </div>

          {/* Step Content */}
          {renderStep()}

          {/* Navigation */}
          <div className="flex justify-between mt-8 pt-6 border-t border-gray-200">
            <Button
              variant="outline"
              onClick={handlePrevious}
              disabled={currentStep === 1}
            >
              <ArrowLeft size={16} className="mr-2" />
              Previous
            </Button>
            <Button onClick={handleNext}>
              {currentStep === totalSteps ? 'Complete Setup' : 'Next'}
              <ArrowRight size={16} className="ml-2" />
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
};