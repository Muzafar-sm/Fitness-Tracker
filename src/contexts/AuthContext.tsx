import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { User } from '../types';
import { apiService } from '../services/api';

interface AuthContextType {
  user: User | null;
  login: (email: string, password: string) => Promise<boolean>;
  register: (email: string, password: string, name: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (updates: Partial<User>) => void;
  loading: boolean;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check for existing session
    const savedUser = localStorage.getItem('fitnessUser');
    if (savedUser) {
      setUser(JSON.parse(savedUser));
    } else {
      // Create a mock user for development if no user is logged in
      const mockUser: User = {
        id: 'dev-user-123',
        email: 'dev@example.com',
        name: 'Development User',
        createdAt: new Date(),
        goals: {
          calories: 2000,
          protein: 150,
          carbs: 200,
          fat: 70,
          weeklyWorkouts: 3
        },
        preferences: {
          darkMode: false,
          units: 'metric'
        }
      };
      setUser(mockUser);
      localStorage.setItem('fitnessUser', JSON.stringify(mockUser));
    }
    setLoading(false);
  }, []);

  const login = async (email: string, password: string): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await apiService.login(email, password);
      if (response.error) {
        return false;
      }

      if (response.data) {
        apiService.setToken(response.data.access_token);
        
        // Get user data
        const userResponse = await apiService.getCurrentUser();
        if (userResponse.data) {
          const userData: User = {
            id: userResponse.data.id,
            email: userResponse.data.email,
            name: userResponse.data.name,
            createdAt: new Date(userResponse.data.created_at),
            goals: {
              calories: userResponse.data.calorie_goal,
              protein: userResponse.data.protein_goal,
              carbs: userResponse.data.carbs_goal,
              fat: userResponse.data.fat_goal,
              weeklyWorkouts: userResponse.data.weekly_workout_goal
            },
            preferences: {
              darkMode: userResponse.data.dark_mode,
              units: userResponse.data.units
            }
          };
          
          setUser(userData);
          localStorage.setItem('fitnessUser', JSON.stringify(userData));
          return true;
        }
      }
      return false;
    } catch (error) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const register = async (email: string, password: string, name: string): Promise<boolean> => {
    setLoading(true);
    try {
      const response = await apiService.register(email, password, name);
      if (response.error) {
        return false;
      }

      if (response.data) {
        apiService.setToken(response.data.access_token);
        
        // Get user data
        const userResponse = await apiService.getCurrentUser();
        if (userResponse.data) {
          const userData: User = {
            id: userResponse.data.id,
            email: userResponse.data.email,
            name: userResponse.data.name,
            createdAt: new Date(userResponse.data.created_at),
            goals: {
              calories: userResponse.data.calorie_goal,
              protein: userResponse.data.protein_goal,
              carbs: userResponse.data.carbs_goal,
              fat: userResponse.data.fat_goal,
              weeklyWorkouts: userResponse.data.weekly_workout_goal
            },
            preferences: {
              darkMode: userResponse.data.dark_mode,
              units: userResponse.data.units
            }
          };
          
          setUser(userData);
          localStorage.setItem('fitnessUser', JSON.stringify(userData));
          return true;
        }
      }
      return false;
    } catch (error) {
      return false;
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    setUser(null);
    apiService.clearToken();
    localStorage.removeItem('fitnessUser');
  };

  const updateUser = (updates: Partial<User>) => {
    if (user) {
      const updatedUser = { ...user, ...updates };
      setUser(updatedUser);
      localStorage.setItem('fitnessUser', JSON.stringify(updatedUser));
    }
  };

  const value = {
    user,
    login,
    register,
    logout,
    updateUser,
    loading
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};