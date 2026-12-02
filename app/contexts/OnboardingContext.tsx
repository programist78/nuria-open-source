import AsyncStorage from '@react-native-async-storage/async-storage';
import createContextHook from '@nkzw/create-context-hook';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { OnboardingData } from '@/types/onboarding';

const STORAGE_KEY = '@mealion_onboarding';
const TOTAL_STEPS = 21;

const initialData: OnboardingData = {
  unitSystem: 'metric',
  currentStep: 0,
};

export const [OnboardingProvider, useOnboarding] = createContextHook(() => {
  const [data, setData] = useState<OnboardingData>(initialData);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    // loadData();
  }, []);

  const loadData = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      console.log('stored', stored)
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed.birthDate) {
          parsed.birthDate = new Date(parsed.birthDate);
        }
        setData(parsed);
      }
    } catch (error) {
      console.error('Failed to load onboarding data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateData = useCallback(async (updates: Partial<OnboardingData>) => {
    const newData = { ...data, ...updates };
    setData(newData);
    
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newData));
    } catch (error) {
      console.error('Failed to save onboarding data:', error);
    }
  }, [data]);

  const nextStep = useCallback(() => {
    const newStep = Math.min(data.currentStep + 1, TOTAL_STEPS);
    updateData({ currentStep: newStep });
  }, [data.currentStep, updateData]);

  const previousStep = useCallback(() => {
    const newStep = Math.max(data.currentStep - 1, 0);
    updateData({ currentStep: newStep });
  }, [data.currentStep, updateData]);

  const resetOnboarding = useCallback(async () => {
    setData(initialData);
    try {
      await AsyncStorage.removeItem(STORAGE_KEY);
    } catch (error) {
      console.error('Failed to reset onboarding data:', error);
    }
  }, []);

  const progress = data.currentStep / TOTAL_STEPS;

  return useMemo(() => ({
    data,
    updateData,
    nextStep,
    previousStep,
    resetOnboarding,
    isLoading,
    progress,
    totalSteps: TOTAL_STEPS,
  }), [data, updateData, nextStep, previousStep, resetOnboarding, isLoading, progress]);
});
