import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
  Alert,
  Platform,
  Dimensions,
} from 'react-native';
import {
  Card,
  FAB,
  Chip,
  Avatar,
  Button,
  Portal,
  Modal,
  TextInput,
  useTheme,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as SecureStore from 'expo-secure-store';
import * as Haptics from 'expo-haptics';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { customColors } from '../../styles/theme';
import ScreenWrapper from '../../components/ScreenWrapper';
import FloatingActionButton from '../../components/FloatingActionButton';
import HeroAmbient from '../../components/HeroAmbient';

interface Event {
  id: string;
  title: string;
  time: string;
  type: 'lecture' | 'exam' | 'assignment' | 'reminder';
  location?: string;
  description?: string;
}

interface UserData {
  id: string;
  name: string;
  email: string;
}

export default function HomeScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [userData, setUserData] = useState<UserData | null>(null);
  const [events, setEvents] = useState<Event[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [newEvent, setNewEvent] = useState({
    title: '',
    time: '',
    type: 'lecture' as Event['type'],
    location: '',
    description: '',
  });

  useEffect(() => {
    loadUserData();
    loadEvents();
  }, []);

  const loadUserData = async () => {
    try {
      let userDataString;
      if (Platform.OS === 'web') {
        userDataString = localStorage.getItem('userData');
      } else {
        userDataString = await SecureStore.getItemAsync('userData');
      }
      if (userDataString) {
        setUserData(JSON.parse(userDataString));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadEvents = async () => {
    try {
      const eventsString = await AsyncStorage.getItem('events');
      if (eventsString) {
        setEvents(JSON.parse(eventsString));
      } else {
        // Load sample events
        const sampleEvents: Event[] = [
          {
            id: '1',
            title: 'محاضرة الرياضيات',
            time: '09:00',
            type: 'lecture',
            location: 'قاعة A101',
            description: 'درس التفاضل والتكامل',
          },
          {
            id: '2',
            title: 'امتحان الفيزياء',
            time: '14:00',
            type: 'exam',
            location: 'قاعة B205',
            description: 'امتحان الفصل الثاني',
          },
          {
            id: '3',
            title: 'تسليم مشروع البرمجة',
            time: '23:59',
            type: 'assignment',
            description: 'مشروع تطبيق الجوال',
          },
        ];
        setEvents(sampleEvents);
        await AsyncStorage.setItem('events', JSON.stringify(sampleEvents));
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const saveEvents = async (newEvents: Event[]) => {
    try {
      await AsyncStorage.setItem('events', JSON.stringify(newEvents));
      setEvents(newEvents);
    } catch (error) {
      console.error('Error saving events:', error);
    }
  };

  const addEvent = async () => {
    if (!newEvent.title || !newEvent.time) {
      Alert.alert('خطأ', 'يرجى ملء العنوان والوقت');
      return;
    }

    const event: Event = {
      id: Date.now().toString(),
      ...newEvent,
    };

    const updatedEvents = [...events, event];
    await saveEvents(updatedEvents);
    
    setNewEvent({
      title: '',
      time: '',
      type: 'lecture',
      location: '',
      description: '',
    });
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteEvent = async (eventId: string) => {
    const updatedEvents = events.filter(event => event.id !== eventId);
    await saveEvents(updatedEvents);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadEvents();
    setRefreshing(false);
  };

  const getEventIcon = (type: Event['type']) => {
    switch (type) {
      case 'lecture':
        return 'school';
      case 'exam':
        return 'quiz';
      case 'assignment':
        return 'assignment';
      case 'reminder':
        return 'notifications';
      default:
        return 'event';
    }
  };

  const getEventColor = (type: Event['type']) => {
    switch (type) {
      case 'lecture':
        return '#3b82f6';
      case 'exam':
        return '#ef4444';
      case 'assignment':
        return '#f59e0b';
      case 'reminder':
        return '#8b5cf6';
      default:
        return theme.colors.primary;
    }
  };

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'صباح الخير';
    if (hour < 18) return 'مساء الخير';
    return 'مساء الخير';
  };

  const todayEvents = events.filter(event => {
    // For demo purposes, show all events as today's events
    return true;
  });

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.colors.background, overflow: 'visible' }]}>
      <HeroAmbient />
      <ScreenWrapper
        showsVerticalScrollIndicator={false}
      >
        <RefreshControl 
          refreshing={refreshing} 
          onRefresh={onRefresh}
          colors={[theme.colors.primary]}
          tintColor={theme.colors.primary}
        />
        {/* Header with Gradient */}
         <LinearGradient
           colors={theme.dark ? [customColors.dark.gradient.background[0], customColors.dark.gradient.background[1]] : [customColors.light.gradient.background[0], customColors.light.gradient.background[1]]}
           style={styles.headerGradient}
         >
           <View style={styles.header}>
             <View style={styles.greeting}>
               <Text style={[styles.greetingText, { color: theme.colors.onSurface }]}>{getGreeting()}</Text>
               <Text style={[styles.userName, { color: theme.colors.onSurface }]}>{userData?.name || 'جاهز لبدء اليوم؟'}</Text>
             </View>
             <View style={styles.avatarContainer}>
               <LinearGradient
                 colors={theme.dark ? [customColors.dark.gradient.primary[0], customColors.dark.gradient.primary[1]] : [customColors.light.gradient.primary[0], customColors.light.gradient.primary[1]]}
                 style={styles.avatarGradient}
               >
                 <MaterialIcons name="person" size={28} color="white" />
               </LinearGradient>
             </View>
           </View>
           
           {/* Day Progress Indicator */}
           <View style={styles.dayProgress}>
             <Text style={[styles.dayProgressTitle, { color: theme.colors.onSurface }]}>تعلم اليوم وأدرس الغد بيدك</Text>
             <View style={styles.progressDots}>
               {['ح', 'ن', 'ث', 'ر', 'خ'].map((day, index) => (
                 <View key={day} style={[
                   styles.progressDot,
                   { backgroundColor: index === 4 ? theme.colors.secondary : theme.colors.outline },
                   index === 4 && { borderWidth: 2, borderColor: theme.colors.secondary }
                 ]}>
                   <Text style={[styles.progressDotText, { 
                     color: index === 4 ? 'white' : theme.colors.onSurface 
                   }]}>{day}</Text>
                 </View>
               ))}
             </View>
           </View>
         </LinearGradient>

        {/* Welcome Message */}
        <Card style={[styles.welcomeCard, { backgroundColor: theme.colors.surface, marginTop: -20 }]}>
          <Card.Content>
            <View style={styles.welcomeContent}>
              <View style={[styles.welcomeIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                <MaterialIcons name="school" size={24} color={theme.colors.primary} />
              </View>
              <View style={styles.welcomeText}>
                <Text style={[styles.welcomeTitle, { color: theme.colors.onSurface }]}>
                  تعلم اليوم وأدرس الغد بيدك
                </Text>
                <Text style={[styles.welcomeSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                  نظم جدولك الدراسي واحصل على أفضل النتائج ✨
                </Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Enhanced Event Cards */}
        <View style={styles.eventsContainer}>
          {todayEvents.length > 0 ? (
            todayEvents.map((event) => (
              <Card key={event.id} style={[styles.modernEventCard, { backgroundColor: theme.colors.surface }]}>
                <Card.Content style={styles.modernEventContent}>
                  <View style={styles.eventLeftSection}>
                    <View style={[
                      styles.eventIconContainer,
                      { backgroundColor: getEventColor(event.type) + '20' }
                    ]}>
                      <MaterialIcons 
                        name={getEventIcon(event.type)} 
                        size={24} 
                        color={getEventColor(event.type)} 
                      />
                    </View>
                    <View style={styles.eventTextContainer}>
                      <Text style={[styles.modernEventTitle, { color: theme.colors.onSurface }]}>
                        {event.title}
                      </Text>
                      <View style={styles.eventMetaContainer}>
                        <View style={styles.eventMeta}>
                          <MaterialIcons name="schedule" size={14} color={theme.colors.onSurfaceVariant} />
                          <Text style={[styles.modernEventSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                            {event.time}
                          </Text>
                        </View>
                        {event.location && (
                          <View style={styles.eventMeta}>
                            <MaterialIcons name="location-on" size={14} color={theme.colors.onSurfaceVariant} />
                            <Text style={[styles.modernEventSubtitle, { color: theme.colors.onSurfaceVariant }]}>
                              {event.location}
                            </Text>
                          </View>
                        )}
                      </View>
                    </View>
                  </View>
                  <View style={styles.eventRightSection}>
                    <TouchableOpacity
                      style={styles.eventOptionsButton}
                      onPress={() => deleteEvent(event.id)}
                    >
                      <MaterialIcons name="more-vert" size={20} color={theme.colors.outline} />
                    </TouchableOpacity>
                  </View>
                </Card.Content>
              </Card>
            ))
          ) : (
            <Card style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
              <Card.Content style={styles.emptyContent}>
                <MaterialIcons name="event-note" size={48} color={theme.colors.outline} />
                <Text style={[styles.emptyText, { color: theme.colors.onSurface }]}>لا توجد أحداث اليوم</Text>
                <Button
                  mode="contained"
                  onPress={() => setModalVisible(true)}
                  style={styles.addFirstEventButton}
                >
                  إضافة حدث جديد
                </Button>
              </Card.Content>
            </Card>
          )}
        </View>

      </ScreenWrapper>

      <FloatingActionButton
        icon="add"
        onPress={() => {
          setModalVisible(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        backgroundColor={theme.colors.primary}
        accessibilityLabel="إضافة حدث جديد"
      />

      {/* Add Event Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>إضافة حدث جديد</Text>
          
          <TextInput
            label="العنوان"
            value={newEvent.title}
            onChangeText={(text) => setNewEvent({ ...newEvent, title: text })}
            style={styles.modalInput}
          />
          
          <TextInput
            label="الوقت (مثال: 09:00)"
            value={newEvent.time}
            onChangeText={(text) => setNewEvent({ ...newEvent, time: text })}
            style={styles.modalInput}
          />
          
          <TextInput
            label="المكان (اختياري)"
            value={newEvent.location}
            onChangeText={(text) => setNewEvent({ ...newEvent, location: text })}
            style={styles.modalInput}
          />
          
          <TextInput
            label="الوصف (اختياري)"
            value={newEvent.description}
            onChangeText={(text) => setNewEvent({ ...newEvent, description: text })}
            multiline
            numberOfLines={3}
            style={styles.modalInput}
          />
          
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
              onPress={addEvent}
              style={styles.modalButton}
            >
              إضافة
            </Button>
          </View>
        </Modal>
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  headerGradient: {
    paddingBottom: 20,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  avatarContainer: {
    width: 50,
    height: 50,
    borderRadius: 25,
    overflow: 'hidden',
  },
  avatarGradient: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  dayProgress: {
    paddingHorizontal: 20,
    paddingBottom: 10,
  },
  dayProgressTitle: {
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  progressDots: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 6,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 1,
    },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  progressDotText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  eventsContainer: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  modernEventCard: {
    marginBottom: 16,
    borderRadius: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  modernEventContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  eventLeftSection: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  eventIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  eventTextContainer: {
    flex: 1,
  },
  modernEventTitle: {
    fontSize: 17,
    fontWeight: '600',
    marginBottom: 6,
  },
  eventMetaContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  eventMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  modernEventSubtitle: {
    fontSize: 13,
    opacity: 0.8,
  },
  eventRightSection: {
    justifyContent: 'center',
    alignItems: 'center',
  },
  eventOptionsButton: {
    padding: 8,
    borderRadius: 20,
  },
  greeting: {
    flex: 1,
  },
  greetingText: {
    fontSize: 17,
  },
  userName: {
    fontSize: 26,
    fontWeight: 'bold',
    marginTop: 4,
  },
  welcomeCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
  },
  welcomeContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  welcomeIcon: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  welcomeText: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  summaryCard: {
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 16,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 16,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  summaryItem: {
    alignItems: 'center',
  },
  summaryNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    marginTop: 8,
  },
  summaryLabel: {
    fontSize: 12,
    marginTop: 4,
  },
  section: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  eventCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  eventHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  eventInfo: {
    flexDirection: 'row',
    flex: 1,
  },
  eventDetails: {
    marginLeft: 12,
    flex: 1,
  },
  eventTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  eventTime: {
    fontSize: 14,
    marginTop: 2,
  },
  eventLocation: {
    fontSize: 14,
    marginTop: 2,
  },
  eventDescription: {
    fontSize: 14,
    marginTop: 8,
    marginLeft: 36,
  },
  eventChip: {
    alignSelf: 'flex-start',
    marginTop: 8,
    marginLeft: 36,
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
  addFirstEventButton: {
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