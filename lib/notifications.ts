import * as Notifications from 'expo-notifications';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';

// تكوين الإشعارات
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// الرسائل التحفيزية
const motivationalMessages = [
  '🌟 أنت قادر على تحقيق أهدافك! استمر في التقدم',
  '💪 كل خطوة تخطوها تقربك من النجاح',
  '📚 المعرفة قوة، والتعلم رحلة مستمرة',
  '🎯 ركز على هدفك ولا تدع شيئاً يوقفك',
  '⭐ أنت أقوى مما تعتقد، واصل المحاولة',
  '🚀 النجاح يبدأ بخطوة واحدة، وأنت في الطريق الصحيح',
  '🌈 كل يوم جديد فرصة للتحسن والتطور',
  '💎 أنت كالماس، تحتاج للضغط لتلمع',
  '🔥 شغفك هو وقود نجاحك، لا تدعه ينطفئ',
  '🏆 الفائزون لا يستسلمون أبداً',
  '📖 اقرأ اليوم لتقود الغد',
  '🌱 النمو يحدث خارج منطقة الراحة',
  '⚡ طاقتك الإيجابية معدية، انشرها',
  '🎨 إبداعك لا حدود له، اكتشف إمكانياتك',
  '🌟 أنت النجم الذي يضيء طريق الآخرين',
  '💡 الأفكار العظيمة تبدأ بحلم صغير',
  '🎪 اجعل رحلة التعلم ممتعة ومليئة بالمرح',
  '🏃‍♂️ السرعة ليست المهم، المهم هو عدم التوقف',
  '🌺 ازرع بذور المعرفة اليوم لتحصد ثمار النجاح غداً',
  '🎵 اجعل صوت طموحك أعلى من صوت مخاوفك',
  '🔮 المستقبل ينتمي لمن يؤمن بجمال أحلامه',
  '🌊 كن مثل الماء، مرناً وقوياً في نفس الوقت',
  '🎭 كل تحدٍ هو فرصة متنكرة',
  '🌸 تفتح مثل الزهرة، ببطء وبجمال',
  '⚖️ التوازن بين العمل والراحة سر السعادة',
  '🎪 التعلم مغامرة، استمتع بكل لحظة فيها',
  '🌟 أنت لست مجرد طالب، أنت باني المستقبل',
  '🎯 الهدف بدون خطة مجرد أمنية',
  '💫 كن النسخة الأفضل من نفسك كل يوم',
  '🌈 بعد كل عاصفة تأتي قوس قزح جميل'
];

// أنواع فترات الإشعارات
export const notificationIntervals = {
  '1': { label: 'كل دقيقة', seconds: 60 },
  '2': { label: 'كل دقيقتين', seconds: 120 },
  '5': { label: 'كل 5 دقائق', seconds: 300 },
  '10': { label: 'كل 10 دقائق', seconds: 600 },
  '15': { label: 'كل 15 دقيقة', seconds: 900 },
  '30': { label: 'كل 30 دقيقة', seconds: 1800 },
  '60': { label: 'كل ساعة', seconds: 3600 },
};

// إعدادات الإشعارات
export interface NotificationSettings {
  enabled: boolean;
  interval: keyof typeof notificationIntervals;
  lastMessageIndex: number;
}

// طلب الأذونات
export async function requestNotificationPermissions(): Promise<boolean> {
  try {
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }
    
    return finalStatus === 'granted';
  } catch (error) {
    console.error('Error requesting notification permissions:', error);
    return false;
  }
}

// الحصول على رسالة تحفيزية عشوائية
function getRandomMotivationalMessage(lastIndex: number): { message: string; index: number } {
  let newIndex;
  do {
    newIndex = Math.floor(Math.random() * motivationalMessages.length);
  } while (newIndex === lastIndex && motivationalMessages.length > 1);
  
  return {
    message: motivationalMessages[newIndex],
    index: newIndex
  };
}

// جدولة الإشعارات المتكررة
export async function scheduleMotivationalNotifications(settings: NotificationSettings) {
  try {
    // إلغاء جميع الإشعارات المجدولة مسبقاً
    await Notifications.cancelAllScheduledNotificationsAsync();
    
    if (!settings.enabled) {
      return;
    }
    
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      throw new Error('لا توجد أذونات للإشعارات');
    }
    
    const intervalSeconds = notificationIntervals[settings.interval].seconds;
    
    // جدولة إشعار متكرر
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '💪 رسالة تحفيزية',
        body: getRandomMotivationalMessage(settings.lastMessageIndex).message,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        seconds: intervalSeconds,
        repeats: true,
      } as Notifications.TimeIntervalTriggerInput,
    });
    
    console.log(`تم جدولة الإشعارات كل ${notificationIntervals[settings.interval].label}`);
  } catch (error) {
    console.error('Error scheduling notifications:', error);
    throw error;
  }
}

// إلغاء جميع الإشعارات
export async function cancelAllNotifications() {
  try {
    await Notifications.cancelAllScheduledNotificationsAsync();
    console.log('تم إلغاء جميع الإشعارات');
  } catch (error) {
    console.error('Error canceling notifications:', error);
  }
}

// حفظ إعدادات الإشعارات
export async function saveNotificationSettings(settings: NotificationSettings) {
  try {
    await AsyncStorage.setItem('notification_settings', JSON.stringify(settings));
  } catch (error) {
    console.error('Error saving notification settings:', error);
  }
}

// تحميل إعدادات الإشعارات
export async function loadNotificationSettings(): Promise<NotificationSettings> {
  try {
    const settingsString = await AsyncStorage.getItem('notification_settings');
    if (settingsString) {
      return JSON.parse(settingsString);
    }
  } catch (error) {
    console.error('Error loading notification settings:', error);
  }
  
  // الإعدادات الافتراضية
  return {
    enabled: false,
    interval: '5',
    lastMessageIndex: -1,
  };
}

// إرسال إشعار فوري للاختبار
export async function sendTestNotification() {
  try {
    const hasPermission = await requestNotificationPermissions();
    if (!hasPermission) {
      throw new Error('لا توجد أذونات للإشعارات');
    }
    
    const { message } = getRandomMotivationalMessage(-1);
    
    await Notifications.scheduleNotificationAsync({
      content: {
        title: '🧪 إشعار تجريبي',
        body: message,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: {
        seconds: 1,
      } as Notifications.TimeIntervalTriggerInput,
    });
    
    console.log('تم إرسال إشعار تجريبي');
  } catch (error) {
    console.error('Error sending test notification:', error);
    throw error;
  }
}

// الحصول على عينة من الرسائل التحفيزية
export function getSampleMessages(count: number = 5): string[] {
  const shuffled = [...motivationalMessages].sort(() => 0.5 - Math.random());
  return shuffled.slice(0, count);
}