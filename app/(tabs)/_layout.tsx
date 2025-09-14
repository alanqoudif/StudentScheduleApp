import { Tabs } from 'expo-router';
import { MaterialIcons } from '@expo/vector-icons';
import { useTheme } from 'react-native-paper';
import { useAppTheme } from '../../contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import { Platform, View } from 'react-native';
import Animated, { 
  useSharedValue, 
  useAnimatedStyle, 
  withSpring, 
  withTiming,
  interpolate
} from 'react-native-reanimated';
import { useEffect } from 'react';

interface AnimatedTabIconProps {
  name: keyof typeof MaterialIcons.glyphMap;
  color: string;
  size: number;
  focused: boolean;
}

function AnimatedTabIcon({ name, color, size, focused }: AnimatedTabIconProps) {
  const scale = useSharedValue(focused ? 1 : 0.8);
  const opacity = useSharedValue(focused ? 1 : 0.7);
  const translateY = useSharedValue(focused ? -2 : 0);
  const indicatorWidth = useSharedValue(focused ? 1 : 0);

  useEffect(() => {
    scale.value = withSpring(focused ? 1.1 : 0.9, {
      damping: 15,
      stiffness: 150,
    });
    opacity.value = withTiming(focused ? 1 : 0.6, { duration: 200 });
    translateY.value = withSpring(focused ? -3 : 0, {
      damping: 12,
      stiffness: 100,
    });
    indicatorWidth.value = withSpring(focused ? 1 : 0, {
      damping: 15,
      stiffness: 120,
    });
  }, [focused]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateY: translateY.value }
      ],
      opacity: opacity.value,
    };
  });

  const indicatorStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(indicatorWidth.value, [0, 1], [0, 24]),
      opacity: indicatorWidth.value,
    };
  });

  return (
    <View style={{ alignItems: 'center' }}>
      <Animated.View style={[
        {
          height: 3,
          backgroundColor: color,
          borderRadius: 2,
          marginBottom: 2,
        },
        indicatorStyle
      ]} />
      <Animated.View style={animatedStyle}>
        <View style={{
          padding: 4,
          borderRadius: 8,
          backgroundColor: focused ? (color + '15') : 'transparent',
        }}>
          <MaterialIcons name={name} size={size} color={color} />
        </View>
      </Animated.View>
    </View>
  );
}

export default function TabLayout() {
  const theme = useTheme();
  const { isDark } = useAppTheme();

  const handleTabPress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: isDark ? '#4FC3F7' : '#1976D2',
        tabBarInactiveTintColor: isDark ? '#B0BEC5' : '#6B7280',
        tabBarStyle: {
          backgroundColor: isDark ? '#1E1E1E' : '#FFFFFF',
          borderTopColor: isDark ? '#333333' : '#E0E0E0',
          borderTopWidth: 0.5,
          paddingBottom: Platform.OS === 'ios' ? 20 : 12,
          paddingTop: 12,
          height: Platform.OS === 'ios' ? 85 : 75,
          shadowColor: isDark ? '#000000' : '#000000',
          shadowOffset: {
            width: 0,
            height: -2,
          },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 8,
          elevation: 8,
          borderRadius: 20,
          marginHorizontal: 10,
          marginBottom: Platform.OS === 'ios' ? 0 : 10,
          position: 'absolute',
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '600',
          marginTop: 4,
          fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
        },
        tabBarIconStyle: {
          marginBottom: 4,
        },
        tabBarItemStyle: {
          paddingVertical: 6,
          paddingHorizontal: 8,
          borderRadius: 12,
          marginHorizontal: 4,
        },
        tabBarActiveBackgroundColor: isDark ? 'rgba(79, 195, 247, 0.1)' : 'rgba(25, 118, 210, 0.08)',
        tabBarHideOnKeyboard: true,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon 
              name="home" 
              size={size} 
              color={color} 
              focused={focused} 
            />
          ),
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'الجدول',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon 
              name="schedule" 
              size={size} 
              color={color} 
              focused={focused} 
            />
          ),
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tabs.Screen
        name="classes"
        options={{
          title: 'الفصول',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon 
              name="school" 
              size={size} 
              color={color} 
              focused={focused} 
            />
          ),
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tabs.Screen
        name="delivery"
        options={{
          title: 'التوصيل',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon 
              name="delivery-dining" 
              size={size} 
              color={color} 
              focused={focused} 
            />
          ),
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
          tabBarIcon: ({ color, size, focused }) => (
            <AnimatedTabIcon 
              name="settings" 
              size={size} 
              color={color} 
              focused={focused} 
            />
          ),
        }}
        listeners={{
          tabPress: handleTabPress,
        }}
      />
    </Tabs>
  );
}