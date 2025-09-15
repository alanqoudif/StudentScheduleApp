import React from 'react';
import { View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useColorScheme } from 'react-native';

interface BottomActionsProps {
  children: React.ReactNode;
  style?: ViewStyle;
  blurred?: boolean;
}

// ارتفاع الشريط العائم الثابت
const TAB_BAR_HEIGHT = 72;
const TAB_BAR_PADDING = 16;

export function BottomActions({ 
  children, 
  style, 
  blurred = true 
}: BottomActionsProps) {
  const insets = useSafeAreaInsets();
  const colorScheme = useColorScheme();
  
  // حساب الموضع السفلي الآمن
  const bottom = TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + TAB_BAR_PADDING + 12;

  const containerStyle: ViewStyle = {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom,
    padding: 16,
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 12,
    shadowOffset: { height: 6, width: 0 },
    elevation: 6,
  };

  if (blurred) {
    return (
      <View style={[containerStyle, style]}>
        <BlurView
          intensity={20}
          tint={colorScheme === 'dark' ? 'dark' : 'light'}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: colorScheme === 'dark' 
              ? 'rgba(11,18,32,0.82)' 
              : 'rgba(255,255,255,0.82)',
          }}
        />
        {children}
      </View>
    );
  }

  return (
    <View 
      style={[
        containerStyle,
        {
          backgroundColor: colorScheme === 'dark' 
            ? 'rgba(11,18,32,0.95)' 
            : 'rgba(255,255,255,0.95)',
        },
        style
      ]}
    >
      {children}
    </View>
  );
}

export default BottomActions;