import { Tabs } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useColorScheme, Platform, I18nManager, View, Pressable } from 'react-native';
import { BlurView } from 'expo-blur';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import * as Haptics from 'expo-haptics';
import React from 'react';

const ACTIVE = '#4EA8FF';
const INACTIVE = '#9AA3AF';
const HIGHLIGHT_BG = 'rgba(78,168,255,0.14)';
const HIGHLIGHT_BORDER = 'rgba(78,168,255,0.25)';

function FloatingTabBar({ state, descriptors, navigation }: any) {
  const insets = useSafeAreaInsets();
  const isRTL = I18nManager.isRTL;
  const colorScheme = useColorScheme();

  // لتموضع الهايلايت السائل
  const itemWidth = useSharedValue(0);
  const translateX = useSharedValue(0);

  React.useEffect(() => {
    // حساب موضع الهايلايت على التبويب الحالي
    const index = state.index;
    if (itemWidth.value > 0) {
      const x = index * itemWidth.value + itemWidth.value / 2 - 20; // 20 نصف عرض الحبة ~40
      translateX.value = withSpring(
        isRTL ? (state.routes.length - 1 - index) * itemWidth.value + itemWidth.value / 2 - 20 : x,
        {
          damping: 14,
          stiffness: 180,
        }
      );
    }
  }, [state.index, itemWidth.value]);

  const getIconName = (routeName: string): keyof typeof Ionicons.glyphMap => {
     switch (routeName) {
       case 'index':
         return 'home';
       case 'schedule':
         return 'today';
       case 'classes':
         return 'school';
       case 'delivery':
         return 'car';
       case 'settings':
         return 'settings';
       default:
         return 'home';
     }
   };

  return (
    <View pointerEvents="box-none" style={{ position: 'absolute', left: 0, right: 0, bottom: 0 }}>
      <View
        style={{
          paddingHorizontal: 16,
          paddingBottom: Math.max(insets.bottom, 8),
        }}
      >
        <BlurView
          intensity={25}
          tint={colorScheme === 'dark' ? 'dark' : 'light'}
          style={{
            height: 72,
            borderRadius: 28,
            ...(Platform.OS === 'ios' ? { borderCurve: 'continuous' as any } : null),
            overflow: 'hidden',
            // ظل ناعم محسن
            shadowColor: '#000',
            shadowOpacity: 0.18,
            shadowRadius: 18,
            shadowOffset: { width: 0, height: 12 },
            elevation: 20,
            backgroundColor: colorScheme === 'dark' ? 'rgba(8,12,20,0.78)' : 'rgba(255,255,255,0.78)',
          }}
        >
          {/* الهايلايت السائل */}
          <Animated.View
            style={[
              {
                position: 'absolute',
                top: 16,
                width: 40,
                height: 40,
                borderRadius: 20,
                backgroundColor: HIGHLIGHT_BG,
                borderWidth: 1,
                borderColor: HIGHLIGHT_BORDER,
              },
              useAnimatedStyle(() => ({ transform: [{ translateX: translateX.value }] })),
            ]}
          />

          {/* الأيقونات */}
          <View
            onLayout={(e) => {
              const w = e.nativeEvent.layout.width;
              itemWidth.value = w / state.routes.length;
              // تمركز أولي
              const idx = state.index;
              const x = idx * (w / state.routes.length) + (w / state.routes.length) / 2 - 20;
              translateX.value = withTiming(
                isRTL ? (state.routes.length - 1 - idx) * (w / state.routes.length) + (w / state.routes.length) / 2 - 20 : x,
                { duration: 0 }
              );
            }}
            style={{
              flexDirection: isRTL ? 'row-reverse' : 'row',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingHorizontal: 10,
              height: 72,
            }}
          >
            {state.routes.map((route: any, index: number) => {
              const focused = state.index === index;
              const onPress = () => {
                // Haptic feedback for tab selection
                Haptics.selectionAsync();
                
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!focused && !event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              };

              const iconName = getIconName(route.name);

              return (
                <Pressable
                  key={route.key}
                  onPress={onPress}
                  onLongPress={() => {
                    // Haptic feedback for long press
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    
                    navigation.emit({
                      type: 'tabLongPress',
                      target: route.key,
                    });
                  }}
                  style={{
                    flex: 1,
                    height: 72,
                    alignItems: 'center',
                    justifyContent: 'center',
                    // مساحة لمس كريمة
                    paddingVertical: 10,
                  }}
                  accessibilityRole="tab"
                  accessibilityLabel={descriptors[route.key].options.title}
                >
                  <Ionicons
                    name={iconName}
                    size={focused ? 30 : 28}
                    color={focused ? ACTIVE : INACTIVE}
                  />
                </Pressable>
              );
            })}
          </View>
        </BlurView>
      </View>
    </View>
  );
}

export default function TabLayout() {
  return (
    <Tabs
      tabBar={(props) => <FloatingTabBar {...props} />}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false, // أيقونات فقط
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'الرئيسية',
        }}
      />
      <Tabs.Screen
        name="schedule"
        options={{
          title: 'الجدول',
        }}
      />
      <Tabs.Screen
        name="classes"
        options={{
          title: 'الفصول',
        }}
      />
      <Tabs.Screen
        name="delivery"
        options={{
          title: 'التوصيل',
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'الإعدادات',
        }}
      />
    </Tabs>
  );
}