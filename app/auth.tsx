import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import {
  TextInput,
  Button,
  Card,
  HelperText,
  Divider,
  useTheme,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useForm, Controller } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import * as SecureStore from 'expo-secure-store';
import * as Haptics from 'expo-haptics';

// Validation schemas
const loginSchema = z.object({
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
});

const registerSchema = z.object({
  name: z.string().min(2, 'الاسم يجب أن يكون حرفين على الأقل'),
  email: z.string().email('البريد الإلكتروني غير صحيح'),
  password: z.string().min(6, 'كلمة المرور يجب أن تكون 6 أحرف على الأقل'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'كلمات المرور غير متطابقة',
  path: ['confirmPassword'],
});

type LoginForm = z.infer<typeof loginSchema>;
type RegisterForm = z.infer<typeof registerSchema>;

export default function AuthScreen() {
  const theme = useTheme();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const loginForm = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const registerForm = useForm<RegisterForm>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      name: '',
      email: '',
      password: '',
      confirmPassword: '',
    },
  });

  const handleLogin = async (data: LoginForm) => {
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, you would validate credentials with your backend
      // For demo purposes, we'll accept any valid email/password
      const mockToken = 'demo_token_' + Date.now();
      const userData = {
        id: '1',
        name: 'مستخدم تجريبي',
        email: data.email,
      };
      
      if (Platform.OS !== 'web') {
        await SecureStore.setItemAsync('userToken', mockToken);
        await SecureStore.setItemAsync('userData', JSON.stringify(userData));
      } else {
        // For web, use localStorage as fallback
        localStorage.setItem('userToken', mockToken);
        localStorage.setItem('userData', JSON.stringify(userData));
      }
      
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Login error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async (data: RegisterForm) => {
    setLoading(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // In a real app, you would create account with your backend
      const mockToken = 'demo_token_' + Date.now();
      const userData = {
        id: '1',
        name: data.name,
        email: data.email,
      };
      
      if (Platform.OS !== 'web') {
        await SecureStore.setItemAsync('userToken', mockToken);
        await SecureStore.setItemAsync('userData', JSON.stringify(userData));
      } else {
        // For web, use localStorage as fallback
        localStorage.setItem('userToken', mockToken);
        localStorage.setItem('userData', JSON.stringify(userData));
      }
      
      router.replace('/(tabs)');
    } catch (error) {
      console.error('Register error:', error);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
    } finally {
      setLoading(false);
    }
  };

  const toggleAuthMode = () => {
    setIsLogin(!isLogin);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  return (
    <KeyboardAvoidingView
      style={[styles.container, { backgroundColor: theme.colors.background }]}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <MaterialIcons name="school" size={60} color={theme.colors.primary} />
          <Text style={[styles.title, { color: theme.colors.onBackground }]}>تطبيق الجدول الطلابي</Text>
          <Text style={[styles.subtitle, { color: theme.colors.secondary }]}>
            {isLogin ? 'مرحباً بك مرة أخرى' : 'إنشاء حساب جديد'}
          </Text>
        </View>

        <Card style={[styles.card, { backgroundColor: theme.colors.surface }]}>
          <Card.Content style={styles.cardContent}>
            {isLogin ? (
              // Login Form
              <View>
                <Controller
                  control={loginForm.control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="البريد الإلكتروني"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                        left={<TextInput.Icon icon="email" />}
                      />
                      <HelperText
                        type="error"
                        visible={!!loginForm.formState.errors.email}
                      >
                        {loginForm.formState.errors.email?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Controller
                  control={loginForm.control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="كلمة المرور"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        left={<TextInput.Icon icon="lock" />}
                        right={
                          <TextInput.Icon
                            icon={showPassword ? 'eye-off' : 'eye'}
                            onPress={() => setShowPassword(!showPassword)}
                          />
                        }
                      />
                      <HelperText
                        type="error"
                        visible={!!loginForm.formState.errors.password}
                      >
                        {loginForm.formState.errors.password?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Button
                  mode="contained"
                  onPress={loginForm.handleSubmit(handleLogin)}
                  loading={loading}
                  disabled={loading}
                  style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
                  contentStyle={styles.buttonContent}
                >
                  تسجيل الدخول
                </Button>
              </View>
            ) : (
              // Register Form
              <View>
                <Controller
                  control={registerForm.control}
                  name="name"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="الاسم الكامل"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        style={styles.input}
                        left={<TextInput.Icon icon="account" />}
                      />
                      <HelperText
                        type="error"
                        visible={!!registerForm.formState.errors.name}
                      >
                        {registerForm.formState.errors.name?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Controller
                  control={registerForm.control}
                  name="email"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="البريد الإلكتروني"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        keyboardType="email-address"
                        autoCapitalize="none"
                        style={styles.input}
                        left={<TextInput.Icon icon="email" />}
                      />
                      <HelperText
                        type="error"
                        visible={!!registerForm.formState.errors.email}
                      >
                        {registerForm.formState.errors.email?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Controller
                  control={registerForm.control}
                  name="password"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="كلمة المرور"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showPassword}
                        style={styles.input}
                        left={<TextInput.Icon icon="lock" />}
                        right={
                          <TextInput.Icon
                            icon={showPassword ? 'eye-off' : 'eye'}
                            onPress={() => setShowPassword(!showPassword)}
                          />
                        }
                      />
                      <HelperText
                        type="error"
                        visible={!!registerForm.formState.errors.password}
                      >
                        {registerForm.formState.errors.password?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Controller
                  control={registerForm.control}
                  name="confirmPassword"
                  render={({ field: { onChange, onBlur, value } }) => (
                    <>
                      <TextInput
                        label="تأكيد كلمة المرور"
                        value={value}
                        onChangeText={onChange}
                        onBlur={onBlur}
                        secureTextEntry={!showConfirmPassword}
                        style={styles.input}
                        left={<TextInput.Icon icon="lock-check" />}
                        right={
                          <TextInput.Icon
                            icon={showConfirmPassword ? 'eye-off' : 'eye'}
                            onPress={() => setShowConfirmPassword(!showConfirmPassword)}
                          />
                        }
                      />
                      <HelperText
                        type="error"
                        visible={!!registerForm.formState.errors.confirmPassword}
                      >
                        {registerForm.formState.errors.confirmPassword?.message}
                      </HelperText>
                    </>
                  )}
                />

                <Button
                  mode="contained"
                  onPress={registerForm.handleSubmit(handleRegister)}
                  loading={loading}
                  disabled={loading}
                  style={[styles.submitButton, { backgroundColor: theme.colors.primary }]}
                  contentStyle={styles.buttonContent}
                >
                  إنشاء حساب
                </Button>
              </View>
            )}

            <Divider style={styles.divider} />

            <Button
              mode="text"
              onPress={toggleAuthMode}
              disabled={loading}
              style={styles.toggleButton}
              textColor={theme.colors.primary}
            >
              {isLogin
                ? 'ليس لديك حساب؟ إنشاء حساب جديد'
                : 'لديك حساب بالفعل؟ تسجيل الدخول'}
            </Button>
          </Card.Content>
        </Card>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginTop: 16,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    marginTop: 8,
    textAlign: 'center',
  },
  card: {
    borderRadius: 16,
    elevation: 4,
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
  },
  cardContent: {
    padding: 24,
  },
  input: {
    marginBottom: 8,
  },
  submitButton: {
    marginTop: 16,
    borderRadius: 12,
  },
  buttonContent: {
    paddingVertical: 8,
  },
  divider: {
    marginVertical: 24,
  },
  toggleButton: {
    marginTop: 8,
  },
});