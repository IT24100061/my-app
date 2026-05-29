/* eslint-disable react-hooks/set-state-in-effect */
import { useState, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Task {
  id: string;
  title: string;
  description: string;
  category: string; // Category ID
  priority: 'low' | 'medium' | 'high';
  dueDate: string; // ISO date string (YYYY-MM-DD)
  completed: boolean;
  isStarred?: boolean;
  createdAt: string;
}

export interface Category {
  id: string;
  name: string;
  color: string; // Hex or HSL color code
  symbol: string; // Symbol name for expo-symbols
}

export interface FocusSession {
  id: string;
  duration: number; // in minutes
  type: 'work' | 'short_break' | 'long_break';
  timestamp: string; // ISO string
}

export interface UserProfile {
  name: string;
  points: number;
  level: number;
}

// Initial seed categories
const SEED_CATEGORIES: Category[] = [
  { id: '1', name: 'Work', color: '#FF4D4D', symbol: 'briefcase' },
  { id: '2', name: 'Personal', color: '#3B82F6', symbol: 'person' },
  { id: '3', name: 'Shopping', color: '#10B981', symbol: 'cart' },
  { id: '4', name: 'Fitness', color: '#8B5CF6', symbol: 'figure.run' },
  { id: '5', name: 'Ideas', color: '#F59E0B', symbol: 'lightbulb' },
];

// Initial seed tasks
const SEED_TASKS: Task[] = [
  {
    id: 't1',
    title: 'Complete Mobile App UI Design',
    description: 'Design key views for the dashboard, focus screen, and settings page with smooth glassmorphism vibes.',
    category: '1',
    priority: 'high',
    dueDate: new Date().toISOString().split('T')[0],
    completed: true,
    isStarred: true,
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  },
  {
    id: 't2',
    title: 'Morning Yoga and Stretching',
    description: 'Daily 20 minutes routine to maintain high energy and mental focus before coding.',
    category: '4',
    priority: 'medium',
    dueDate: new Date().toISOString().split('T')[0],
    completed: false,
    isStarred: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 't3',
    title: 'Groceries for Weekly Prep',
    description: 'Buy organic eggs, avocados, almond milk, spinach, berries, and salmon.',
    category: '3',
    priority: 'low',
    dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    completed: false,
    isStarred: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 't4',
    title: 'Brainstorm Startup Ideas',
    description: 'Sketch layout concepts for a micro-SaaS and list 3 high-impact features.',
    category: '5',
    priority: 'medium',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    completed: false,
    isStarred: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 't5',
    title: 'Refactor Custom State Hook',
    description: 'Optimize local storage persistence inside the useTasks custom hook for lag-free CRUD.',
    category: '1',
    priority: 'high',
    dueDate: new Date(Date.now() - 86400000).toISOString().split('T')[0],
    completed: true,
    isStarred: false,
    createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

// Initial seed focus history
const SEED_FOCUS_HISTORY: FocusSession[] = [
  { id: 'f1', duration: 25, type: 'work', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'f2', duration: 25, type: 'work', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'f3', duration: 5, type: 'short_break', timestamp: new Date(Date.now() - 86400000 * 3).toISOString() },
  { id: 'f4', duration: 25, type: 'work', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
  { id: 'f5', duration: 25, type: 'work', timestamp: new Date(Date.now() - 86400000 * 1).toISOString() },
  { id: 'f6', duration: 15, type: 'long_break', timestamp: new Date(Date.now() - 86400000 * 1).toISOString() },
];

const SEED_PROFILE: UserProfile = {
  name: 'Productivity Hero',
  points: 120,
  level: 2,
};

// Storage Keys
const STORAGE_KEYS = {
  TASKS: 'super_app_tasks',
  CATEGORIES: 'super_app_categories',
  FOCUS: 'super_app_focus_history',
  PROFILE: 'super_app_user_profile',
};

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [focusHistory, setFocusHistory] = useState<FocusSession[]>([]);
  const [userProfile, setUserProfile] = useState<UserProfile>(SEED_PROFILE);
  const [loading, setLoading] = useState(true);

  // Platform-adaptive helper for loading/saving
  const loadData = async () => {
    await Promise.resolve(); // Defer state sets to avoid synchronous effect renders
    try {
      if (Platform.OS === 'web') {
        const storedTasks = localStorage.getItem(STORAGE_KEYS.TASKS);
        const storedCategories = localStorage.getItem(STORAGE_KEYS.CATEGORIES);
        const storedFocus = localStorage.getItem(STORAGE_KEYS.FOCUS);
        const storedProfile = localStorage.getItem(STORAGE_KEYS.PROFILE);

        if (storedTasks) setTasks(JSON.parse(storedTasks));
        else {
          setTasks(SEED_TASKS);
          localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(SEED_TASKS));
        }

        if (storedCategories) setCategories(JSON.parse(storedCategories));
        else {
          setCategories(SEED_CATEGORIES);
          localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
        }

        if (storedFocus) setFocusHistory(JSON.parse(storedFocus));
        else {
          setFocusHistory(SEED_FOCUS_HISTORY);
          localStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(SEED_FOCUS_HISTORY));
        }

        if (storedProfile) setUserProfile(JSON.parse(storedProfile));
        else {
          setUserProfile(SEED_PROFILE);
          localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE));
        }
      } else {
        // Native AsyncStorage
        const [tasksVal, catsVal, focusVal, profVal] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.TASKS),
          AsyncStorage.getItem(STORAGE_KEYS.CATEGORIES),
          AsyncStorage.getItem(STORAGE_KEYS.FOCUS),
          AsyncStorage.getItem(STORAGE_KEYS.PROFILE),
        ]);

        if (tasksVal) setTasks(JSON.parse(tasksVal));
        else {
          setTasks(SEED_TASKS);
          await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(SEED_TASKS));
        }

        if (catsVal) setCategories(JSON.parse(catsVal));
        else {
          setCategories(SEED_CATEGORIES);
          await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
        }

        if (focusVal) setFocusHistory(JSON.parse(focusVal));
        else {
          setFocusHistory(SEED_FOCUS_HISTORY);
          await AsyncStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(SEED_FOCUS_HISTORY));
        }

        if (profVal) setUserProfile(JSON.parse(profVal));
        else {
          setUserProfile(SEED_PROFILE);
          await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE));
        }
      }
    } catch (e) {
      console.warn('Failed to load storage data, falling back to seeds.', e);
      setTasks(SEED_TASKS);
      setCategories(SEED_CATEGORIES);
      setFocusHistory(SEED_FOCUS_HISTORY);
      setUserProfile(SEED_PROFILE);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const saveTasks = async (newTasks: Task[]) => {
    setTasks(newTasks);
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(newTasks));
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(newTasks));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveCategories = async (newCats: Category[]) => {
    setCategories(newCats);
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCats));
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(newCats));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveFocusHistory = async (newHistory: FocusSession[]) => {
    setFocusHistory(newHistory);
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(newHistory));
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(newHistory));
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveProfile = async (newProfile: UserProfile) => {
    setUserProfile(newProfile);
    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
      } else {
        await AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(newProfile));
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Gamification helper: award points and trigger levels
  const awardPoints = (amount: number) => {
    const updatedPoints = userProfile.points + amount;
    // Level calculation: Every 100 points is a new level
    const newLevel = Math.max(1, Math.floor(updatedPoints / 100) + 1);
    
    saveProfile({
      ...userProfile,
      points: updatedPoints,
      level: newLevel,
    });
  };

  // --- Task CRUD Operations ---

  const addTask = (taskData: Omit<Task, 'id' | 'completed' | 'createdAt'>) => {
    const newTask: Task = {
      ...taskData,
      id: Math.random().toString(36).substring(2, 9),
      completed: false,
      createdAt: new Date().toISOString(),
    };
    const updated = [newTask, ...tasks];
    saveTasks(updated);
    awardPoints(15); // Add task gets 15 points
  };

  const updateTask = (id: string, updatedFields: Partial<Omit<Task, 'id' | 'createdAt'>>) => {
    const updated = tasks.map((task) => {
      if (task.id === id) {
        return { ...task, ...updatedFields };
      }
      return task;
    });
    saveTasks(updated);
  };

  const deleteTask = (id: string) => {
    const updated = tasks.filter((task) => task.id !== id);
    saveTasks(updated);
  };

  const toggleTaskCompletion = (id: string) => {
    let completedPointsAwarded = 0;
    const updated = tasks.map((task) => {
      if (task.id === id) {
        const nextState = !task.completed;
        if (nextState) {
          // Task completed: Priority-based points
          completedPointsAwarded = task.priority === 'high' ? 40 : task.priority === 'medium' ? 25 : 15;
        } else {
          // Task uncompleted: Deduct priority-based points
          completedPointsAwarded = task.priority === 'high' ? -40 : task.priority === 'medium' ? -25 : -15;
        }
        return { ...task, completed: nextState };
      }
      return task;
    });
    saveTasks(updated);
    if (completedPointsAwarded !== 0) {
      awardPoints(completedPointsAwarded);
    }
  };

  // --- Category Operations ---

  const addCategory = (catData: Omit<Category, 'id'>) => {
    const newCat: Category = {
      ...catData,
      id: Math.random().toString(36).substring(2, 9),
    };
    const updated = [...categories, newCat];
    saveCategories(updated);
  };

  const deleteCategory = (id: string) => {
    const updated = categories.filter((cat) => cat.id !== id);
    saveCategories(updated);
    // Re-bind tasks that were in this category to first remaining category or none
    const backupCatId = updated[0]?.id || '1';
    const updatedTasks = tasks.map((t) => (t.category === id ? { ...t, category: backupCatId } : t));
    saveTasks(updatedTasks);
  };

  // --- Focus Session Operations ---

  const addFocusSession = (sessionData: Omit<FocusSession, 'id' | 'timestamp'>) => {
    const newSession: FocusSession = {
      ...sessionData,
      id: Math.random().toString(36).substring(2, 9),
      timestamp: new Date().toISOString(),
    };
    const updated = [newSession, ...focusHistory];
    saveFocusHistory(updated);

    // Focus completed awards a massive amount of points!
    if (sessionData.type === 'work') {
      awardPoints(Math.floor(sessionData.duration * 2)); // 50 points for standard 25 mins Pomodoro
    } else {
      awardPoints(5); // Break gives 5 points
    }
  };

  // --- Utility Options ---

  const resetData = async () => {
    setTasks(SEED_TASKS);
    setCategories(SEED_CATEGORIES);
    setFocusHistory(SEED_FOCUS_HISTORY);
    setUserProfile(SEED_PROFILE);

    try {
      if (Platform.OS === 'web') {
        localStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(SEED_TASKS));
        localStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES));
        localStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(SEED_FOCUS_HISTORY));
        localStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE));
      } else {
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.TASKS, JSON.stringify(SEED_TASKS)),
          AsyncStorage.setItem(STORAGE_KEYS.CATEGORIES, JSON.stringify(SEED_CATEGORIES)),
          AsyncStorage.setItem(STORAGE_KEYS.FOCUS, JSON.stringify(SEED_FOCUS_HISTORY)),
          AsyncStorage.setItem(STORAGE_KEYS.PROFILE, JSON.stringify(SEED_PROFILE)),
        ]);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const updateProfileName = (name: string) => {
    saveProfile({
      ...userProfile,
      name,
    });
  };

  return {
    tasks,
    categories,
    focusHistory,
    userProfile,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
    addCategory,
    deleteCategory,
    addFocusSession,
    updateProfileName,
    resetData,
  };
}
