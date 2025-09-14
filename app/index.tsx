import { useEffect } from 'react';
import { router } from 'expo-router';
import { View, Platform } from 'react-native';
import { ActivityIndicator, useTheme } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as SecureStore from 'expo-secure-store';

export default function Index() {
  const theme = useTheme();
  
  useEffect(() => {
    checkAppState();
  }, []);

  const checkAppState = async () => {
    try {
      // Check if user has seen onboarding
      const hasSeenOnboarding = await AsyncStorage.getItem('hasSeenOnboarding');
      
      if (!hasSeenOnboarding) {
        router.replace('/onboarding');
        return;
      }

      // Check if user is authenticated
      let token = null;
      if (Platform.OS !== 'web') {
        token = await SecureStore.getItemAsync('userToken');
      } else {
        // For web, use localStorage as fallback
        token = localStorage.getItem('userToken');
      }
      
      if (token) {
        router.replace('/(tabs)');
      } else {
        router.replace('/auth');
      }
    } catch (error) {
      console.error('Error checking app state:', error);
      router.replace('/onboarding');
    }
  };

  return (
    <View style={{ 
      flex: 1, 
      justifyContent: 'center', 
      alignItems: 'center',
      backgroundColor: theme.colors.background
    }}>
      <ActivityIndicator size="large" color={theme.colors.primary} />
    </View>
  );
}