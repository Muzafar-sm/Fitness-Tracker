import React, { useState } from 'react';
import { User, Target, Bell, Shield, Download } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { Card } from '../ui/Card';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';

export const Settings: React.FC = () => {
  const { user, updateUser } = useAuth();
  const [activeTab, setActiveTab] = useState('profile');
  
  const [profileData, setProfileData] = useState({
    name: user?.name || '',
    email: user?.email || ''
  });

  const [goals, setGoals] = useState({
    calories: user?.goals.calories || 2000,
    protein: user?.goals.protein || 150,
    carbs: user?.goals.carbs || 200,
    fat: user?.goals.fat || 70,
    weeklyWorkouts: user?.goals.weeklyWorkouts || 4
  });

  const tabs = [
    { id: 'profile', name: 'Profile', icon: User },
    { id: 'goals', name: 'Goals', icon: Target },
    { id: 'notifications', name: 'Notifications', icon: Bell },
    { id: 'privacy', name: 'Privacy', icon: Shield },
    { id: 'data', name: 'Data', icon: Download }
  ];

  const handleProfileSave = () => {
    if (user) {
      updateUser({
        name: profileData.name,
        email: profileData.email
      });
    }
  };

  const handleGoalsSave = () => {
    if (user) {
      updateUser({
        goals: goals
      });
    }
  };

  const exportData = () => {
    // In a real app, this would export user data
    const data = {
      profile: user,
      exportDate: new Date().toISOString()
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'fitness-data.json';
    a.click();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600 mt-1">Manage your account and preferences</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Sidebar */}
        <Card padding="sm">
          <nav className="space-y-1">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center px-3 py-2 text-left rounded-lg transition-colors duration-200 ${
                    activeTab === tab.id
                      ? 'bg-blue-50 text-blue-700'
                      : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon size={18} className="mr-3" />
                  <span className="font-medium">{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </Card>

        {/* Content */}
        <div className="lg:col-span-3">
          {activeTab === 'profile' && (
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Profile Information</h2>
                <p className="text-gray-600">Update your personal information</p>
              </div>

              <div className="space-y-4">
                <Input
                  label="Full Name"
                  value={profileData.name}
                  onChange={(e) => setProfileData({ ...profileData, name: e.target.value })}
                />
                <Input
                  label="Email Address"
                  type="email"
                  value={profileData.email}
                  onChange={(e) => setProfileData({ ...profileData, email: e.target.value })}
                />
                
                <div className="pt-4">
                  <Button onClick={handleProfileSave}>
                    Save Changes
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'goals' && (
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Fitness Goals</h2>
                <p className="text-gray-600">Set your daily and weekly targets</p>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Daily Nutrition Goals</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input
                      label="Daily Calories"
                      type="number"
                      value={goals.calories}
                      onChange={(e) => setGoals({ ...goals, calories: Number(e.target.value) })}
                      min="1000"
                      max="5000"
                    />
                    <Input
                      label="Protein (g)"
                      type="number"
                      value={goals.protein}
                      onChange={(e) => setGoals({ ...goals, protein: Number(e.target.value) })}
                      min="50"
                      max="500"
                    />
                    <Input
                      label="Carbohydrates (g)"
                      type="number"
                      value={goals.carbs}
                      onChange={(e) => setGoals({ ...goals, carbs: Number(e.target.value) })}
                      min="50"
                      max="500"
                    />
                    <Input
                      label="Fat (g)"
                      type="number"
                      value={goals.fat}
                      onChange={(e) => setGoals({ ...goals, fat: Number(e.target.value) })}
                      min="20"
                      max="200"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-lg font-medium text-gray-900 mb-4">Weekly Workout Goal</h3>
                  <div className="max-w-xs">
                    <Input
                      label="Workouts per week"
                      type="number"
                      value={goals.weeklyWorkouts}
                      onChange={(e) => setGoals({ ...goals, weeklyWorkouts: Number(e.target.value) })}
                      min="1"
                      max="7"
                    />
                  </div>
                </div>

                <div className="pt-4">
                  <Button onClick={handleGoalsSave}>
                    Save Goals
                  </Button>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'notifications' && (
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Notification Preferences</h2>
                <p className="text-gray-600">Choose how you want to be notified</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Workout Reminders</h4>
                    <p className="text-sm text-gray-600">Get reminded about your scheduled workouts</p>
                  </div>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Progress Updates</h4>
                    <p className="text-sm text-gray-600">Weekly progress summaries</p>
                  </div>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Goal Achievements</h4>
                    <p className="text-sm text-gray-600">Notifications when you reach your goals</p>
                  </div>
                  <input type="checkbox" className="rounded" defaultChecked />
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'privacy' && (
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Privacy & Security</h2>
                <p className="text-gray-600">Control your privacy and security settings</p>
              </div>

              <div className="space-y-6">
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Profile Visibility</h4>
                    <p className="text-sm text-gray-600">Control who can see your profile</p>
                  </div>
                  <select className="rounded-lg border-gray-300">
                    <option>Private</option>
                    <option>Friends Only</option>
                    <option>Public</option>
                  </select>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-medium text-gray-900">Data Sharing</h4>
                    <p className="text-sm text-gray-600">Allow anonymous data sharing for research</p>
                  </div>
                  <input type="checkbox" className="rounded" />
                </div>

                <div className="pt-4 border-t border-gray-200">
                  <Button variant="danger">
                    Delete Account
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    This action cannot be undone. All your data will be permanently deleted.
                  </p>
                </div>
              </div>
            </Card>
          )}

          {activeTab === 'data' && (
            <Card>
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Data Management</h2>
                <p className="text-gray-600">Export or import your fitness data</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Export Data</h4>
                    <p className="text-sm text-gray-600">Download all your fitness data as JSON</p>
                  </div>
                  <Button variant="outline" onClick={exportData}>
                    <Download size={16} className="mr-2" />
                    Export
                  </Button>
                </div>
                
                <div className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-gray-900">Clear All Data</h4>
                    <p className="text-sm text-gray-600">Remove all workouts, meals, and progress data</p>
                  </div>
                  <Button variant="danger">
                    Clear Data
                  </Button>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
};