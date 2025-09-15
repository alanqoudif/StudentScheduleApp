import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import {
  Card,
  FAB,
  Portal,
  Modal,
  TextInput,
  Button,
  Chip,
  useTheme,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../contexts/ThemeContext';
import ScreenWrapper from '../../components/ScreenWrapper';
import FloatingActionButton from '../../components/FloatingActionButton';

interface ScheduleItem {
  id: string;
  title: string;
  day: string;
  startTime: string;
  endTime: string;
  location: string;
  instructor: string;
  color: string;
}

const DAYS = [
  { key: 'sunday', label: 'الأحد' },
  { key: 'monday', label: 'الاثنين' },
  { key: 'tuesday', label: 'الثلاثاء' },
  { key: 'wednesday', label: 'الأربعاء' },
  { key: 'thursday', label: 'الخميس' },
];

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#6366f1'
];

export default function ScheduleScreen() {
  const theme = useTheme();
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [schedule, setSchedule] = useState<ScheduleItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [selectedDay, setSelectedDay] = useState('sunday');
  const [newItem, setNewItem] = useState({
    title: '',
    day: 'sunday',
    startTime: '',
    endTime: '',
    location: '',
    instructor: '',
    color: COLORS[0],
  });

  useEffect(() => {
    loadSchedule();
  }, []);

  const loadSchedule = async () => {
    try {
      const scheduleString = await AsyncStorage.getItem('schedule');
      if (scheduleString) {
        setSchedule(JSON.parse(scheduleString));
      } else {
        // Load sample schedule
        const sampleSchedule: ScheduleItem[] = [
          {
            id: '1',
            title: 'الرياضيات المتقدمة',
            day: 'sunday',
            startTime: '08:00',
            endTime: '09:30',
            location: 'قاعة A101',
            instructor: 'د. أحمد محمد',
            color: '#3b82f6',
          },
          {
            id: '2',
            title: 'الفيزياء العامة',
            day: 'sunday',
            startTime: '10:00',
            endTime: '11:30',
            location: 'مختبر الفيزياء',
            instructor: 'د. فاطمة علي',
            color: '#ef4444',
          },
          {
            id: '3',
            title: 'البرمجة المتقدمة',
            day: 'monday',
            startTime: '09:00',
            endTime: '10:30',
            location: 'مختبر الحاسوب',
            instructor: 'د. محمد أحمد',
            color: '#10b981',
          },
          {
            id: '4',
            title: 'الكيمياء العضوية',
            day: 'tuesday',
            startTime: '11:00',
            endTime: '12:30',
            location: 'مختبر الكيمياء',
            instructor: 'د. سارة حسن',
            color: '#f59e0b',
          },
        ];
        setSchedule(sampleSchedule);
        await AsyncStorage.setItem('schedule', JSON.stringify(sampleSchedule));
      }
    } catch (error) {
      console.error('Error loading schedule:', error);
    }
  };

  const saveSchedule = async (newSchedule: ScheduleItem[]) => {
    try {
      await AsyncStorage.setItem('schedule', JSON.stringify(newSchedule));
      setSchedule(newSchedule);
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const addScheduleItem = async () => {
    if (!newItem.title || !newItem.startTime || !newItem.endTime) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const item: ScheduleItem = {
      id: Date.now().toString(),
      ...newItem,
    };

    const updatedSchedule = [...schedule, item];
    await saveSchedule(updatedSchedule);
    
    setNewItem({
      title: '',
      day: 'sunday',
      startTime: '',
      endTime: '',
      location: '',
      instructor: '',
      color: COLORS[0],
    });
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteScheduleItem = async (itemId: string) => {
    const updatedSchedule = schedule.filter(item => item.id !== itemId);
    await saveSchedule(updatedSchedule);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const getScheduleForDay = (day: string) => {
    return schedule
      .filter(item => item.day === day)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));
  };

  const getCurrentDay = () => {
    const today = new Date().getDay();
    const dayMap = {
      0: 'sunday',
      1: 'monday',
      2: 'tuesday',
      3: 'wednesday',
      4: 'thursday',
      5: 'friday',
      6: 'saturday',
    };
    return dayMap[today as keyof typeof dayMap] || 'sunday';
  };

  const renderScheduleItem = (item: ScheduleItem) => (
    <Card key={item.id} style={[styles.scheduleCard, { borderLeftColor: item.color, borderLeftWidth: 4, backgroundColor: theme.colors.surface }]}>
      <Card.Content>
        <View style={styles.scheduleHeader}>
          <View style={styles.scheduleInfo}>
            <Text style={[styles.scheduleTitle, { color: theme.colors.onSurface }]}>{item.title}</Text>
            <Text style={[styles.scheduleTime, { color: theme.colors.primary }]}>
              {item.startTime} - {item.endTime}
            </Text>
            <View style={styles.scheduleDetails}>
              <View style={styles.scheduleDetail}>
                <MaterialIcons name="location-on" size={16} color="#6b7280" />
                <Text style={[styles.scheduleDetailText, { color: theme.colors.secondary }]}>{item.location}</Text>
              </View>
              {item.instructor && (
                <View style={styles.scheduleDetail}>
                  <MaterialIcons name="person" size={16} color="#6b7280" />
                  <Text style={[styles.scheduleDetailText, { color: theme.colors.secondary }]}>{item.instructor}</Text>
                </View>
              )}
            </View>
          </View>
          <TouchableOpacity
            onPress={() => deleteScheduleItem(item.id)}
            style={styles.deleteButton}
          >
            <MaterialIcons name="delete" size={20} color="#ef4444" />
          </TouchableOpacity>
        </View>
      </Card.Content>
    </Card>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>الجدول الدراسي</Text>
      </View>

      {/* Day Selector */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={styles.daySelector}
        contentContainerStyle={styles.daySelectorContent}
      >
        {DAYS.map((day) => {
          const isSelected = selectedDay === day.key;
          const isToday = getCurrentDay() === day.key;
          return (
            <TouchableOpacity
              key={day.key}
              onPress={() => {
                setSelectedDay(day.key);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[
                styles.dayChip,
                { backgroundColor: theme.colors.surfaceVariant },
                isSelected && { backgroundColor: theme.colors.primary },
                isToday && !isSelected && { backgroundColor: theme.colors.primaryContainer },
              ]}
            >
              <Text
                style={[
                  styles.dayChipText,
                  { color: theme.colors.onSurfaceVariant },
                  isSelected && { color: theme.colors.onPrimary },
                  isToday && !isSelected && { color: theme.colors.primary },
                ]}
              >
                {day.label}
              </Text>
              {isToday && (
                <View style={[styles.todayIndicator, { backgroundColor: theme.colors.primary }]} />
              )}
            </TouchableOpacity>
          );
        })}
      </ScrollView>

      {/* Schedule Content */}
      <ScreenWrapper style={styles.scheduleContent}>
        <View style={styles.scheduleDay}>
          <Text style={[styles.scheduleDayTitle, { color: theme.colors.onBackground }]}>
          {DAYS.find(d => d.key === selectedDay)?.label}
        </Text>
          
          {getScheduleForDay(selectedDay).length > 0 ? (
            getScheduleForDay(selectedDay).map(renderScheduleItem)
          ) : (
             <Card style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
               <Card.Content style={styles.emptyContent}>
                 <MaterialIcons name="event-available" size={48} color={theme.colors.secondary} />
                 <Text style={[styles.emptyText, { color: theme.colors.secondary }]}>لا توجد محاضرات في هذا اليوم</Text>
                <Button
                  mode="outlined"
                  onPress={() => {
                    setNewItem({ ...newItem, day: selectedDay });
                    setModalVisible(true);
                  }}
                  style={styles.addFirstButton}
                >
                  إضافة محاضرة
                </Button>
              </Card.Content>
            </Card>
          )}
        </View>
      </ScreenWrapper>

      {/* Add Schedule FAB */}
      <FloatingActionButton
        icon="add"
        onPress={() => {
          setNewItem({ ...newItem, day: selectedDay });
          setModalVisible(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        backgroundColor={theme.colors.primary}
      />

      {/* Add Schedule Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>إضافة محاضرة جديدة</Text>
            
            <TextInput
              label="اسم المادة *"
              value={newItem.title}
              onChangeText={(text) => setNewItem({ ...newItem, title: text })}
              style={styles.modalInput}
            />
            
            <View style={styles.timeRow}>
              <TextInput
                label="وقت البداية *"
                value={newItem.startTime}
                onChangeText={(text) => setNewItem({ ...newItem, startTime: text })}
                placeholder="08:00"
                style={[styles.modalInput, styles.timeInput]}
              />
              <TextInput
                label="وقت النهاية *"
                value={newItem.endTime}
                onChangeText={(text) => setNewItem({ ...newItem, endTime: text })}
                placeholder="09:30"
                style={[styles.modalInput, styles.timeInput]}
              />
            </View>
            
            <TextInput
              label="القاعة"
              value={newItem.location}
              onChangeText={(text) => setNewItem({ ...newItem, location: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="اسم المدرس"
              value={newItem.instructor}
              onChangeText={(text) => setNewItem({ ...newItem, instructor: text })}
              style={styles.modalInput}
            />
            
            {/* Color Picker */}
            <Text style={[styles.colorLabel, { color: theme.colors.onSurface }]}>اختر اللون:</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setNewItem({ ...newItem, color })}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    newItem.color === color && styles.selectedColor,
                  ]}
                >
                  {newItem.color === color && (
                    <MaterialIcons name="check" size={16} color="white" />
                  )}
                </TouchableOpacity>
              ))}
            </View>
            
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              >
                إلغاء
              </Button>
              <Button
                mode="contained"
                onPress={addScheduleItem}
                style={styles.modalButton}
              >
                إضافة
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  daySelector: {
    maxHeight: 60,
  },
  daySelectorContent: {
    paddingHorizontal: 20,
    paddingVertical: 10,
  },
  dayChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    marginRight: 12,
    borderRadius: 20,
    alignItems: 'center',
    position: 'relative',
  },
  dayChipText: {
    fontSize: 15,
    fontWeight: '500',
  },
  todayIndicator: {
    position: 'absolute',
    bottom: -2,
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  scheduleContent: {
    flex: 1,
    paddingHorizontal: 20,
  },
  scheduleDay: {
    paddingBottom: 100,
  },
  scheduleDayTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  scheduleCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  scheduleHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  scheduleInfo: {
    flex: 1,
  },
  scheduleTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  scheduleTime: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  scheduleDetails: {
    gap: 4,
  },
  scheduleDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scheduleDetailText: {
    fontSize: 13,
  },
  deleteButton: {
    padding: 4,
  },
  emptyCard: {
    borderRadius: 12,
  },
  emptyContent: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyText: {
    fontSize: 16,
    marginTop: 16,
    marginBottom: 20,
  },
  addFirstButton: {
    borderRadius: 8,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 80,
  },
  modal: {
    padding: 20,
    margin: 20,
    borderRadius: 16,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalInput: {
    marginBottom: 16,
    backgroundColor: 'transparent',
  },
  timeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  timeInput: {
    flex: 1,
  },
  colorLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  colorPicker: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginBottom: 20,
  },
  colorOption: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  selectedColor: {
    borderWidth: 3,
    borderColor: '#000000',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});