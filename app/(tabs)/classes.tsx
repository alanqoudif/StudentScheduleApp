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
  ProgressBar,
} from 'react-native-paper';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useAppTheme } from '../../contexts/ThemeContext';
import ScreenWrapper from '../../components/ScreenWrapper';
import FloatingActionButton from '../../components/FloatingActionButton';

interface ClassItem {
  id: string;
  name: string;
  code: string;
  instructor: string;
  credits: number;
  color: string;
  grades: Grade[];
  attendance: number;
  totalSessions: number;
}

interface Grade {
  id: string;
  type: string;
  score: number;
  maxScore: number;
  weight: number;
  date: string;
}

const COLORS = [
  '#3b82f6', '#ef4444', '#10b981', '#f59e0b', '#8b5cf6',
  '#06b6d4', '#f97316', '#84cc16', '#ec4899', '#6366f1'
];

const GRADE_TYPES = [
  { key: 'quiz', label: 'اختبار قصير', weight: 10 },
  { key: 'assignment', label: 'واجب', weight: 15 },
  { key: 'midterm', label: 'اختبار نصفي', weight: 30 },
  { key: 'final', label: 'اختبار نهائي', weight: 45 },
];

export default function ClassesScreen() {
  const theme = useTheme();
  const { isDark } = useAppTheme();
  const insets = useSafeAreaInsets();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [gradeModalVisible, setGradeModalVisible] = useState(false);
  const [selectedClass, setSelectedClass] = useState<ClassItem | null>(null);
  const [newClass, setNewClass] = useState({
    name: '',
    code: '',
    instructor: '',
    credits: 3,
    color: COLORS[0],
  });
  const [newGrade, setNewGrade] = useState({
    type: 'quiz',
    score: '',
    maxScore: '',
    weight: 10,
  });

  useEffect(() => {
    loadClasses();
  }, []);

  const loadClasses = async () => {
    try {
      const classesString = await AsyncStorage.getItem('classes');
      if (classesString) {
        setClasses(JSON.parse(classesString));
      } else {
        // Load sample classes
        const sampleClasses: ClassItem[] = [
          {
            id: '1',
            name: 'الرياضيات المتقدمة',
            code: 'MATH301',
            instructor: 'د. أحمد محمد',
            credits: 3,
            color: '#3b82f6',
            grades: [
              {
                id: '1',
                type: 'quiz',
                score: 18,
                maxScore: 20,
                weight: 10,
                date: '2024-01-15',
              },
              {
                id: '2',
                type: 'midterm',
                score: 85,
                maxScore: 100,
                weight: 30,
                date: '2024-02-20',
              },
            ],
            attendance: 28,
            totalSessions: 30,
          },
          {
            id: '2',
            name: 'البرمجة المتقدمة',
            code: 'CS401',
            instructor: 'د. فاطمة علي',
            credits: 4,
            color: '#10b981',
            grades: [
              {
                id: '3',
                type: 'assignment',
                score: 95,
                maxScore: 100,
                weight: 15,
                date: '2024-01-10',
              },
            ],
            attendance: 25,
            totalSessions: 28,
          },
          {
            id: '3',
            name: 'الفيزياء العامة',
            code: 'PHYS201',
            instructor: 'د. محمد حسن',
            credits: 3,
            color: '#ef4444',
            grades: [],
            attendance: 22,
            totalSessions: 26,
          },
        ];
        setClasses(sampleClasses);
        await AsyncStorage.setItem('classes', JSON.stringify(sampleClasses));
      }
    } catch (error) {
      console.error('Error loading classes:', error);
    }
  };

  const saveClasses = async (newClasses: ClassItem[]) => {
    try {
      await AsyncStorage.setItem('classes', JSON.stringify(newClasses));
      setClasses(newClasses);
    } catch (error) {
      console.error('Error saving classes:', error);
    }
  };

  const addClass = async () => {
    if (!newClass.name || !newClass.code) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const classItem: ClassItem = {
      id: Date.now().toString(),
      ...newClass,
      grades: [],
      attendance: 0,
      totalSessions: 0,
    };

    const updatedClasses = [...classes, classItem];
    await saveClasses(updatedClasses);
    
    setNewClass({
      name: '',
      code: '',
      instructor: '',
      credits: 3,
      color: COLORS[0],
    });
    setModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const deleteClass = async (classId: string) => {
    const updatedClasses = classes.filter(cls => cls.id !== classId);
    await saveClasses(updatedClasses);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  };

  const addGrade = async () => {
    if (!selectedClass || !newGrade.score || !newGrade.maxScore) {
      Alert.alert('خطأ', 'يرجى ملء جميع الحقول المطلوبة');
      return;
    }

    const grade: Grade = {
      id: Date.now().toString(),
      type: newGrade.type,
      score: parseFloat(newGrade.score),
      maxScore: parseFloat(newGrade.maxScore),
      weight: newGrade.weight,
      date: new Date().toISOString().split('T')[0],
    };

    const updatedClasses = classes.map(cls => {
      if (cls.id === selectedClass.id) {
        return {
          ...cls,
          grades: [...cls.grades, grade],
        };
      }
      return cls;
    });

    await saveClasses(updatedClasses);
    setSelectedClass({
      ...selectedClass,
      grades: [...selectedClass.grades, grade],
    });
    
    setNewGrade({
      type: 'quiz',
      score: '',
      maxScore: '',
      weight: 10,
    });
    setGradeModalVisible(false);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  };

  const calculateGPA = (classItem: ClassItem) => {
    if (classItem.grades.length === 0) return 0;
    
    let totalWeightedScore = 0;
    let totalWeight = 0;
    
    classItem.grades.forEach(grade => {
      const percentage = (grade.score / grade.maxScore) * 100;
      totalWeightedScore += (percentage * grade.weight) / 100;
      totalWeight += grade.weight;
    });
    
    return totalWeight > 0 ? (totalWeightedScore / totalWeight) * 4 : 0;
  };

  const getAttendancePercentage = (classItem: ClassItem) => {
    return classItem.totalSessions > 0 
      ? (classItem.attendance / classItem.totalSessions) * 100 
      : 0;
  };

  const getGradeColor = (gpa: number) => {
    if (gpa >= 3.5) return '#10b981';
    if (gpa >= 2.5) return '#f59e0b';
    return '#ef4444';
  };

  const renderClassCard = (classItem: ClassItem) => {
    const gpa = calculateGPA(classItem);
    const attendancePercentage = getAttendancePercentage(classItem);
    
    return (
      <Card key={classItem.id} style={[styles.classCard, { borderLeftColor: classItem.color, borderLeftWidth: 4, backgroundColor: theme.colors.surface }]}>
        <Card.Content>
          {/* Header Section */}
          <View style={styles.classHeader}>
            <View style={styles.classInfo}>
              <Text style={[styles.className, { color: classItem.color }]}>{classItem.name}</Text>
              <Text style={[styles.classCode, { color: theme.colors.primary }]}>{classItem.code}</Text>
            </View>
            <TouchableOpacity
              onPress={() => deleteClass(classItem.id)}
              style={[styles.deleteButton, { backgroundColor: theme.colors.errorContainer, borderRadius: 8 }]}
            >
              <MaterialIcons name="delete" size={18} color={theme.colors.error} />
            </TouchableOpacity>
          </View>
          
          {/* Details Section */}
          <View style={styles.classDetailsSection}>
            <View style={styles.classDetail}>
              <MaterialIcons name="person" size={16} color={theme.colors.onSurfaceVariant} />
              <Text style={[styles.classDetailText, { color: theme.colors.onSurfaceVariant }]}>
                {classItem.instructor || 'غير محدد'}
              </Text>
            </View>
            <View style={styles.classDetail}>
              <MaterialIcons name="schedule" size={16} color={theme.colors.onSurfaceVariant} />
              <Text style={[styles.classDetailText, { color: theme.colors.onSurfaceVariant }]}>
                {classItem.credits} ساعة معتمدة
              </Text>
            </View>
          </View>
          
          {/* Stats */}
          <View style={[styles.statsContainer, { backgroundColor: theme.colors.surfaceVariant }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.secondary }]}>المعدل</Text>
              <Text style={[styles.statValue, { color: getGradeColor(gpa) }]}>
                {gpa.toFixed(2)}
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.secondary }]}>الحضور</Text>
              <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>
                {attendancePercentage.toFixed(0)}%
              </Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statLabel, { color: theme.colors.secondary }]}>الدرجات</Text>
              <Text style={[styles.statValue, { color: theme.colors.onSurface }]}>{classItem.grades.length}</Text>
            </View>
          </View>
          
          {/* Progress Bars */}
          <View style={styles.progressContainer}>
            <View style={styles.progressItem}>
              <Text style={styles.progressLabel}>تقدم المعدل</Text>
              <ProgressBar
                progress={gpa / 4}
                color={getGradeColor(gpa)}
                style={styles.progressBar}
              />
            </View>
            <View style={styles.progressItem}>
              <Text style={styles.progressLabel}>نسبة الحضور</Text>
              <ProgressBar
                progress={attendancePercentage / 100}
                color={attendancePercentage >= 75 ? '#10b981' : '#ef4444'}
                style={styles.progressBar}
              />
            </View>
          </View>
          
          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <Button
              mode="contained"
              onPress={() => {
                setSelectedClass(classItem);
                setGradeModalVisible(true);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.actionButton, { backgroundColor: theme.colors.primary }]}
              labelStyle={{ color: 'white' }}
              icon="plus"
              compact
            >
              إضافة درجة
            </Button>
            <Button
              mode="contained"
              onPress={() => {
                // Update attendance
                const updatedClasses = classes.map(cls => {
                  if (cls.id === classItem.id) {
                    return {
                      ...cls,
                      attendance: cls.attendance + 1,
                      totalSessions: cls.totalSessions + 1,
                    };
                  }
                  return cls;
                });
                saveClasses(updatedClasses);
                Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              }}
              style={[styles.actionButton, { backgroundColor: '#10b981' }]}
              labelStyle={{ color: 'white' }}
              icon="check-circle"
              compact
            >
              تسجيل حضور
            </Button>
          </View>
        </Card.Content>
      </Card>
    );
  };

  return (
    <View style={[styles.container, { paddingTop: insets.top, backgroundColor: theme.colors.background }]}>
      <View style={styles.header}>
        <Text style={[styles.headerTitle, { color: theme.colors.onBackground }]}>الفصول الدراسية</Text>
        <Text style={[styles.headerSubtitle, { color: theme.colors.secondary }]}>
          إجمالي الساعات: {classes.reduce((sum, cls) => sum + cls.credits, 0)}
        </Text>
      </View>

      <ScreenWrapper style={styles.content}>
        {classes.length > 0 ? (
          classes.map(renderClassCard)
        ) : (
          <Card style={[styles.emptyCard, { backgroundColor: theme.colors.surface }]}>
            <Card.Content style={styles.emptyContent}>
              <MaterialIcons name="school" size={48} color={theme.colors.secondary} />
              <Text style={[styles.emptyText, { color: theme.colors.secondary }]}>لا توجد مواد مسجلة</Text>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(true)}
                style={styles.addFirstButton}
              >
                إضافة مادة
              </Button>
            </Card.Content>
          </Card>
        )}
      </ScreenWrapper>

      {/* Add Class FAB */}
      <FloatingActionButton
        icon="add"
        onPress={() => {
          setModalVisible(true);
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        }}
        backgroundColor={theme.colors.primary}
      />

      {/* Add Class Modal */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>إضافة مادة جديدة</Text>
            
            <TextInput
              label="اسم المادة *"
              value={newClass.name}
              onChangeText={(text) => setNewClass({ ...newClass, name: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="رمز المادة *"
              value={newClass.code}
              onChangeText={(text) => setNewClass({ ...newClass, code: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="اسم المدرس"
              value={newClass.instructor}
              onChangeText={(text) => setNewClass({ ...newClass, instructor: text })}
              style={styles.modalInput}
            />
            
            <TextInput
              label="عدد الساعات المعتمدة"
              value={newClass.credits.toString()}
              onChangeText={(text) => setNewClass({ ...newClass, credits: parseInt(text) || 3 })}
              keyboardType="numeric"
              style={styles.modalInput}
            />
            
            {/* Color Picker */}
            <Text style={[styles.colorLabel, { color: theme.colors.onSurface }]}>اختر اللون:</Text>
            <View style={styles.colorPicker}>
              {COLORS.map((color) => (
                <TouchableOpacity
                  key={color}
                  onPress={() => setNewClass({ ...newClass, color })}
                  style={[
                    styles.colorOption,
                    { backgroundColor: color },
                    newClass.color === color && styles.selectedColor,
                  ]}
                >
                  {newClass.color === color && (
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
                onPress={addClass}
                style={styles.modalButton}
              >
                إضافة
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* Add Grade Modal */}
      <Portal>
        <Modal
          visible={gradeModalVisible}
          onDismiss={() => setGradeModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <Text style={[styles.modalTitle, { color: theme.colors.onSurface }]}>إضافة درجة جديدة</Text>
          <Text style={[styles.modalSubtitle, { color: theme.colors.secondary }]}>
            {selectedClass?.name} ({selectedClass?.code})
          </Text>
          
          {/* Grade Type Selector */}
          <Text style={[styles.gradeTypeLabel, { color: theme.colors.onSurface }]}>نوع التقييم:</Text>
          <View style={styles.gradeTypeContainer}>
            {GRADE_TYPES.map((type) => (
              <Chip
                key={type.key}
                selected={newGrade.type === type.key}
                onPress={() => setNewGrade({ ...newGrade, type: type.key, weight: type.weight })}
                style={styles.gradeTypeChip}
              >
                {type.label}
              </Chip>
            ))}
          </View>
          
          <View style={styles.gradeRow}>
            <TextInput
              label="الدرجة المحصلة *"
              value={newGrade.score}
              onChangeText={(text) => setNewGrade({ ...newGrade, score: text })}
              keyboardType="numeric"
              style={[styles.modalInput, styles.gradeInput]}
            />
            <TextInput
              label="الدرجة الكاملة *"
              value={newGrade.maxScore}
              onChangeText={(text) => setNewGrade({ ...newGrade, maxScore: text })}
              keyboardType="numeric"
              style={[styles.modalInput, styles.gradeInput]}
            />
          </View>
          
          <TextInput
            label="الوزن النسبي (%)"
            value={newGrade.weight.toString()}
            onChangeText={(text) => setNewGrade({ ...newGrade, weight: parseInt(text) || 10 })}
            keyboardType="numeric"
            style={styles.modalInput}
          />
          
          <View style={styles.modalButtons}>
            <Button
              mode="outlined"
              onPress={() => setGradeModalVisible(false)}
              style={styles.modalButton}
            >
              إلغاء
            </Button>
            <Button
              mode="contained"
              onPress={addGrade}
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
  header: {
    paddingHorizontal: 20,
    paddingVertical: 20,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: 'bold',
  },
  headerSubtitle: {
    fontSize: 15,
    marginTop: 4,
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  classCard: {
    marginBottom: 16,
    borderRadius: 12,
  },
  classHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 19,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  classCode: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 8,
  },
  classDetailsSection: {
    marginBottom: 16,
    gap: 8,
  },
  classDetails: {
    gap: 4,
  },
  classDetail: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  classDetailText: {
    fontSize: 13,
  },
  deleteButton: {
    padding: 8,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 16,
    paddingVertical: 12,
    borderRadius: 8,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  statValue: {
    fontSize: 17,
    fontWeight: 'bold',
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressItem: {
    marginBottom: 8,
  },
  progressLabel: {
    fontSize: 13,
    marginBottom: 4,
  },
  progressBar: {
    height: 6,
    borderRadius: 3,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  actionButton: {
    flex: 1,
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
    marginBottom: 8,
    textAlign: 'center',
  },
  modalSubtitle: {
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
  },
  modalInput: {
    marginBottom: 16,
    backgroundColor: 'transparent',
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
    borderColor: '#1f2937',
  },
  gradeTypeLabel: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 12,
  },
  gradeTypeContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 16,
  },
  gradeTypeChip: {
    marginBottom: 4,
  },
  gradeRow: {
    flexDirection: 'row',
    gap: 12,
  },
  gradeInput: {
    flex: 1,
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