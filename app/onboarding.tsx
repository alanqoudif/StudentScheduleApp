import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Dimensions,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { Button, Card, useTheme } from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  interpolate,
} from 'react-native-reanimated';

const { width } = Dimensions.get('window');

const onboardingData = [
  {
    id: 1,
    title: 'نظم جدولك الجامعي',
    description: 'أضف محاضراتك وجداولك الدراسية بسهولة واحصل على تذكيرات للمواعيد المهمة',
    icon: 'schedule',
  },
  {
    id: 2,
    title: 'إدارة الفصول الدراسية',
    description: 'تتبع جميع فصولك الدراسية ومواعيدها في مكان واحد منظم وسهل الوصول',
    icon: 'school',
  },
  {
    id: 3,
    title: 'خدمة التوصيل المميزة',
    description: 'احصل على خدمة توصيل الطلبات داخل الحرم الجامعي مع إمكانية تحقيق أرباح إضافية',
    icon: 'delivery-dining',
  },
];

export default function OnboardingScreen() {
  const theme = useTheme();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollViewRef = useRef<ScrollView>(null);
  const translateX = useSharedValue(0);

  const handleNext = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    if (currentIndex < onboardingData.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollViewRef.current?.scrollTo({
        x: nextIndex * width,
        animated: true,
      });
    } else {
      handleFinish();
    }
  };

  const handleSkip = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    handleFinish();
  };

  const handleFinish = async () => {
    try {
      await AsyncStorage.setItem('hasSeenOnboarding', 'true');
      router.replace('/auth');
    } catch (error) {
      console.error('Error saving onboarding state:', error);
    }
  };

  const onScroll = (event: any) => {
    const scrollX = event.nativeEvent.contentOffset.x;
    const index = Math.round(scrollX / width);
    setCurrentIndex(index);
    translateX.value = scrollX;
  };

  const animatedDotStyle = (index: number) =>
    useAnimatedStyle(() => {
      const inputRange = [
        (index - 1) * width,
        index * width,
        (index + 1) * width,
      ];
      
      const scale = interpolate(
        translateX.value,
        inputRange,
        [0.8, 1.2, 0.8],
        'clamp'
      );
      
      const opacity = interpolate(
        translateX.value,
        inputRange,
        [0.5, 1, 0.5],
        'clamp'
      );

      return {
        transform: [{ scale: withSpring(scale) }],
        opacity: withSpring(opacity),
      };
    });

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <TouchableOpacity onPress={handleSkip} style={styles.skipButton}>
          <Text style={[styles.skipText, { color: theme.colors.secondary }]}>تخطي</Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        ref={scrollViewRef}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        style={styles.scrollView}
      >
        {onboardingData.map((item, index) => (
          <View key={item.id} style={styles.slide}>
            <Card style={[styles.card, { backgroundColor: theme.colors.primary }]}>
              <Card.Content style={styles.cardContent}>
                <MaterialIcons
                  name={item.icon as any}
                  size={80}
                  color={theme.colors.onPrimary}
                  style={styles.icon}
                />
                <Text style={[styles.title, { color: theme.colors.onPrimary }]}>{item.title}</Text>
                <Text style={[styles.description, { color: theme.colors.onPrimary }]}>{item.description}</Text>
              </Card.Content>
            </Card>
          </View>
        ))}
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.pagination}>
          {onboardingData.map((_, index) => (
            <Animated.View
              key={index}
              style={[
                styles.dot,
                animatedDotStyle(index),
                {
                  backgroundColor:
                    index === currentIndex ? theme.colors.primary : theme.colors.outline,
                },
              ]}
            />
          ))}
        </View>

        <Button
          mode="contained"
          onPress={handleNext}
          style={[styles.nextButton, { backgroundColor: theme.colors.primary }]}
          contentStyle={styles.buttonContent}
        >
          {currentIndex === onboardingData.length - 1 ? 'ابدأ الآن' : 'التالي'}
        </Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
  },
  skipButton: {
    padding: 10,
  },
  skipText: {
    fontSize: 16,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  slide: {
    width,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  card: {
    width: '100%',
    borderRadius: 20,
    elevation: 8,
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
  },
  cardContent: {
    alignItems: 'center',
    paddingVertical: 40,
    paddingHorizontal: 20,
  },
  icon: {
    marginBottom: 20,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    textAlign: 'center',
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    opacity: 0.9,
  },
  footer: {
    paddingHorizontal: 20,
    paddingBottom: 40,
    paddingTop: 20,
  },
  pagination: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  dot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    marginHorizontal: 5,
  },
  nextButton: {
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: 8,
  },
});