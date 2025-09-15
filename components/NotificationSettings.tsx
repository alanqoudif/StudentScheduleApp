import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Card,
  Switch,
  Button,
  Divider,
  useTheme,
  Portal,
  Modal,
  List,
  RadioButton,
  Chip,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import * as Haptics from 'expo-haptics';
import {
  NotificationSettings as NotificationSettingsType,
  notificationIntervals,
  scheduleMotivationalNotifications,
  cancelAllNotifications,
  saveNotificationSettings,
  loadNotificationSettings,
  sendTestNotification,
  getSampleMessages,
} from '../lib/notifications';

interface NotificationSettingsProps {
  visible: boolean;
  onDismiss: () => void;
  onClose?: () => void;
}

export default function NotificationSettings({ visible, onDismiss, onClose }: NotificationSettingsProps) {
  const theme = useTheme();
  const [settings, setSettings] = useState<NotificationSettingsType>({
    enabled: false,
    interval: '5',
    lastMessageIndex: -1,
  });
  const [loading, setLoading] = useState(false);
  const [showSamples, setShowSamples] = useState(false);
  const [sampleMessages] = useState(getSampleMessages(8));

  useEffect(() => {
    if (visible) {
      loadSettings();
    }
  }, [visible]);

  const loadSettings = async () => {
    try {
      const loadedSettings = await loadNotificationSettings();
      setSettings(loadedSettings);
    } catch (error) {
      console.error('Error loading notification settings:', error);
    }
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    try {
      setLoading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      const newSettings = { ...settings, enabled };
      setSettings(newSettings);
      
      if (enabled) {
        await scheduleMotivationalNotifications(newSettings);
        Alert.alert(
          '✅ تم تفعيل الإشعارات',
          `سيتم إرسال رسائل تحفيزية ${notificationIntervals[newSettings.interval].label}`,
          [{ text: 'حسناً', style: 'default' }]
        );
      } else {
        await cancelAllNotifications();
        Alert.alert(
          '❌ تم إيقاف الإشعارات',
          'لن يتم إرسال المزيد من الرسائل التحفيزية',
          [{ text: 'حسناً', style: 'default' }]
        );
      }
      
      await saveNotificationSettings(newSettings);
    } catch (error) {
      console.error('Error toggling notifications:', error);
      Alert.alert(
        'خطأ',
        'حدث خطأ أثناء تحديث إعدادات الإشعارات. تأكد من منح التطبيق أذونات الإشعارات.',
        [{ text: 'حسناً', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleIntervalChange = async (interval: keyof typeof notificationIntervals) => {
    try {
      setLoading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      
      const newSettings = { ...settings, interval };
      setSettings(newSettings);
      
      if (newSettings.enabled) {
        await scheduleMotivationalNotifications(newSettings);
        Alert.alert(
          '🔄 تم تحديث التوقيت',
          `سيتم إرسال الرسائل ${notificationIntervals[interval].label}`,
          [{ text: 'حسناً', style: 'default' }]
        );
      }
      
      await saveNotificationSettings(newSettings);
    } catch (error) {
      console.error('Error updating interval:', error);
      Alert.alert(
        'خطأ',
        'حدث خطأ أثناء تحديث فترة الإشعارات',
        [{ text: 'حسناً', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      setLoading(true);
      await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      await sendTestNotification();
      Alert.alert(
        '🧪 تم إرسال إشعار تجريبي',
        'ستصلك رسالة تحفيزية خلال ثانية واحدة',
        [{ text: 'رائع!', style: 'default' }]
      );
    } catch (error) {
      console.error('Error sending test notification:', error);
      Alert.alert(
        'خطأ',
        'لا يمكن إرسال الإشعار التجريبي. تأكد من منح التطبيق أذونات الإشعارات.',
        [{ text: 'حسناً', style: 'default' }]
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={onDismiss}
        contentContainerStyle={[
          styles.modal,
          { backgroundColor: theme.colors.surface }
        ]}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <Text style={[
              styles.modalTitle,
              { color: theme.colors.onSurface }
            ]}>
              ⚡ الإشعارات التحفيزية
            </Text>
            {onClose && (
              <Button
                mode="text"
                onPress={onClose}
                style={styles.closeHeaderButton}
              >
                إغلاق
              </Button>
            )}
          </View>

          {/* تفعيل/إيقاف الإشعارات */}
          <Card style={styles.settingCard}>
            <Card.Content>
              <View style={styles.settingItem}>
                <View style={styles.settingLeft}>
                  <MaterialIcons
                    name="notifications-active"
                    size={24}
                    color={settings.enabled ? theme.colors.primary : theme.colors.onSurfaceVariant}
                  />
                  <View style={styles.settingText}>
                    <Text style={[
                      styles.settingTitle,
                      { color: theme.colors.onSurface }
                    ]}>
                      تفعيل الإشعارات التحفيزية
                    </Text>
                    <Text style={[
                      styles.settingSubtitle,
                      { color: theme.colors.onSurfaceVariant }
                    ]}>
                      احصل على رسائل تحفيزية منتظمة
                    </Text>
                  </View>
                </View>
                <Switch
                  value={settings.enabled}
                  onValueChange={handleToggleNotifications}
                  disabled={loading}
                />
              </View>
            </Card.Content>
          </Card>

          {/* إعدادات الفترة الزمنية */}
          {settings.enabled && (
            <Card style={styles.settingCard}>
              <Card.Content>
                <View style={styles.sectionHeader}>
                  <MaterialIcons
                    name="schedule"
                    size={20}
                    color={theme.colors.primary}
                  />
                  <Text style={[
                    styles.sectionTitle,
                    { color: theme.colors.onSurface }
                  ]}>
                    فترة الإرسال
                  </Text>
                </View>
                
                <RadioButton.Group
                  onValueChange={(value) => handleIntervalChange(value as keyof typeof notificationIntervals)}
                  value={settings.interval}
                >
                  {Object.entries(notificationIntervals).map(([key, { label }]) => (
                    <View key={key} style={styles.radioItem}>
                      <RadioButton.Item
                        label={label}
                        value={key}
                        disabled={loading}
                        labelStyle={{ color: theme.colors.onSurface }}
                      />
                    </View>
                  ))}
                </RadioButton.Group>
              </Card.Content>
            </Card>
          )}

          {/* عينة من الرسائل التحفيزية */}
          <Card style={styles.settingCard}>
            <Card.Content>
              <View style={styles.sectionHeader}>
                <MaterialIcons
                  name="format-quote"
                  size={20}
                  color={theme.colors.secondary}
                />
                <Text style={[
                  styles.sectionTitle,
                  { color: theme.colors.onSurface }
                ]}>
                  أمثلة على الرسائل التحفيزية
                </Text>
              </View>
              
              <Button
                mode="outlined"
                onPress={() => setShowSamples(!showSamples)}
                style={styles.toggleButton}
                icon={showSamples ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
              >
                {showSamples ? 'إخفاء الأمثلة' : 'عرض الأمثلة'}
              </Button>
              
              {showSamples && (
                <View style={styles.samplesContainer}>
                  {sampleMessages.map((message, index) => (
                    <Chip
                      key={index}
                      style={[
                        styles.messageChip,
                        { backgroundColor: theme.colors.primaryContainer }
                      ]}
                      textStyle={{
                        color: theme.colors.onPrimaryContainer,
                        fontSize: 12
                      }}
                    >
                      {message}
                    </Chip>
                  ))}
                </View>
              )}
            </Card.Content>
          </Card>

          {/* أزرار التحكم */}
          <View style={styles.buttonContainer}>
            <Button
              mode="contained"
              onPress={handleTestNotification}
              disabled={loading}
              style={styles.testButton}
              icon="send"
            >
              إرسال إشعار تجريبي
            </Button>
            
            <Button
              mode="outlined"
              onPress={onDismiss}
              style={styles.closeButton}
            >
              إغلاق
            </Button>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
}

const styles = StyleSheet.create({
  modal: {
    margin: 20,
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    flex: 1,
  },
  closeHeaderButton: {
    marginRight: -8,
  },
  settingCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  settingText: {
    marginLeft: 16,
    flex: 1,
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginLeft: 8,
  },
  radioItem: {
    marginVertical: -8,
  },
  toggleButton: {
    marginVertical: 8,
  },
  samplesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginTop: 12,
    gap: 8,
  },
  messageChip: {
    marginBottom: 8,
    maxWidth: '100%',
  },
  buttonContainer: {
    marginTop: 20,
    gap: 12,
  },
  testButton: {
    borderRadius: 8,
  },
  closeButton: {
    borderRadius: 8,
  },
});