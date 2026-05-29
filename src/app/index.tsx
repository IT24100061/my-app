import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  Modal,
  Alert,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import Animated, { FadeIn, FadeInDown, Layout } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTasks, Task } from '@/hooks/use-tasks';

export default function TaskDashboardScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();

  const {
    tasks,
    categories,
    userProfile,
    loading,
    addTask,
    updateTask,
    deleteTask,
    toggleTaskCompletion,
  } = useTasks();

  // Search & Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedFilter, setSelectedFilter] = useState<'all' | 'active' | 'completed' | 'starred'>('all');

  // Add/Edit Task Modal State
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);
  const [formTitle, setFormTitle] = useState('');
  const [formDesc, setFormDesc] = useState('');
  const [formCat, setFormCat] = useState('1');
  const [formPriority, setFormPriority] = useState<'low' | 'medium' | 'high'>('medium');
  const [formDueDate, setFormDueDate] = useState(new Date().toISOString().split('T')[0]);
  const [formStarred, setFormStarred] = useState(false);

  const contentPlatformStyle = Platform.select({
    android: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    ios: {
      paddingTop: insets.top,
      paddingLeft: insets.left,
      paddingRight: insets.right,
      paddingBottom: insets.bottom,
    },
    web: {
      paddingTop: Spacing.four,
      paddingBottom: Spacing.four,
    },
  });

  // Derived Task Statistics
  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  const handleOpenAddModal = () => {
    setEditingTask(null);
    setFormTitle('');
    setFormDesc('');
    setFormCat(categories[0]?.id || '1');
    setFormPriority('medium');
    setFormDueDate(new Date().toISOString().split('T')[0]);
    setFormStarred(false);
    setModalVisible(true);
  };

  const handleOpenEditModal = (task: Task) => {
    setEditingTask(task);
    setFormTitle(task.title);
    setFormDesc(task.description);
    setFormCat(task.category);
    setFormPriority(task.priority);
    setFormDueDate(task.dueDate);
    setFormStarred(!!task.isStarred);
    setModalVisible(true);
  };

  const handleSubmitTask = () => {
    if (!formTitle.trim()) {
      Alert.alert('Required Field', 'Please enter a task title.');
      return;
    }

    const payload = {
      title: formTitle,
      description: formDesc,
      category: formCat,
      priority: formPriority,
      dueDate: formDueDate,
      isStarred: formStarred,
    };

    if (editingTask) {
      updateTask(editingTask.id, payload);
    } else {
      addTask(payload);
    }
    setModalVisible(false);
  };

  const filteredTasks = tasks.filter((task) => {
    const matchesSearch =
      task.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      task.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory ? task.category === selectedCategory : true;

    let matchesTabFilter = true;
    if (selectedFilter === 'active') matchesTabFilter = !task.completed;
    if (selectedFilter === 'completed') matchesTabFilter = task.completed;
    if (selectedFilter === 'starred') matchesTabFilter = !!task.isStarred;

    return matchesSearch && matchesCategory && matchesTabFilter;
  });

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.innerWrapper}>

          {/* GAMIFIED USER HEADER */}
          <ThemedView style={styles.profileHeader}>
            <ThemedView type="backgroundElement" style={styles.avatar}>
              <ThemedText style={styles.avatarText}>🏆</ThemedText>
            </ThemedView>
            <ThemedView style={styles.profileTextContainer}>
              <ThemedText type="smallBold">{userProfile.name}</ThemedText>
              <ThemedText type="code" style={styles.levelBadge}>
                Level {userProfile.level} • {userProfile.points} EXP
              </ThemedText>
            </ThemedView>
            <Pressable
              onPress={handleOpenAddModal}
              style={({ pressed }) => [styles.quickAddButton, pressed && styles.pressed]}
            >
              <SymbolView name="plus" size={18} tintColor="#FFFFFF" />
              <ThemedText style={styles.quickAddText}>Add Task</ThemedText>
            </Pressable>
          </ThemedView>

          {/* PROGRESS CARD */}
          <Animated.View entering={FadeIn.delay(100)} style={styles.progressCardOuter}>
            <ThemedView style={[styles.progressCard, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedView style={styles.progressCardTextRow}>
                <ThemedView>
                  <ThemedText type="smallBold" style={styles.cardHeaderTitle}>Daily Productivity</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    {completedCount} of {totalCount} completed
                  </ThemedText>
                </ThemedView>
                <ThemedText type="subtitle" style={styles.progressPercentText}>{completionRate}%</ThemedText>
              </ThemedView>

              <ThemedView type="backgroundSelected" style={styles.progressBarBg}>
                <ThemedView
                  style={[
                    styles.progressBarFill,
                    { width: `${completionRate}%`, backgroundColor: '#3C87F7' },
                  ]}
                />
              </ThemedView>

              <ThemedText type="code" style={styles.motivationText}>
                {completionRate === 100
                  ? "Outstanding! You crushed today's list! 🚀"
                  : completionRate >= 50
                    ? 'Great job! Keep the momentum going! 💪'
                    : totalCount > 0
                      ? 'Small steps lead to big victories. Get started! ✨'
                      : 'Create some tasks to level up! 🎯'}
              </ThemedText>
            </ThemedView>
          </Animated.View>

          {/* SEARCH BAR & FILTERS */}
          <ThemedView style={styles.searchFilterSection}>
            <ThemedView
              type="backgroundElement"
              style={[styles.searchBar, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}
            >
              <SymbolView name="magnifyingglass" size={16} tintColor={theme.textSecondary} />
              <TextInput
                placeholder="Search your tasks..."
                placeholderTextColor={theme.textSecondary}
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={[styles.searchInput, { color: theme.text }]}
              />
              {searchQuery.length > 0 && (
                <Pressable onPress={() => setSearchQuery('')}>
                  <SymbolView name="xmark.circle.fill" size={14} tintColor={theme.textSecondary} />
                </Pressable>
              )}
            </ThemedView>

            {/* TAB FILTERS */}
            <ThemedView style={[styles.tabFiltersContainer, { backgroundColor: theme.backgroundSelected }]}>
              {(['all', 'active', 'completed', 'starred'] as const).map((filter) => {
                const isActive = selectedFilter === filter;
                return (
                  <Pressable
                    key={filter}
                    onPress={() => setSelectedFilter(filter)}
                    style={({ pressed }) => [
                      styles.filterTab,
                      isActive && { backgroundColor: theme.backgroundElement },
                      pressed && styles.pressed,
                    ]}
                  >
                    <ThemedText
                      type="smallBold"
                      style={{
                        textTransform: 'capitalize',
                        color: isActive ? '#3C87F7' : theme.textSecondary,
                        fontSize: 13,
                      }}
                    >
                      {filter}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ThemedView>

            {/* CATEGORY BADGES */}
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.categoriesScrollContainer}
            >
              <Pressable
                onPress={() => setSelectedCategory(null)}
                style={[
                  styles.categoryBadge,
                  {
                    backgroundColor: selectedCategory === null ? '#3C87F7' : theme.backgroundSelected,
                  },
                ]}
              >
                <ThemedText
                  type="small"
                  style={[
                    styles.categoryBadgeText,
                    { color: selectedCategory === null ? '#FFFFFF' : theme.text },
                  ]}
                >
                  All Categories
                </ThemedText>
              </Pressable>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <Pressable
                    key={cat.id}
                    onPress={() => setSelectedCategory(cat.id)}
                    style={[
                      styles.categoryBadge,
                      {
                        backgroundColor: isSelected ? `${cat.color}15` : theme.backgroundSelected,
                        borderColor: isSelected ? cat.color : 'transparent',
                        borderWidth: 1,
                      },
                    ]}
                  >
                    <SymbolView
                      name={cat.symbol as any}
                      size={12}
                      tintColor={isSelected ? cat.color : theme.textSecondary}
                    />
                    <ThemedText
                      type="small"
                      style={[
                        styles.categoryBadgeText,
                        { color: isSelected ? cat.color : theme.text },
                      ]}
                    >
                      {cat.name}
                    </ThemedText>
                  </Pressable>
                );
              })}
            </ScrollView>
          </ThemedView>

          {/* TASK LIST */}
          <ThemedView style={styles.taskListWrapper}>
            <ThemedView style={styles.sectionHeaderRow}>
              <ThemedText type="smallBold" themeColor="textSecondary">
                TASKS ({filteredTasks.length})
              </ThemedText>
              {tasks.length === 0 && (
                <Pressable onPress={handleOpenAddModal} style={styles.emptyStateSeedBtn}>
                  <ThemedText type="linkPrimary">Create one</ThemedText>
                </Pressable>
              )}
            </ThemedView>

            {loading ? (
              <ThemedText style={styles.loadingText}>Synthesizing database...</ThemedText>
            ) : filteredTasks.length === 0 ? (
              <Animated.View entering={FadeIn} style={styles.emptyStateContainer}>
                <SymbolView name="tray.fill" size={42} tintColor={theme.textSecondary} />
                <ThemedText type="smallBold" style={styles.emptyStateTitle}>Zero Tasks Found</ThemedText>
                <ThemedText type="small" themeColor="textSecondary" style={styles.emptyStateSubtitle}>
                  Nothing matches your filters. Create a new task or reset custom filters.
                </ThemedText>
                <Pressable
                  onPress={handleOpenAddModal}
                  style={({ pressed }) => [
                    styles.emptyStateButton,
                    { backgroundColor: theme.text },
                    pressed && styles.pressed,
                  ]}
                >
                  <ThemedText style={{ color: theme.background, fontWeight: '700', fontSize: 14 }}>
                    New Focus Task
                  </ThemedText>
                </Pressable>
              </Animated.View>
            ) : (
              <View style={styles.cardsList}>
                {filteredTasks.map((task, index) => {
                  const taskCat = categories.find((c) => c.id === task.category);
                  const isOverdue =
                    !task.completed &&
                    new Date(task.dueDate) < new Date(new Date().toISOString().split('T')[0]);

                  return (
                    <Animated.View
                      key={task.id}
                      entering={FadeInDown.delay(index * 50)}
                      layout={Layout.springify()}
                      style={[
                        styles.taskCardContainer,
                        {
                          borderColor: theme.backgroundSelected,
                          borderLeftColor: taskCat?.color || theme.textSecondary,
                          borderLeftWidth: 4,
                        },
                      ]}
                    >
                      <ThemedView type="backgroundElement" style={styles.taskCardInner}>

                        {/* Checkbox */}
                        <Pressable
                          onPress={() => toggleTaskCompletion(task.id)}
                          style={({ pressed }) => [styles.checkboxOuter, pressed && styles.pressed]}
                        >
                          <ThemedView
                            style={[
                              styles.checkbox,
                              { borderColor: taskCat?.color || theme.text },
                              task.completed && { backgroundColor: taskCat?.color || theme.text },
                            ]}
                          >
                            {task.completed && (
                              <SymbolView name="checkmark" size={10} tintColor="#FFFFFF" />
                            )}
                          </ThemedView>
                        </Pressable>

                        {/* Content */}
                        <Pressable
                          onPress={() => handleOpenEditModal(task)}
                          style={styles.taskContentPressable}
                        >
                          <ThemedText
                            style={[
                              styles.taskTitleText,
                              task.completed && styles.taskTitleCompleted,
                            ]}
                          >
                            {task.title}
                          </ThemedText>
                          {task.description ? (
                            <ThemedText
                              type="small"
                              themeColor="textSecondary"
                              numberOfLines={2}
                              style={[
                                styles.taskDescText,
                                task.completed && styles.taskTitleCompleted,
                              ]}
                            >
                              {task.description}
                            </ThemedText>
                          ) : null}

                          {/* Badges */}
                          <ThemedView style={styles.badgesRow}>
                            {taskCat && (
                              <ThemedView
                                style={[styles.cardBadge, { backgroundColor: `${taskCat.color}15`, borderColor: `${taskCat.color}30`, borderWidth: 1 }]}
                              >
                                <ThemedText type="code" style={{ fontSize: 10, color: taskCat.color, fontWeight: '700' }}>
                                  {taskCat.name}
                                </ThemedText>
                              </ThemedView>
                            )}

                            <ThemedView
                              style={[
                                styles.cardBadge,
                                {
                                  backgroundColor:
                                    task.priority === 'high'
                                      ? '#EF444415'
                                      : task.priority === 'medium'
                                        ? '#F59E0B15'
                                        : '#10B98115',
                                  borderColor:
                                    task.priority === 'high'
                                      ? '#EF444430'
                                      : task.priority === 'medium'
                                        ? '#F59E0B30'
                                        : '#10B98130',
                                  borderWidth: 1,
                                },
                              ]}
                            >
                              <ThemedText
                                type="code"
                                style={{
                                  fontSize: 10,
                                  fontWeight: '700',
                                  color:
                                    task.priority === 'high'
                                      ? '#EF4444'
                                      : task.priority === 'medium'
                                        ? '#F59E0B'
                                        : '#10B981',
                                }}
                              >
                                {task.priority.toUpperCase()}
                              </ThemedText>
                            </ThemedView>

                            <ThemedView
                              style={[
                                styles.cardBadge,
                                {
                                  backgroundColor: isOverdue ? '#EF444415' : theme.backgroundSelected,
                                  borderColor: isOverdue ? '#EF444430' : 'transparent',
                                  borderWidth: 1,
                                },
                              ]}
                            >
                              <ThemedText
                                type="code"
                                style={{
                                  fontSize: 10,
                                  fontWeight: '700',
                                  color: isOverdue ? '#EF4444' : theme.textSecondary,
                                }}
                              >
                                {isOverdue ? 'OVERDUE' : task.dueDate}
                              </ThemedText>
                            </ThemedView>
                          </ThemedView>
                        </Pressable>

                        {/* Actions */}
                        <ThemedView style={styles.cardActions}>
                          <Pressable
                            onPress={() => updateTask(task.id, { isStarred: !task.isStarred })}
                            style={styles.cardActionIcon}
                          >
                            <SymbolView
                              name={task.isStarred ? 'star.fill' : 'star'}
                              size={16}
                              tintColor={task.isStarred ? '#F59E0B' : theme.textSecondary}
                            />
                          </Pressable>

                          <Pressable
                            onPress={() => {
                              Alert.alert('Delete Task', 'Remove this task permanently?', [
                                { text: 'Cancel', style: 'cancel' },
                                {
                                  text: 'Delete',
                                  style: 'destructive',
                                  onPress: () => deleteTask(task.id),
                                },
                              ]);
                            }}
                            style={styles.cardActionIcon}
                          >
                            <SymbolView name="trash" size={16} tintColor="#EF4444" />
                          </Pressable>
                        </ThemedView>

                      </ThemedView>
                    </Animated.View>
                  );
                })}
              </View>
            )}
          </ThemedView>

        </ThemedView>
      </ScrollView>

      {/* CREATE & EDIT TASK MODAL */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <ThemedView style={styles.modalOverlay}>
          <ThemedView type="backgroundElement" style={styles.modalContent}>

            <ThemedView style={styles.modalHeader}>
              <ThemedText type="subtitle" style={{ fontSize: 20 }}>
                {editingTask ? 'Edit Task' : 'Create Task'}
              </ThemedText>
              <Pressable onPress={() => setModalVisible(false)}>
                <SymbolView name="xmark.circle.fill" size={20} tintColor={theme.text} />
              </Pressable>
            </ThemedView>

            <ScrollView showsVerticalScrollIndicator={false} style={styles.modalFormScroll}>

              <ThemedText type="smallBold" style={styles.inputLabel}>TITLE</ThemedText>
              <TextInput
                placeholder="What do you want to accomplish?"
                placeholderTextColor={theme.textSecondary}
                value={formTitle}
                onChangeText={setFormTitle}
                style={[styles.modalInput, { color: theme.text, borderColor: theme.backgroundSelected }]}
              />

              <ThemedText type="smallBold" style={styles.inputLabel}>DESCRIPTION</ThemedText>
              <TextInput
                placeholder="Add some helpful details..."
                placeholderTextColor={theme.textSecondary}
                value={formDesc}
                onChangeText={setFormDesc}
                multiline
                numberOfLines={3}
                style={[
                  styles.modalInput,
                  styles.textAreaInput,
                  { color: theme.text, borderColor: theme.backgroundSelected },
                ]}
              />

              <ThemedText type="smallBold" style={styles.inputLabel}>CATEGORY</ThemedText>
              <ThemedView style={styles.modalCategoryPicker}>
                {categories.map((cat) => {
                  const isSelected = formCat === cat.id;
                  return (
                    <Pressable
                      key={cat.id}
                      onPress={() => setFormCat(cat.id)}
                      style={[
                        styles.formCategoryOption,
                        {
                          backgroundColor: isSelected ? cat.color : theme.backgroundSelected,
                          borderColor: cat.color,
                        },
                      ]}
                    >
                      <ThemedText
                        style={{
                          color: isSelected ? '#FFFFFF' : theme.text,
                          fontSize: 13,
                          fontWeight: '600',
                        }}
                      >
                        {cat.name}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ThemedView>

              <ThemedText type="smallBold" style={styles.inputLabel}>PRIORITY</ThemedText>
              <ThemedView style={styles.priorityGroup}>
                {(['low', 'medium', 'high'] as const).map((prio) => {
                  const isSelected = formPriority === prio;
                  const prioColor =
                    prio === 'high' ? '#EF4444' : prio === 'medium' ? '#F59E0B' : '#10B981';
                  return (
                    <Pressable
                      key={prio}
                      onPress={() => setFormPriority(prio)}
                      style={[
                        styles.priorityOptionButton,
                        { backgroundColor: isSelected ? prioColor : theme.backgroundSelected },
                      ]}
                    >
                      <ThemedText
                        style={{
                          color: isSelected ? '#FFFFFF' : theme.text,
                          fontSize: 13,
                          fontWeight: '700',
                          textTransform: 'capitalize',
                        }}
                      >
                        {prio}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ThemedView>

              <ThemedText type="smallBold" style={styles.inputLabel}>DUE DATE</ThemedText>
              <TextInput
                placeholder="YYYY-MM-DD"
                placeholderTextColor={theme.textSecondary}
                value={formDueDate}
                onChangeText={setFormDueDate}
                style={[styles.modalInput, { color: theme.text, borderColor: theme.backgroundSelected }]}
              />

              <Pressable
                onPress={() => setFormStarred(!formStarred)}
                style={styles.modalStarredToggle}
              >
                <SymbolView
                  name={formStarred ? 'star.fill' : 'star'}
                  size={16}
                  tintColor={formStarred ? '#F59E0B' : theme.textSecondary}
                />
                <ThemedText type="smallBold" style={{ marginLeft: Spacing.two }}>
                  Flag as important (Star)
                </ThemedText>
              </Pressable>

            </ScrollView>

            <ThemedView style={styles.modalFooterActions}>
              <Pressable
                onPress={() => setModalVisible(false)}
                style={({ pressed }) => [styles.formCancelBtn, pressed && styles.pressed]}
              >
                <ThemedText type="smallBold" themeColor="textSecondary">Cancel</ThemedText>
              </Pressable>

              <Pressable
                onPress={handleSubmitTask}
                style={({ pressed }) => [
                  styles.formSaveBtn,
                  { backgroundColor: theme.text },
                  pressed && styles.pressed,
                ]}
              >
                <ThemedText style={{ color: theme.background, fontWeight: '700', fontSize: 14 }}>
                  {editingTask ? 'Save Changes' : 'Create Task'}
                </ThemedText>
              </Pressable>
            </ThemedView>

          </ThemedView>
        </ThemedView>
      </Modal>

    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...Platform.select({
      web: {
        backgroundImage: 'radial-gradient(circle at 10% 10%, rgba(255, 94, 126, 0.12) 0%, transparent 55%), radial-gradient(circle at 90% 90%, rgba(167, 139, 250, 0.12) 0%, transparent 55%), radial-gradient(circle at 50% 10%, rgba(251, 191, 36, 0.08) 0%, transparent 45%)',
        backgroundAttachment: 'fixed',
      }
    })
  },
  scrollView: { flex: 1 },
  contentContainer: { flexDirection: 'row', justifyContent: 'center' },
  innerWrapper: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
  },
  pressed: { opacity: 0.7 },

  // Gamified Header
  profileHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.two,
    gap: Spacing.three,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: { fontSize: 20 },
  profileTextContainer: { flex: 1 },
  levelBadge: { fontSize: 11, marginTop: 2, textTransform: 'uppercase' },
  quickAddButton: {
    flexDirection: 'row',
    backgroundColor: '#3C87F7',
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    borderRadius: 18,
    alignItems: 'center',
    gap: Spacing.one,
  },
  quickAddText: { color: '#FFFFFF', fontWeight: '700', fontSize: 13 },

  // Progress Card
  progressCardOuter: { alignSelf: 'stretch' },
  progressCard: {
    borderRadius: 22,
    padding: Spacing.four,
    gap: Spacing.three,
    shadowColor: '#000000',
    shadowOpacity: 0.05,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 3,
  },
  progressCardTextRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardHeaderTitle: { fontSize: 15 },
  progressPercentText: { fontSize: 26, fontWeight: '800' },
  progressBarBg: { height: 10, borderRadius: 5, overflow: 'hidden', alignSelf: 'stretch' },
  progressBarFill: { height: '100%', borderRadius: 5 },
  motivationText: { fontSize: 11, lineHeight: 14 },

  // Search & Filter
  searchFilterSection: { gap: Spacing.three },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.three + 2,
    paddingVertical: Spacing.two + 2,
    borderRadius: 16,
    gap: Spacing.two,
  },
  searchInput: { flex: 1, fontSize: 14, padding: 0, fontWeight: '500' },
  tabFiltersContainer: {
    flexDirection: 'row',
    borderRadius: 16,
    padding: 4,
    alignSelf: 'flex-start',
  },
  filterTab: {
    paddingVertical: Spacing.two - 2,
    paddingHorizontal: Spacing.three + 6,
    borderRadius: 12,
  },
  categoriesScrollContainer: { gap: Spacing.two, paddingVertical: Spacing.one },
  categoryBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three + 2,
    borderRadius: 14,
  },
  categoryBadgeText: { fontSize: 13, fontWeight: '600' },

  // Task List
  taskListWrapper: { gap: Spacing.three, paddingBottom: Spacing.four },
  sectionHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  emptyStateSeedBtn: { paddingVertical: Spacing.one, paddingHorizontal: Spacing.two },
  loadingText: { textAlign: 'center', padding: Spacing.six },
  emptyStateContainer: {
    alignItems: 'center',
    paddingVertical: Spacing.six,
    paddingHorizontal: Spacing.four,
    gap: Spacing.two,
  },
  emptyStateTitle: { fontSize: 16, marginTop: Spacing.two },
  emptyStateSubtitle: { fontSize: 13, textAlign: 'center', maxWidth: 320, lineHeight: 18 },
  emptyStateButton: {
    marginTop: Spacing.two,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.five,
    borderRadius: 20,
  },

  // Cards
  cardsList: { gap: Spacing.three },
  taskCardContainer: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  taskCardInner: {
    flexDirection: 'row',
    padding: Spacing.three + 2,
    gap: Spacing.two + 2,
    alignItems: 'flex-start',
  },
  checkboxOuter: { padding: Spacing.one },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  taskContentPressable: { flex: 1, gap: Spacing.one },
  taskTitleText: { fontSize: 15, fontWeight: '700', lineHeight: 20 },
  taskTitleCompleted: { textDecorationLine: 'line-through', opacity: 0.5 },
  taskDescText: { fontSize: 13, lineHeight: 18 },
  badgesRow: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, marginTop: Spacing.two },
  cardBadge: { paddingVertical: 2, paddingHorizontal: 8, borderRadius: 8, borderWidth: 1, borderColor: 'transparent' },
  cardActions: { flexDirection: 'row', alignItems: 'center', gap: Spacing.one },
  cardActionIcon: { padding: Spacing.one },

  // Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.6)',
    justifyContent: 'flex-end',
    alignItems: 'center',
  },
  modalContent: {
    width: '100%',
    maxWidth: 600,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    padding: Spacing.four,
    gap: Spacing.three,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E1E620',
    paddingBottom: Spacing.two,
  },
  modalFormScroll: { flexGrow: 1 },
  inputLabel: { fontSize: 10, marginTop: Spacing.three, marginBottom: Spacing.one, letterSpacing: 0.5 },
  modalInput: { borderWidth: 1, borderRadius: 12, padding: Spacing.three, fontSize: 14, fontWeight: '500' },
  textAreaInput: { height: 80, textAlignVertical: 'top' },
  modalCategoryPicker: { flexDirection: 'row', flexWrap: 'wrap', gap: Spacing.two, paddingVertical: Spacing.one },
  formCategoryOption: { paddingVertical: Spacing.one, paddingHorizontal: Spacing.three, borderRadius: 14, borderWidth: 1 },
  priorityGroup: { flexDirection: 'row', gap: Spacing.two },
  priorityOptionButton: { flex: 1, paddingVertical: Spacing.two, borderRadius: 12, alignItems: 'center' },
  modalStarredToggle: { flexDirection: 'row', alignItems: 'center', paddingVertical: Spacing.three, marginTop: Spacing.two },
  modalFooterActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: Spacing.two,
    borderTopWidth: 1,
    borderTopColor: '#E0E1E620',
    paddingTop: Spacing.three,
  },
  formCancelBtn: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.four, borderRadius: 12, justifyContent: 'center' },
  formSaveBtn: { paddingVertical: Spacing.two, paddingHorizontal: Spacing.five, borderRadius: 12, justifyContent: 'center' },
});