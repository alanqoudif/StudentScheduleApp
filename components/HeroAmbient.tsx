import React from 'react';
import { View, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from 'react-native-paper';

export function HeroAmbient() {
  const theme = useTheme();
  
  // استخدام لون الثيم الأساسي مع شفافية متدرجة
  const primaryColor = theme.colors.primary;
  
  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {/* هالة طويلة تتلاشى تدريجياً نحو الأسفل */}
      <LinearGradient
        colors={[
          `${primaryColor}14`, // بداية واضحة تحت العنوان/الأيام (8% opacity)
          `${primaryColor}0A`, // متوسط (4% opacity)
          `${primaryColor}05`, // خفيف (2% opacity)
          `${primaryColor}00`  // ذوبان ناعم (0% opacity)
        ]}
        locations={[0, 0.35, 0.7, 1]}
        start={{ x: 0.5, y: 0.0 }}
        end={{ x: 0.5, y: 1.0 }}
        style={{
          position: 'absolute',
          top: 0,
          left: -24,   // تمديد أفقي بسيط عشان ما يبان أي حافة
          right: -24,
          height: 360, // طويلة بحيث تمتد خلف أول/ثاني بطاقة
        }}
      />
    </View>
  );
}

export default HeroAmbient;