import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
} from 'react-native';
import {
  Card,
  Switch,
  Button,
  Divider,
  useTheme,
  Portal,
  Modal,
  TextInput,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import * as SecureStore from 'expo-secure-store';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { useAppTheme } from '../../contexts/ThemeContext';
import NotificationSettings from '../../components/NotificationSettings';
import ScreenWrapper from '../../components/ScreenWrapper';

interface UserSettings {
  darkMode: boolean;
  notifications: boolean;
  hapticFeedback: boolean;
  language: 'ar' | 'en';
  autoBackup: boolean;
}

interface UserProfile {
  name: string;
  email: string;
  university: string;
  major: string;
  studentId: string;
}

export default function SettingsScreen() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { isDark, toggleTheme } = useAppTheme();
  const [settings, setSettings] = useState<UserSettings>({
    darkMode: isDark,
    notifications: true,
    hapticFeedback: true,
    language: 'ar',
    autoBackup: true,
  });

  // Update settings when theme changes
  useEffect(() => {
    setSettings(prev => ({ ...prev, darkMode: isDark }));
  }, [isDark]);
  const [profile, setProfile] = useState<UserProfile>({
    name: '',
    email: '',
    university: '',
    major: '',
    studentId: '',
  });
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [aboutModalVisible, setAboutModalVisible] = useState(false);
  const [notificationSettingsVisible, setNotificationSettingsVisible] = useState(false);

  useEffect(() => {
    loadSettings();
    loadProfile();
  }, []);

  const loadSettings = async () => {
    try {
      const settingsString = await AsyncStorage.getItem('user_settings');
      if (settingsString) {
        setSettings(JSON.parse(settingsString));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const loadProfile = async () => {
    try {
      const profileString = await AsyncStorage.getItem('user_profile');
      if (profileString) {
        setProfile(JSON.parse(profileString));
      } else {
        // Set default profile
        const defaultProfile: UserProfile = {
          name: 'أحمد محمد',
          email: 'ahmed@university.edu.sa',
          university: 'جامعة الملك سعود',
          major: 'علوم الحاسب',
          studentId: '441234567',
        };
        setProfile(defaultProfile);
        await AsyncStorage.setItem('user_profile', JSON.stringify(defaultProfile));
      }
    } catch (error) {
      console.error('Error loading profile:', error);
    }
  };

  const saveSettings = async (newSettings: UserSettings) => {
    try {
      await AsyncStorage.setItem('user_settings', JSON.stringify(newSettings));
      setSettings(newSettings);
      
      // Handle dark mode toggle
      if (newSettings.darkMode !== settings.darkMode) {
        toggleTheme();
      }
      
      if (settings.hapticFeedback) {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
      }
    } catch (error) {
      console.error('Error saving settings:', error);
    }
  };

  const saveProfile = async () => {
    try {
      await AsyncStorage.setItem('user_profile', JSON.stringify(profile));
      setProfileModalVisible(false);
      if (settings.hapticFeedback) {
        Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      }
      Alert.alert('تم بنجاح', 'تم حفظ بيانات الملف الشخصي');
    } catch (error) {
      console.error('Error saving profile:', error);
      Alert.alert('خطأ', 'حدث خطأ أثناء حفظ البيانات');
    }
  };

  const handleLogout = () => {
    Alert.alert(
      'تسجيل الخروج',
      'هل أنت متأكد من تسجيل الخروج؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'تسجيل الخروج',
          style: 'destructive',
          onPress: async () => {
            try {
              await SecureStore.deleteItemAsync('auth_token');
              await AsyncStorage.removeItem('onboarding_completed');
              if (settings.hapticFeedback) {
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              }
              router.replace('/');
            } catch (error) {
              console.error('Error during logout:', error);
            }
          },
        },
      ]
    );
  };

  const clearAllData = () => {
    Alert.alert(
      'مسح جميع البيانات',
      'هذا الإجراء سيحذف جميع بياناتك بشكل نهائي. هل أنت متأكد؟',
      [
        { text: 'إلغاء', style: 'cancel' },
        {
          text: 'مسح البيانات',
          style: 'destructive',
          onPress: async () => {
            try {
              await AsyncStorage.multiRemove([
                'schedule',
                'classes',
                'delivery_orders',
                'premium_subscription',
                'events',
                'reminders',
              ]);
              if (settings.hapticFeedback) {
                Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
              }
              Alert.alert('تم بنجاح', 'تم مسح جميع البيانات');
            } catch (error) {
              console.error('Error clearing data:', error);
              Alert.alert('خطأ', 'حدث خطأ أثناء مسح البيانات');
            }
          },
        },
      ]
    );
  };

  const openURL = async (url: string) => {
    try {
      await Linking.openURL(url);
    } catch (error) {
      Alert.alert('خطأ', 'لا يمكن فتح الرابط');
    }
  };

  const renderSettingItem = (
    icon: string,
    title: string,
    subtitle?: string,
    onPress?: () => void,
    rightComponent?: React.ReactNode
  ) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <MaterialIcons name={icon as any} size={24} color="#6366f1" />
        <View style={styles.settingText}>
          <Text style={styles.settingTitle}>{title}</Text>
          {subtitle && <Text style={styles.settingSubtitle}>{subtitle}</Text>}
        </View>
      </View>
      {rightComponent || (
        onPress && <MaterialIcons name="chevron-right" size={24} color="#9ca3af" />
      )}
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>الإعدادات</Text>
      </View>

      <ScreenWrapper style={styles.content}>
        {/* Profile Section */}
        <Card style={[styles.profileCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <View style={styles.profileHeader}>
              <View style={[styles.profileAvatar, { backgroundColor: theme.colors.primary }]}>
                <MaterialIcons name="person" size={32} color="white" />
              </View>
              <View style={styles.profileInfo}>
                <Text style={[styles.profileName, { color: theme.colors.onSurface }]}>{profile.name}</Text>
                <Text style={[styles.profileEmail, { color: theme.colors.onSurfaceVariant }]}>{profile.email}</Text>
                <Text style={[styles.profileUniversity, { color: theme.colors.onSurfaceVariant }]}>{profile.university}</Text>
              </View>
              <TouchableOpacity
                onPress={() => setProfileModalVisible(true)}
                style={styles.editButton}
              >
                <MaterialIcons name="edit" size={20} color={theme.colors.primary} />
              </TouchableOpacity>
            </View>
          </Card.Content>
        </Card>

        {/* App Settings */}
        <Card style={[styles.settingsCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>إعدادات التطبيق</Text>
            
            {renderSettingItem(
              'dark-mode',
              'الوضع المظلم',
              'تفعيل المظهر المظلم للتطبيق',
              undefined,
              <Switch
                value={settings.darkMode}
                onValueChange={(value) => saveSettings({ ...settings, darkMode: value })}
              />
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'notifications',
              'الإشعارات',
              'تلقي إشعارات التذكيرات والأحداث',
              undefined,
              <Switch
                value={settings.notifications}
                onValueChange={(value) => saveSettings({ ...settings, notifications: value })}
              />
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'vibration',
              'الاهتزاز التفاعلي',
              'تفعيل الاهتزاز عند التفاعل مع التطبيق',
              undefined,
              <Switch
                value={settings.hapticFeedback}
                onValueChange={(value) => saveSettings({ ...settings, hapticFeedback: value })}
              />
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'campaign',
              'الإشعارات التحفيزية',
              'رسائل تحفيزية منتظمة لتشجيعك على الدراسة',
              () => setNotificationSettingsVisible(true)
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'backup',
              'النسخ الاحتياطي التلقائي',
              'حفظ البيانات تلقائياً',
              undefined,
              <Switch
                value={settings.autoBackup}
                onValueChange={(value) => saveSettings({ ...settings, autoBackup: value })}
              />
            )}
          </Card.Content>
        </Card>

        {/* Data Management */}
        <Card style={[styles.settingsCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>إدارة البيانات</Text>
            
            {renderSettingItem(
              'cloud-upload',
              'تصدير البيانات',
              'تصدير جميع بياناتك',
              () => {
                Alert.alert('قريباً', 'هذه الميزة ستكون متاحة قريباً');
              }
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'cloud-download',
              'استيراد البيانات',
              'استيراد البيانات من ملف',
              () => {
                Alert.alert('قريباً', 'هذه الميزة ستكون متاحة قريباً');
              }
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'delete-forever',
              'مسح جميع البيانات',
              'حذف جميع البيانات المحفوظة',
              clearAllData
            )}
          </Card.Content>
        </Card>

        {/* Support & Info */}
        <Card style={[styles.settingsCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content>
            <Text style={[styles.sectionTitle, { color: theme.colors.onSurface }]}>الدعم والمعلومات</Text>
            
            {renderSettingItem(
              'help',
              'المساعدة والدعم',
              'الحصول على المساعدة',
              () => openURL('mailto:support@studentapp.com')
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'star',
              'تقييم التطبيق',
              'قيم التطبيق في المتجر',
              () => {
                Alert.alert('شكراً لك', 'شكراً لاستخدام التطبيق!');
              }
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'info',
              'حول التطبيق',
              'معلومات عن التطبيق والإصدار',
              () => setAboutModalVisible(true)
            )}
            
            <Divider style={styles.divider} />
            
            {renderSettingItem(
              'privacy-tip',
              'سياسة الخصوصية',
              'اطلع على سياسة الخصوصية',
              () => openURL('https://example.com/privacy')
            )}
          </Card.Content>
        </Card>

        {/* Logout Button */}
        <Button
          mode="outlined"
          onPress={handleLogout}
          style={styles.logoutButton}
          textColor="#ef4444"
          icon="logout"
        >
          تسجيل الخروج
        </Button>

        <View style={styles.footer}>
          <Text style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>إصدار التطبيق 1.0.0</Text>
          <Text style={[styles.footerText, { color: theme.colors.onSurfaceVariant }]}>© 2024 تطبيق الطلاب</Text>
        </View>
      </ScreenWrapper>

      {/* Profile Edit Modal */}
      <Portal>
        <Modal
          visible={profileModalVisible}
          onDismiss={() => setProfileModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <ScrollView>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>تعديل الملف الشخصي</Text>
            
            <TextInput
              label="الاسم"
              value={profile.name}
              onChangeText={(text) => setProfile({ ...profile, name: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="البريد الإلكتروني"
              value={profile.email}
              onChangeText={(text) => setProfile({ ...profile, email: text })}
              keyboardType="email-address"
              style={styles.modalInput}
            />
            
            <TextInput
              label="الجامعة"
              value={profile.university}
              onChangeText={(text) => setProfile({ ...profile, university: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="التخصص"
              value={profile.major}
              onChangeText={(text) => setProfile({ ...profile, major: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="الرقم الجامعي"
              value={profile.studentId}
              onChangeText={(text) => setProfile({ ...profile, studentId: text })}
              style={styles.modalInput}
            />
            
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setProfileModalVisible(false)}
                style={styles.modalButton}
              >
                إلغاء
              </Button>
              <Button
                mode="contained"
                onPress={saveProfile}
                style={styles.modalButton}
              >
                حفظ
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* About Modal */}
      <Portal>
        <Modal
          visible={aboutModalVisible}
          onDismiss={() => setAboutModalVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <View style={styles.aboutContent}>
            <MaterialIcons name="school" size={64} color={theme.colors.primary} />
            <Text style={[styles.aboutTitle, { color: theme.colors.onSurface }]}>تطبيق إدارة الجدول الجامعي</Text>
            <Text style={[styles.aboutVersion, { color: theme.colors.primary }]}>الإصدار 1.0.0</Text>
            
            <Text style={[styles.aboutDescription, { color: theme.colors.onSurfaceVariant }]}>
              تطبيق شامل لإدارة الجدول الجامعي والفصول الدراسية مع خدمة التوصيل المميزة.
              يساعدك على تنظيم وقتك الدراسي وتتبع درجاتك وحضورك.
            </Text>
            
            <View style={styles.aboutFeatures}>
              <Text style={[styles.aboutFeaturesTitle, { color: theme.colors.onSurface }]}>الميزات الرئيسية:</Text>
              <Text style={[styles.aboutFeature, { color: theme.colors.onSurfaceVariant }]}>• إدارة الجدول الدراسي</Text>
              <Text style={[styles.aboutFeature, { color: theme.colors.onSurfaceVariant }]}>• تتبع الدرجات والحضور</Text>
              <Text style={[styles.aboutFeature, { color: theme.colors.onSurfaceVariant }]}>• نظام التذكيرات</Text>
              <Text style={[styles.aboutFeature, { color: theme.colors.onSurfaceVariant }]}>• خدمة التوصيل المميزة</Text>
              <Text style={[styles.aboutFeature, { color: theme.colors.onSurfaceVariant }]}>• واجهة سهلة الاستخدام</Text>
            </View>
            
            <Button
              mode="contained"
              onPress={() => setAboutModalVisible(false)}
              style={styles.aboutCloseButton}
            >
              إغلاق
            </Button>
          </View>
        </Modal>
        
        {/* Notification Settings Modal */}
        <Modal
          visible={notificationSettingsVisible}
          onDismiss={() => setNotificationSettingsVisible(false)}
          contentContainerStyle={styles.modal}
        >
          <NotificationSettings 
          visible={notificationSettingsVisible}
          onDismiss={() => setNotificationSettingsVisible(false)}
          onClose={() => setNotificationSettingsVisible(false)} 
        />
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
    fontSize: 28,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  profileCard: {
    marginBottom: 20,
    borderRadius: 12,
  },
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  profileAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  profileName: {
    fontSize: 18,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  profileEmail: {
    fontSize: 14,
    marginBottom: 2,
  },
  profileUniversity: {
    fontSize: 12,
  },
  editButton: {
    padding: 8,
  },
  settingsCard: {
    marginBottom: 20,
    borderRadius: 12,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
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
    marginBottom: 2,
  },
  settingSubtitle: {
    fontSize: 12,
  },
  divider: {
    marginVertical: 8,
  },
  logoutButton: {
    marginVertical: 20,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 20,
  },
  footerText: {
    fontSize: 12,
    marginBottom: 4,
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
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
  aboutContent: {
    alignItems: 'center',
  },
  aboutTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  aboutVersion: {
    fontSize: 14,
    marginBottom: 16,
  },
  aboutDescription: {
    fontSize: 14,
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 20,
  },
  aboutFeatures: {
    alignSelf: 'stretch',
    marginBottom: 20,
  },
  aboutFeaturesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  aboutFeature: {
    fontSize: 14,
    marginBottom: 4,
  },
  aboutCloseButton: {
    alignSelf: 'stretch',
  },
});