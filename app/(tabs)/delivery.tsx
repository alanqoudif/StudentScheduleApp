import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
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
  Badge,
  Divider,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../contexts/ThemeContext';
import ScreenWrapper from '../../components/ScreenWrapper';
import FloatingActionButton from '../../components/FloatingActionButton';
import BottomActions from '../../components/BottomActions';

interface DeliveryOrder {
  id: string;
  title: string;
  description: string;
  location: string;
  destination: string;
  price: number;
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  createdAt: string;
  deliveryTime?: string;
  customerName: string;
  customerPhone: string;
}

interface PremiumSubscription {
  isActive: boolean;
  expiryDate: string;
  plan: 'monthly' | 'semester' | 'yearly';
}

const ORDER_STATUSES = {
  pending: { label: 'في الانتظار', color: '#f59e0b', icon: 'schedule' },
  accepted: { label: 'مقبول', color: '#3b82f6', icon: 'check-circle' },
  in_progress: { label: 'جاري التوصيل', color: '#8b5cf6', icon: 'local-shipping' },
  completed: { label: 'مكتمل', color: '#10b981', icon: 'done-all' },
  cancelled: { label: 'ملغي', color: '#ef4444', icon: 'cancel' },
};

const SUBSCRIPTION_PLANS = [
  {
    id: 'monthly',
    name: 'شهري',
    price: 29,
    duration: '30 يوم',
    features: ['توصيل مجاني للطلبات', 'أولوية في الخدمة', 'دعم فني 24/7'],
  },
  {
    id: 'semester',
    name: 'فصل دراسي',
    price: 99,
    duration: '4 أشهر',
    features: ['توصيل مجاني للطلبات', 'أولوية في الخدمة', 'دعم فني 24/7', 'خصم 15% على الطلبات'],
    popular: true,
  },
  {
    id: 'yearly',
    name: 'سنوي',
    price: 199,
    duration: '12 شهر',
    features: ['توصيل مجاني للطلبات', 'أولوية في الخدمة', 'دعم فني 24/7', 'خصم 25% على الطلبات', 'مكافآت شهرية'],
  },
];

export default function DeliveryScreen() {
  const theme = useTheme();
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [orders, setOrders] = useState<DeliveryOrder[]>([]);
  const [subscription, setSubscription] = useState<PremiumSubscription>({
    isActive: false,
    expiryDate: '',
    plan: 'monthly',
  });
  const [orderModalVisible, setOrderModalVisible] = useState(false);
  const [subscriptionModalVisible, setSubscriptionModalVisible] = useState(false);
  const [selectedTab, setSelectedTab] = useState<'orders' | 'subscription'>('orders');
  const [newOrder, setNewOrder] = useState({
    title: '',
    description: '',
    location: '',
    destination: '',
    price: '',
    customerName: '',
    customerPhone: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      // Load orders
      const ordersString = await AsyncStorage.getItem('delivery_orders');
      if (ordersString) {
        setOrders(JSON.parse(ordersString));
      } else {
        // Load sample orders
        const sampleOrders: DeliveryOrder[] = [
          {
            id: '1',
            title: 'طلب غداء من الكافتيريا',
            description: 'وجبة دجاج مشوي مع أرز وسلطة',
            location: 'كافتيريا الجامعة - المبنى الرئيسي',
            destination: 'مكتبة الجامعة - الطابق الثاني',
            price: 25,
            status: 'pending',
            createdAt: new Date().toISOString(),
            customerName: 'أحمد محمد',
            customerPhone: '+966501234567',
          },
          {
            id: '2',
            title: 'توصيل كتب من المكتبة',
            description: 'كتاب الرياضيات المتقدمة + كتاب الفيزياء',
            location: 'مكتبة الجامعة - قسم الاستعارة',
            destination: 'مبنى الهندسة - قاعة 201',
            price: 15,
            status: 'completed',
            createdAt: new Date(Date.now() - 86400000).toISOString(),
            customerName: 'فاطمة علي',
            customerPhone: '+966507654321',
          },
        ];
        setOrders(sampleOrders);
        await AsyncStorage.setItem('delivery_orders', JSON.stringify(sampleOrders));
      }

      // Load subscription
      const subscriptionString = await AsyncStorage.getItem('premium_subscription');
      if (subscriptionString) {
        setSubscription(JSON.parse(subscriptionString));
      }
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const saveOrders = async (newOrders: DeliveryOrder[]) => {
    try {
      await AsyncStorage.setItem('delivery_orders', JSON.stringify(newOrders));
      setOrders(newOrders);
    } catch (error) {
      console.error('Error saving orders:', error);
    }
  };

  const saveSubscription = async (newSubscription: PremiumSubscription) => {
    try {
      await AsyncStorage.setItem('premium_subscription', JSON.stringify(newSubscription));
      setSubscription(newSubscription);
    } catch (error) {
      console.error('Error saving subscription:', error);
    }
  };

  const addOrder = async () => {
    if (!newOrder.title || !newOrder.location || !newOrder.destination || !newOrder.price) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const order: DeliveryOrder = {
      id: Date.now().toString(),
      title: newOrder.title,
      description: newOrder.description,
      location: newOrder.location,
      destination: newOrder.destination,
      price: parseFloat(newOrder.price),
      status: 'pending',
      createdAt: new Date().toISOString(),
      customerName: newOrder.customerName,
      customerPhone: newOrder.customerPhone,
    };

    const updatedOrders = [order, ...orders];
    await saveOrders(updatedOrders);
    
    setNewOrder({
      title: '',
      description: '',
      location: '',
      destination: '',
      price: '',
      customerName: '',
      customerPhone: '',
    });
    setOrderModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const updateOrderStatus = async (orderId: string, newStatus: DeliveryOrder['status']) => {
    const updatedOrders = orders.map(order => {
      if (order.id === orderId) {
        return { ...order, status: newStatus };
      }
      return order;
    });
    await saveOrders(updatedOrders);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const subscribeToPremium = async (planId: string) => {
    const plan = SUBSCRIPTION_PLANS.find(p => p.id === planId);
    if (!plan) return;

    const expiryDate = new Date();
    switch (planId) {
      case 'monthly':
        expiryDate.setMonth(expiryDate.getMonth() + 1);
        break;
      case 'semester':
        expiryDate.setMonth(expiryDate.getMonth() + 4);
        break;
      case 'yearly':
        expiryDate.setFullYear(expiryDate.getFullYear() + 1);
        break;
    }

    const newSubscription: PremiumSubscription = {
      isActive: true,
      expiryDate: expiryDate.toISOString(),
      plan: planId as 'monthly' | 'semester' | 'yearly',
    };

    await saveSubscription(newSubscription);
    setSubscriptionModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Alert.alert('تم بنجاح!', `تم تفعيل الاشتراك ${plan.name} بنجاح`);
  };

  const getEarnings = () => {
    return orders
      .filter(order => order.status === 'completed')
      .reduce((total, order) => total + order.price, 0);
  };

  const renderOrderCard = (order: DeliveryOrder) => {
    const status = ORDER_STATUSES[order.status];
    
    return (
      <Card key={order.id} style={[styles.orderCard, { backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          <View style={styles.orderHeader}>
            <View style={styles.orderInfo}>
              <Text style={[styles.orderTitle, { color: theme.colors.onSurface }]}>{order.title}</Text>
              <Text style={[styles.orderPrice, { color: theme.colors.primary }]}>{order.price} ريال</Text>
            </View>
            <Chip
              icon={status.icon as any}
              style={[styles.statusChip, { backgroundColor: status.color + '20' }]}
              textStyle={{ color: status.color, fontSize: 12 }}
            >
              {status.label}
            </Chip>
          </View>
          
          {order.description && (
            <Text style={[styles.orderDescription, { color: theme.colors.onSurfaceVariant }]}>{order.description}</Text>
          )}
          
          <View style={styles.orderDetails}>
            <View style={styles.orderDetail}>
              <View style={[styles.locationIcon, { backgroundColor: '#ef4444' + '20' }]}>
                <MaterialIcons name="location-on" size={14} color="#ef4444" />
              </View>
              <Text style={[styles.orderDetailText, { color: theme.colors.onSurfaceVariant }]}>من: {order.location}</Text>
            </View>
            <View style={styles.orderDetail}>
              <View style={[styles.locationIcon, { backgroundColor: '#10b981' + '20' }]}>
                <MaterialIcons name="flag" size={14} color="#10b981" />
              </View>
              <Text style={[styles.orderDetailText, { color: theme.colors.onSurfaceVariant }]}>إلى: {order.destination}</Text>
            </View>
            {order.customerName && (
              <View style={styles.orderDetail}>
                <View style={[styles.locationIcon, { backgroundColor: '#6b7280' + '20' }]}>
                  <MaterialIcons name="person" size={14} color="#6b7280" />
                </View>
                <Text style={[styles.orderDetailText, { color: theme.colors.onSurfaceVariant }]}>{order.customerName}</Text>
              </View>
            )}
          </View>
          
          {order.status === 'pending' && (
            <View style={styles.orderActions}>
              <Button
                mode="outlined"
                onPress={() => updateOrderStatus(order.id, 'cancelled')}
                style={[styles.actionButton, styles.cancelButton]}
                compact
              >
                إلغاء
              </Button>
              <Button
                mode="contained"
                onPress={() => updateOrderStatus(order.id, 'accepted')}
                style={styles.actionButton}
                compact
              >
                قبول
              </Button>
            </View>
          )}
          
          {order.status === 'accepted' && (
            <Button
              mode="contained"
              onPress={() => updateOrderStatus(order.id, 'in_progress')}
              style={styles.fullActionButton}
              compact
            >
              بدء التوصيل
            </Button>
          )}
          
          {order.status === 'in_progress' && (
            <Button
              mode="contained"
              onPress={() => updateOrderStatus(order.id, 'completed')}
              style={styles.fullActionButton}
              compact
            >
              تم التوصيل
            </Button>
          )}
        </Card.Content>
      </Card>
    );
  };

  const renderSubscriptionPlan = (plan: any) => (
    <Card key={plan.id} style={[styles.planCard, { backgroundColor: theme.colors.surface }, plan.popular && { borderWidth: 2, borderColor: theme.colors.primary }]}>
      {plan.popular && (
        <View style={[styles.popularBadge, { backgroundColor: theme.colors.primary }]}>
          <Text style={styles.popularText}>الأكثر شعبية</Text>
        </View>
      )}
      <Card.Content>
        <Text style={[styles.planName, { color: theme.colors.onSurface }]}>{plan.name}</Text>
        <View style={styles.planPrice}>
          <Text style={[styles.planPriceAmount, { color: theme.colors.primary }]}>{plan.price}</Text>
          <Text style={[styles.planPriceCurrency, { color: theme.colors.onSurfaceVariant }]}>ريال</Text>
        </View>
        <Text style={[styles.planDuration, { color: theme.colors.onSurfaceVariant }]}>{plan.duration}</Text>
        
        <Divider style={styles.planDivider} />
        
        <View style={styles.planFeatures}>
          {plan.features.map((feature: string, index: number) => (
            <View key={index} style={styles.planFeature}>
              <MaterialIcons name="check" size={16} color={theme.colors.primary} />
              <Text style={[styles.planFeatureText, { color: theme.colors.onSurface }]}>{feature}</Text>
            </View>
          ))}
        </View>
        
        <Button
          mode={plan.popular ? 'contained' : 'outlined'}
          onPress={() => subscribeToPremium(plan.id)}
          style={styles.subscribeButton}
          disabled={subscription.isActive}
          buttonColor={theme.colors.primary}
        >
          {subscription.isActive ? 'مفعل' : 'اشترك الآن'}
        </Button>
      </Card.Content>
    </Card>
  );

  const renderOrdersTab = () => (
    <ScreenWrapper style={styles.tabContent}>
      {/* Statistics */}
          <View style={styles.statsContainer}>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.statContent}>
                <View style={[styles.statIcon, { backgroundColor: theme.colors.primary + '20' }]}>
                  <MaterialIcons name="assignment" size={20} color={theme.colors.primary} />
                </View>
                <View style={styles.statInfo}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{orders.length}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>إجمالي الطلبات</Text>
                </View>
              </View>
            </Card>
            <Card style={[styles.statCard, { backgroundColor: theme.colors.surface }]}>
              <View style={styles.statContent}>
                <View style={[styles.statIcon, { backgroundColor: '#10b981' + '20' }]}>
                  <MaterialIcons name="attach-money" size={20} color="#10b981" />
                </View>
                <View style={styles.statInfo}>
                  <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{getEarnings()}</Text>
                  <Text style={[styles.statLabel, { color: theme.colors.onSurfaceVariant }]}>الأرباح (ريال)</Text>
                </View>
              </View>
            </Card>
          </View>
      
      {orders.length > 0 ? (
        orders.map(renderOrderCard)
      ) : (
        <Card style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
          <Card.Content style={styles.emptyContent}>
            <MaterialIcons name="local-shipping" size={48} color={theme.colors.onSurfaceVariant} />
            <Text style={[styles.emptyText, { color: theme.colors.onSurfaceVariant }]}>لا توجد طلبات توصيل</Text>
            <Button
              mode="outlined"
              onPress={() => setOrderModalVisible(true)}
              style={styles.addFirstButton}
            >
              إضافة طلب
            </Button>
          </Card.Content>
        </Card>
      )}
    </ScreenWrapper>
  );

  const renderSubscriptionTab = () => (
    <ScreenWrapper style={styles.tabContent}>
      {subscription.isActive && (
        <Card style={[styles.activeSubscriptionCard, { backgroundColor: theme.colors.secondaryContainer }]}>
          <Card.Content>
            <View style={styles.activeSubscriptionHeader}>
              <MaterialIcons name="star" size={24} color={theme.colors.secondary} />
              <Text style={[styles.activeSubscriptionTitle, { color: theme.colors.onSecondaryContainer }]}>الاشتراك المميز نشط</Text>
            </View>
            <Text style={[styles.activeSubscriptionText, { color: theme.colors.onSecondaryContainer }]}>
              ينتهي في: {new Date(subscription.expiryDate).toLocaleDateString('ar-SA')}
            </Text>
          </Card.Content>
        </Card>
      )}
      
      <Text style={[styles.subscriptionTitle, { color: theme.colors.onBackground }]}>خطط الاشتراك المميز</Text>
      <Text style={[styles.subscriptionSubtitle, { color: theme.colors.onSurfaceVariant }]}>
        احصل على مزايا حصرية وخدمة توصيل مجانية
      </Text>
      
      {SUBSCRIPTION_PLANS.map(renderSubscriptionPlan)}
    </ScreenWrapper>
  );

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>خدمة التوصيل</Text>
        {subscription.isActive && (
          <Badge style={[styles.premiumBadge, { backgroundColor: theme.colors.secondary }]}>مميز</Badge>
        )}
      </View>

      {/* Tab Selector */}
      <View style={[styles.tabSelector, { backgroundColor: theme.colors.surfaceVariant }]}>
        <TouchableOpacity
          onPress={() => setSelectedTab('orders')}
          style={[styles.tab, selectedTab === 'orders' && { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadow }]}
        >
          <Text style={[styles.tabText, { color: selectedTab === 'orders' ? theme.colors.onSurface : theme.colors.onSurfaceVariant }]}>
            الطلبات
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setSelectedTab('subscription')}
          style={[styles.tab, selectedTab === 'subscription' && { backgroundColor: theme.colors.surface, shadowColor: theme.colors.shadow }]}
        >
          <Text style={[styles.tabText, { color: selectedTab === 'subscription' ? theme.colors.onSurface : theme.colors.onSurfaceVariant }]}>
            الاشتراك المميز
          </Text>
        </TouchableOpacity>
      </View>

      {selectedTab === 'orders' ? renderOrdersTab() : renderSubscriptionTab()}

      {/* Add Order FAB */}
      {selectedTab === 'orders' && (
        <FloatingActionButton
          icon="add"
          onPress={() => {
            setOrderModalVisible(true);
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          }}
          backgroundColor={theme.colors.primary}
          accessibilityLabel="إضافة طلب توصيل جديد"
        />
      )}

      {/* Add Order Modal */}
      <Portal>
        <Modal
          visible={orderModalVisible}
          onDismiss={() => setOrderModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>إضافة طلب توصيل</Text>
            
            <TextInput
              label="عنوان الطلب *"
              value={newOrder.title}
              onChangeText={(text) => setNewOrder({ ...newOrder, title: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="وصف الطلب"
              value={newOrder.description}
              onChangeText={(text) => setNewOrder({ ...newOrder, description: text })}
              multiline
              numberOfLines={3}
              style={styles.modalInput}
            />
            
            <TextInput
              label="موقع الاستلام *"
              value={newOrder.location}
              onChangeText={(text) => setNewOrder({ ...newOrder, location: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="موقع التسليم *"
              value={newOrder.destination}
              onChangeText={(text) => setNewOrder({ ...newOrder, destination: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="السعر (ريال) *"
              value={newOrder.price}
              onChangeText={(text) => setNewOrder({ ...newOrder, price: text })}
              keyboardType="numeric"
              style={styles.modalInput}
            />
            
            <TextInput
              label="اسم العميل"
              value={newOrder.customerName}
              onChangeText={(text) => setNewOrder({ ...newOrder, customerName: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="رقم الهاتف"
              value={newOrder.customerPhone}
              onChangeText={(text) => setNewOrder({ ...newOrder, customerPhone: text })}
              keyboardType="phone-pad"
              style={styles.modalInput}
            />
            
            <View style={styles.modalButtons}>
              <Button
                mode="outlined"
                onPress={() => setOrderModalVisible(false)}
                style={styles.modalButton}
              >
                إلغاء
              </Button>
              <Button
                mode="contained"
                onPress={addOrder}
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  premiumBadge: {
  },
  tabSelector: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginBottom: 20,
    borderRadius: 8,
    padding: 4,
  },
  tab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderRadius: 6,
  },
  activeTab: {
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeTabText: {
  },
  tabContent: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  statCard: {
    flex: 1,
    borderRadius: 12,
  },
  statContent: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 16,
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  statInfo: {
    flex: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 13,
  },
  orderCard: {
    marginBottom: 12,
    borderRadius: 12,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  orderInfo: {
    flex: 1,
  },
  orderTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  orderPrice: {
    fontSize: 19,
    fontWeight: 'bold',
  },
  statusChip: {
    marginLeft: 8,
  },
  orderDescription: {
    fontSize: 15,
    marginBottom: 12,
    lineHeight: 20,
  },
  orderDetails: {
    marginBottom: 16,
    gap: 8,
  },
  orderDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 6,
  },
  locationIcon: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  orderDetailText: {
    fontSize: 13,
    flex: 1,
    lineHeight: 18,
  },
  orderActions: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
  },
  cancelButton: {
  },
  fullActionButton: {
    width: '100%',
  },
  activeSubscriptionCard: {
    marginBottom: 20,
    borderRadius: 12,
  },
  activeSubscriptionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  activeSubscriptionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
  },
  activeSubscriptionText: {
    fontSize: 14,
  },
  subscriptionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subscriptionSubtitle: {
    fontSize: 14,
    marginBottom: 20,
  },
  planCard: {
    marginBottom: 16,
    borderRadius: 12,
    position: 'relative',
  },

  popularBadge: {
    position: 'absolute',
    top: -8,
    left: 20,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
    zIndex: 1,
  },
  popularText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  planName: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  planPrice: {
    flexDirection: 'row',
    alignItems: 'baseline',
    marginBottom: 4,
  },
  planPriceAmount: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  planPriceCurrency: {
    fontSize: 16,
    marginLeft: 4,
  },
  planDuration: {
    fontSize: 14,
    marginBottom: 16,
  },
  planDivider: {
    marginBottom: 16,
  },
  planFeatures: {
    marginBottom: 20,
  },
  planFeature: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  planFeatureText: {
    fontSize: 14,
    flex: 1,
  },
  subscribeButton: {
    borderRadius: 8,
  },
  emptyCard: {
    borderRadius: 12,
    marginTop: 40,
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