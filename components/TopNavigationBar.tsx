import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Platform,
  StatusBar,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../contexts/ThemeContext';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useEffect } from 'react';

interface TopNavigationBarProps {
  title?: string;
  subtitle?: string;
  showBackButton?: boolean;
  showMenuButton?: boolean;
  showNotificationButton?: boolean;
  onBackPress?: () => void;
  onMenuPress?: () => void;
  onNotificationPress?: () => void;
  rightComponent?: React.ReactNode;
}

interface AnimatedIconButtonProps {
  iconName: keyof typeof MaterialIcons.glyphMap;
  onPress?: () => void;
  size?: number;
  color?: string;
  style?: any;
}

function AnimatedIconButton({
  iconName,
  onPress,
  size = 24,
  color = '#FFFFFF',
  style,
}: AnimatedIconButtonProps) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [{ scale: scale.value }],
      opacity: opacity.value,
    };
  });

  const handlePressIn = () => {
    scale.value = withSpring(0.9, { damping: 15, stiffness: 200 });
    opacity.value = withTiming(0.7, { duration: 100 });
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 100 });
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      onPressIn={handlePressIn}
      onPressOut={handlePressOut}
      style={[styles.iconButton, style]}
      activeOpacity={1}
    >
      <Animated.View style={[styles.iconContainer, animatedStyle]}>
        <MaterialIcons name={iconName} size={size} color={color} />
      </Animated.View>
    </TouchableOpacity>
  );
}

export default function TopNavigationBar({
  title = 'الرئيسية',
  subtitle,
  showBackButton = false,
  showMenuButton = true,
  showNotificationButton = true,
  onBackPress,
  onMenuPress,
  onNotificationPress,
  rightComponent,
}: TopNavigationBarProps) {
  const insets = useSafeAreaInsets();
  const { isDark } = useAppTheme();

  const titleOpacity = useSharedValue(0);
  const titleTranslateY = useSharedValue(20);

  useEffect(() => {
    titleOpacity.value = withTiming(1, { duration: 600 });
    titleTranslateY.value = withSpring(0, { damping: 15, stiffness: 100 });
  }, [title]);

  const titleAnimatedStyle = useAnimatedStyle(() => {
    return {
      opacity: titleOpacity.value,
      transform: [{ translateY: titleTranslateY.value }],
    };
  });

  const gradientColors = isDark
    ? ['#1A237E', '#3949AB', '#5C6BC0'] as const
    : ['#1976D2', '#42A5F5', '#64B5F6'] as const;

  return (
    <>
      <StatusBar
        barStyle={isDark ? 'light-content' : 'light-content'}
        backgroundColor="transparent"
        translucent
      />
      <LinearGradient
        colors={gradientColors}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[
          styles.container,
          {
            paddingTop: insets.top + 10,
            minHeight: insets.top + 70,
          },
        ]}
      >
        {/* الطبقة العلوية للتأثيرات البصرية */}
        <View style={styles.overlayPattern} />
        
        {/* المحتوى الرئيسي */}
        <View style={styles.content}>
          {/* الجانب الأيسر */}
          <View style={styles.leftSection}>
            {showBackButton ? (
              <AnimatedIconButton
                iconName="arrow-back"
                onPress={onBackPress}
                size={26}
                color="#FFFFFF"
              />
            ) : showMenuButton ? (
              <AnimatedIconButton
                iconName="menu"
                onPress={onMenuPress}
                size={26}
                color="#FFFFFF"
              />
            ) : null}
          </View>

          {/* المنطقة الوسطى */}
          <View style={styles.centerSection}>
            <Animated.View style={titleAnimatedStyle}>
              <Text style={styles.title}>{title}</Text>
              {subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
            </Animated.View>
          </View>

          {/* الجانب الأيمن */}
          <View style={styles.rightSection}>
            {rightComponent ? (
              rightComponent
            ) : (
              <View style={styles.rightButtons}>
                {showNotificationButton && (
                  <AnimatedIconButton
                    iconName="notifications"
                    onPress={onNotificationPress}
                    size={24}
                    color="#FFFFFF"
                    style={styles.notificationButton}
                  />
                )}
                <AnimatedIconButton
                  iconName="more-vert"
                  onPress={() => console.log('More options')}
                  size={24}
                  color="#FFFFFF"
                />
              </View>
            )}
          </View>
        </View>

        {/* الخط السفلي المتوهج */}
        <View style={styles.bottomGlow} />
      </LinearGradient>
    </>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 12,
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
    paddingHorizontal: 16,
    paddingBottom: 12,
    minHeight: 60,
  },
  leftSection: {
    flex: 1,
    alignItems: 'flex-start',
  },
  centerSection: {
    flex: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightSection: {
    flex: 1,
    alignItems: 'flex-end',
  },
  rightButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    textAlign: 'center',
    textShadowColor: 'rgba(0, 0, 0, 0.3)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  subtitle: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginTop: 2,
    fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
  },
  iconButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    backdropFilter: 'blur(10px)',
  },
  iconContainer: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  notificationButton: {
    position: 'relative',
  },
  bottomGlow: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    shadowColor: '#FFFFFF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
  },
});