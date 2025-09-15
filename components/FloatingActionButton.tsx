import React from 'react';
import { Pressable, ViewStyle } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';

interface FloatingActionButtonProps {
  onPress: () => void;
  icon?: keyof typeof Ionicons.glyphMap;
  size?: number;
  backgroundColor?: string;
  iconColor?: string;
  style?: ViewStyle;
  accessibilityLabel?: string;
}

// ارتفاع الشريط العائم الثابت
const TAB_BAR_HEIGHT = 72;
const TAB_BAR_PADDING = 16;

export function FloatingActionButton({
  onPress,
  icon = 'add',
  size = 56,
  backgroundColor = '#3B82F6',
  iconColor = '#FFFFFF',
  style,
  accessibilityLabel = 'إضافة'
}: FloatingActionButtonProps) {
  const insets = useSafeAreaInsets();
  const scale = useSharedValue(1);
  
  // حساب الموضع السفلي الآمن
  const bottom = TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + TAB_BAR_PADDING + 16;

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }]
  }));

  const handlePressIn = () => {
    scale.value = withSpring(0.95, { damping: 15, stiffness: 300 });
  };

  const handlePressOut = () => {
    scale.value = withSpring(1, { damping: 15, stiffness: 300 });
  };

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    onPress();
  };

  return (
    <Animated.View
      style={[
        {
          position: 'absolute',
          right: 16,
          bottom,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor,
          alignItems: 'center',
          justifyContent: 'center',
          shadowColor: '#000',
          shadowOpacity: 0.25,
          shadowRadius: 14,
          shadowOffset: { height: 10, width: 0 },
          elevation: 8,
        },
        style,
        animatedStyle
      ]}
    >
      <Pressable
        onPress={handlePress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={{
          width: '100%',
          height: '100%',
          alignItems: 'center',
          justifyContent: 'center',
          borderRadius: size / 2,
        }}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <Ionicons name={icon} size={size * 0.4} color={iconColor} />
      </Pressable>
    </Animated.View>
  );
}

export default FloatingActionButton;