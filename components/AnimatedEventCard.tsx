import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Dimensions,
} from 'react-native';
import { Card } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAppTheme } from '../contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  interpolate,
  runOnJS,
} from 'react-native-reanimated';
import { useEffect } from 'react';

const { width } = Dimensions.get('window');

interface Event {
  id: string;
  title: string;
  time: string;
  type: 'lecture' | 'exam' | 'assignment' | 'reminder';
  location?: string;
  description?: string;
  completed?: boolean;
}

interface AnimatedEventCardProps {
  event: Event;
  onPress?: () => void;
  onToggleComplete?: (id: string) => void;
  index: number;
}

const getEventTypeConfig = (type: Event['type']) => {
  switch (type) {
    case 'lecture':
      return {
        icon: 'school' as keyof typeof MaterialIcons.glyphMap,
        colors: ['#667eea', '#764ba2'] as const,
        label: 'محاضرة',
      };
    case 'exam':
      return {
        icon: 'quiz' as keyof typeof MaterialIcons.glyphMap,
        colors: ['#ffecd2', '#fcb69f'] as const,
        label: 'امتحان',
      };
    case 'assignment':
      return {
        icon: 'assignment' as keyof typeof MaterialIcons.glyphMap,
        colors: ['#a8edea', '#fed6e3'] as const,
        label: 'واجب',
      };
    case 'reminder':
      return {
        icon: 'notifications' as keyof typeof MaterialIcons.glyphMap,
        colors: ['#f093fb', '#f5576c'] as const,
        label: 'تذكير',
      };
    default:
      return {
        icon: 'event' as keyof typeof MaterialIcons.glyphMap,
        colors: ['#667eea', '#764ba2'] as const,
        label: 'حدث',
      };
  }
};

export default function AnimatedEventCard({
  event,
  onPress,
  onToggleComplete,
  index,
}: AnimatedEventCardProps) {
  const { isDark } = useAppTheme();
  const config = getEventTypeConfig(event.type);
  
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const translateX = useSharedValue(50);
  const rotateY = useSharedValue(10);
  const checkScale = useSharedValue(event.completed ? 1 : 0);

  useEffect(() => {
    const delay = index * 150;
    const timer = setTimeout(() => {
      scale.value = withSpring(1, { damping: 15, stiffness: 100 });
      opacity.value = withTiming(1, { duration: 600 });
      translateX.value = withSpring(0, { damping: 15, stiffness: 100 });
      rotateY.value = withSpring(0, { damping: 15, stiffness: 100 });
    }, delay);

    return () => clearTimeout(timer);
  }, [index]);

  useEffect(() => {
    checkScale.value = withSpring(event.completed ? 1 : 0, {
      damping: 15,
      stiffness: 200,
    });
  }, [event.completed]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        { scale: scale.value },
        { translateX: translateX.value },
        {
          perspective: 1000,
        },
        {
          rotateY: `${rotateY.value}deg`,
        },
      ],
      opacity: opacity.value,
    };
  });

  const checkAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: checkScale.value }],
      opacity: interpolate(checkScale.value, [0, 1], [0, 1]),
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 200 });
    runOnJS(Haptics.impactAsync)(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
  };

  const handleToggleComplete = () => {
    if (onToggleComplete) {
      onToggleComplete(event.id);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    }
  };

  return (
    <Animated.View style={[styles.container, animatedStyle]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        activeOpacity={1}
      >
        <Card style={[styles.card, event.completed && styles.completedCard]}>
          <LinearGradient
            colors={event.completed ? ['#95a5a6', '#bdc3c7'] : config.colors}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={styles.gradient}
          >
            {/* طبقة التأثيرات البصرية */}
            <View style={styles.overlayPattern} />
            
            <View style={styles.content}>
              {/* الجانب الأيسر - الأيقونة والنوع */}
              <View style={styles.leftSection}>
                <View style={styles.iconContainer}>
                  <MaterialIcons 
                    name={config.icon} 
                    size={24} 
                    color="#FFFFFF" 
                  />
                </View>
                <Text style={styles.typeLabel}>{config.label}</Text>
              </View>
              
              {/* الجانب الأوسط - المحتوى */}
              <View style={styles.middleSection}>
                <Text style={[styles.title, event.completed && styles.completedText]}>
                  {event.title}
                </Text>
                <Text style={styles.time}>{event.time}</Text>
                {event.location && (
                  <View style={styles.locationContainer}>
                    <MaterialIcons name="location-on" size={14} color="rgba(255, 255, 255, 0.8)" />
                    <Text style={styles.location}>{event.location}</Text>
                  </View>
                )}
              </View>
              
              {/* الجانب الأيمن - زر الإكمال */}
              <TouchableOpacity
                style={styles.checkButton}
                onPress={handleToggleComplete}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <View style={styles.checkCircle}>
                  <Animated.View style={[styles.checkMark, checkAnimatedStyle]}>
                    <MaterialIcons 
                      name="check" 
                      size={18} 
                      color="#FFFFFF" 
                    />
                  </Animated.View>
                </View>
              </TouchableOpacity>
            </View>
            
            {/* الخط السفلي المتوهج */}
            <View style={styles.bottomAccent} />
          </LinearGradient>
        </Card>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    marginHorizontal: 16,
    marginVertical: 6,
  },
  card: {
    borderRadius: 16,
    elevation: 8,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    overflow: 'hidden',
  },
  completedCard: {
    opacity: 0.8,
  },
  gradient: {
    padding: 16,
    minHeight: 100,
    position: 'relative',
  },
  overlayPattern: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    opacity: 0.6,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    zIndex: 1,
  },
  leftSection: {
    alignItems: 'center',
    marginRight: 12,
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 4,
  },
  typeLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
  },
  middleSection: {
    flex: 1,
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 4,
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  completedText: {
    textDecorationLine: 'line-through',
    opacity: 0.7,
  },
  time: {
    fontSize: 14,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  locationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  location: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.8)',
    marginLeft: 4,
  },
  checkButton: {
    padding: 4,
  },
  checkCircle: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  checkMark: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  bottomAccent: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.6,
    shadowRadius: 4,
  },
});