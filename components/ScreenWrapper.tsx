import React from 'react';
import { ScrollView, View, ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

interface ScreenWrapperProps {
  children: React.ReactNode;
  style?: ViewStyle;
  scrollable?: boolean;
  showsVerticalScrollIndicator?: boolean;
}

// ارتفاع الشريط العائم الثابت
const TAB_BAR_HEIGHT = 72;
const TAB_BAR_PADDING = 16;

export function ScreenWrapper({ 
  children, 
  style, 
  scrollable = true,
  showsVerticalScrollIndicator = false 
}: ScreenWrapperProps) {
  const insets = useSafeAreaInsets();
  
  // حساب المساحة السفلية الآمنة
  const bottomInset = TAB_BAR_HEIGHT + Math.max(insets.bottom, 8) + TAB_BAR_PADDING + 16;

  if (scrollable) {
    return (
      <ScrollView 
        style={[{ flex: 1 }, style]}
        contentContainerStyle={{ 
          paddingBottom: bottomInset,
          flexGrow: 1
        }}
        showsVerticalScrollIndicator={showsVerticalScrollIndicator}
        keyboardShouldPersistTaps="handled"
      >
        {children}
      </ScrollView>
    );
  }

  return (
    <View style={[{ flex: 1, paddingBottom: bottomInset }, style]}>
      {children}
    </View>
  );
}

export default ScreenWrapper;