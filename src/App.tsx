import React, { useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { DataProvider } from './contexts/DataContext';
import { OnboardingFlow } from './components/onBoarding/OnboardingFlow';
import { MealPlan } from './components/plans/MealPlan';
import { WorkoutPlan } from './components/plans/WorkoutPlan';
import { LandingPage } from './components/landing/LandingPage';
import { LoginForm } from './components/auth/LoginForm';
import { RegisterForm } from './components/auth/RegisterForm';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Dashboard } from './components/dashboard/Dashboard';
import { Workouts } from './components/workouts/Workouts';
import { Nutrition } from './components/nutrition/Nutrition';
import { Progress } from './components/progress/Progress';
import { SocialFeed } from './components/social/SocialFeed';
import { Settings } from './components/settings/Settings';

interface UserGoals {
  age: number;
  gender: 'male' | 'female';
  height: number;
  weight: number;
  activityLevel: 'sedentary' | 'lightly_active' | 'moderately_active' | 'very_active' | 'extremely_active';
  goal: 'lose_weight' | 'maintain_weight' | 'gain_weight' | 'build_muscle';
  targetWeight?: number;
  workoutsPerWeek: number;
  dietaryRestrictions: string[];
  experience: 'beginner' | 'intermediate' | 'advanced';
}

function AuthScreen() {
  const [isLogin, setIsLogin] = useState(true);
  const [showAuth, setShowAuth] = useState(false);

  if (!showAuth) {
    return <LandingPage onGetStarted={() => setShowAuth(true)} />;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full">
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <button
            onClick={() => setShowAuth(false)}
            className="mb-4 text-sm text-gray-600 hover:text-gray-900 transition-colors"
          >
            ← Back to home
          </button>
          {isLogin ? (
            <LoginForm onToggleMode={() => setIsLogin(false)} />
          ) : (
            <RegisterForm onToggleMode={() => setIsLogin(true)} />
          )}
        </div>
      </div>
    </div>
  );
}

function MainApp() {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showOnboarding, setShowOnboarding] = useState(!user?.goals?.calories);
  const [showPlans, setShowPlans] = useState(false);
  const [userGoals, setUserGoals] = useState<UserGoals | null>(null);
  const [calculatedCalories, setCalculatedCalories] = useState(0);
  const [darkMode, setDarkMode] = useState(user?.preferences.darkMode || false);

  const handleOnboardingComplete = (goals: UserGoals, calories: number) => {
    setUserGoals(goals);
    setCalculatedCalories(calories);
    
    // Calculate macros
    const calculateMacros = (calories: number, goal: string) => {
      let proteinRatio, carbRatio, fatRatio;
      switch (goal) {
        case 'lose_weight':
          proteinRatio = 0.35; carbRatio = 0.35; fatRatio = 0.30;
          break;
        case 'build_muscle':
          proteinRatio = 0.30; carbRatio = 0.45; fatRatio = 0.25;
          break;
        case 'gain_weight':
          proteinRatio = 0.25; carbRatio = 0.50; fatRatio = 0.25;
          break;
        default:
          proteinRatio = 0.30; carbRatio = 0.40; fatRatio = 0.30;
      }
      return {
        protein: Math.round((calories * proteinRatio) / 4),
        carbs: Math.round((calories * carbRatio) / 4),
        fat: Math.round((calories * fatRatio) / 9)
      };
    };

    const macros = calculateMacros(calories, goals.goal);
    
    // Update user with calculated goals
    updateUser({
      goals: {
        calories: calories,
        protein: macros.protein,
        carbs: macros.carbs,
        fat: macros.fat,
        weeklyWorkouts: goals.workoutsPerWeek
      }
    });
    
    setShowOnboarding(false);
    setShowPlans(true);
  };

  const toggleDarkMode = () => {
    const newDarkMode = !darkMode;
    setDarkMode(newDarkMode);
    if (user) {
      updateUser({
        preferences: {
          ...user.preferences,
          darkMode: newDarkMode
        }
      });
    }
  };

  const renderContent = () => {
    if (showPlans && userGoals) {
      return (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Your Personalized Plans</h1>
              <p className="text-gray-600 mt-1">Meal and workout suggestions based on your goals</p>
            </div>
            <button
              onClick={() => setShowPlans(false)}
              className="text-blue-600 hover:text-blue-700 font-medium"
            >
              Continue to Dashboard →
            </button>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
            <div>
              <MealPlan
                goal={userGoals.goal}
                calories={calculatedCalories}
                dietaryRestrictions={userGoals.dietaryRestrictions}
              />
            </div>
            <div>
              <WorkoutPlan
                goal={userGoals.goal}
                experience={userGoals.experience}
                workoutsPerWeek={userGoals.workoutsPerWeek}
              />
            </div>
          </div>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'workouts':
        return <Workouts />;
      case 'nutrition':
        return <Nutrition />;
      case 'progress':
        return <Progress />;
      case 'social':
        return user ? <SocialFeed 
          posts={[]}
          friends={[]}
          currentUser={user}
          onCreatePost={() => {}}
          onLikePost={() => {}}
          onCommentPost={() => {}}
          onAddFriend={() => {}}
          onAcceptFriend={() => {}}
          onRemoveFriend={() => {}}
        /> : <Dashboard />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  if (showOnboarding) {
    return <OnboardingFlow onComplete={handleOnboardingComplete} />;
  }

  return (
    <div className={`min-h-screen bg-gray-50 ${darkMode ? 'dark' : ''}`}>
      <Navbar darkMode={darkMode} toggleDarkMode={toggleDarkMode} />
      <div className="flex">
        <Sidebar activeTab={activeTab} onTabChange={setActiveTab} />
        <main className="flex-1 p-8">
          <div className="max-w-7xl mx-auto">
            {renderContent()}
          </div>
        </main>
      </div>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return <AuthScreen />;
  }

  return (
    <DataProvider>
      <MainApp />
    </DataProvider>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;