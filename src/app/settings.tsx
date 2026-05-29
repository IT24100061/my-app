import React, { useState } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  TextInput,
  Alert,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import Animated, { FadeInDown } from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTasks } from '@/hooks/use-tasks';

const PALETTE_COLORS = [
  '#FF4D4D',
  '#3B82F6',
  '#10B981',
  '#F59E0B',
  '#8B5CF6',
  '#EC4899',
  '#14B8A6',
  '#6366F1',
];

const PALETTE_SYMBOLS = [
  'briefcase',
  'person',
  'cart',
  'figure.run',
  'lightbulb',
  'heart',
  'book',
  'tag',
];

export default function SettingsScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();

  const {
    tasks,
    categories,
    focusHistory,
    userProfile,
    addCategory,
    deleteCategory,
    updateProfileName,
    resetData,
  } = useTasks();

  const [newCatName, setNewCatName] = useState('');
  const [selectedColor, setSelectedColor] = useState(PALETTE_COLORS[0]);
  const [selectedSymbol, setSelectedSymbol] = useState(PALETTE_SYMBOLS[0]);
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [profileName, setProfileName] = useState(userProfile.name);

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

  const handleDeleteCategory = (id: string, name: string) => {
    if (categories.length <= 1) {
      Alert.alert('Restricted', 'You must keep at least one category.');
      return;
    }
    Alert.alert('Delete Category', `Delete "${name}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Delete', style: 'destructive', onPress: () => deleteCategory(id) },
    ]);
  };

  const handleAddCategory = () => {
    if (!newCatName.trim()) {
      Alert.alert('Required', 'Enter a category name.');
      return;
    }
    if (categories.some((c) => c.name.toLowerCase() === newCatName.trim().toLowerCase())) {
      Alert.alert('Duplicate', 'A category with this name already exists.');
      return;
    }
    addCategory({
      name: newCatName.trim(),
      color: selectedColor,
      symbol: selectedSymbol,
    });
    setNewCatName('');
    Alert.alert('Success', 'Category created 🎉');
  };

  const handleResetData = () => {
    Alert.alert('Reset All Data', 'This will permanently delete ALL tasks, categories, and history.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Reset', style: 'destructive', onPress: resetData },
    ]);
  };

  // Derived stats
  const completedTasks = tasks.filter((t) => t.completed).length;
  const totalFocusMinutes = focusHistory?.reduce((acc, s) => acc + (s.duration || 0), 0) ?? 0;

  return (
    <ThemedView style={styles.container}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={[styles.contentContainer, contentPlatformStyle]}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.innerWrapper}>

          {/* HEADER */}
          <ThemedView style={styles.sectionHeader}>
            <ThemedText type="subtitle">Settings</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.headerSubtitle}>
              Manage your profile, categories, and data.
            </ThemedText>
          </ThemedView>

          {/* STATS SUMMARY */}
          <Animated.View entering={FadeInDown} style={styles.cardOuter}>
            <ThemedView style={[styles.card, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedText type="smallBold" style={styles.cardTitle}>Your Stats</ThemedText>
              <ThemedView style={styles.statsRow}>
                <ThemedView type="backgroundElement" style={[styles.statBox, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
                  <ThemedText style={styles.statNumber}>{tasks.length}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">Total Tasks</ThemedText>
                </ThemedView>
                <ThemedView type="backgroundElement" style={[styles.statBox, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
                  <ThemedText style={styles.statNumber}>{completedTasks}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">Completed</ThemedText>
                </ThemedView>
                <ThemedView type="backgroundElement" style={[styles.statBox, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
                  <ThemedText style={styles.statNumber}>{totalFocusMinutes}m</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">Focus Time</ThemedText>
                </ThemedView>
                <ThemedView type="backgroundElement" style={[styles.statBox, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
                  <ThemedText style={styles.statNumber}>Lv.{userProfile.level}</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">{userProfile.points} EXP</ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>
          </Animated.View>

          {/* PROFILE CARD */}
          <Animated.View entering={FadeInDown.delay(50)} style={styles.cardOuter}>
            <ThemedView style={[styles.card, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedView style={styles.cardTitleRow}>
                <ThemedText type="smallBold" style={styles.cardTitle}>Profile</ThemedText>
                <Pressable
                  onPress={() => {
                    if (isEditingProfile) updateProfileName(profileName);
                    setIsEditingProfile((prev) => !prev);
                  }}
                  style={({ pressed }) => [styles.editBtn, pressed && styles.pressed]}
                >
                  <SymbolView
                    name={isEditingProfile ? 'checkmark.circle.fill' : 'pencil'}
                    size={14}
                    tintColor={isEditingProfile ? '#10B981' : theme.textSecondary}
                  />
                  <ThemedText
                    type="small"
                    style={{ color: isEditingProfile ? '#10B981' : theme.textSecondary }}
                  >
                    {isEditingProfile ? 'Save' : 'Edit'}
                  </ThemedText>
                </Pressable>
              </ThemedView>

              <ThemedView type="backgroundSelected" style={styles.profileRow}>
                <ThemedView type="backgroundElement" style={styles.profileAvatar}>
                  <ThemedText style={styles.avatarEmoji}>🏆</ThemedText>
                </ThemedView>
                <ThemedView style={styles.profileInfo}>
                  {isEditingProfile ? (
                    <TextInput
                      value={profileName}
                      onChangeText={setProfileName}
                      style={[styles.nameInput, { color: theme.text, borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundSelected }]}
                      autoFocus
                      returnKeyType="done"
                      onSubmitEditing={() => {
                        updateProfileName(profileName);
                        setIsEditingProfile(false);
                      }}
                    />
                  ) : (
                    <ThemedText type="smallBold" style={styles.profileName}>
                      {userProfile.name}
                    </ThemedText>
                  )}
                  <ThemedText type="code" themeColor="textSecondary" style={styles.profileLevel}>
                    Level {userProfile.level} • {userProfile.points} EXP
                  </ThemedText>
                </ThemedView>
              </ThemedView>
            </ThemedView>
          </Animated.View>

          {/* ADD CATEGORY CARD */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.cardOuter}>
            <ThemedView style={[styles.card, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedText type="smallBold" style={styles.cardTitle}>Add Category</ThemedText>

              <TextInput
                placeholder="Category name..."
                placeholderTextColor={theme.textSecondary}
                value={newCatName}
                onChangeText={setNewCatName}
                style={[styles.nameInput, { color: theme.text, borderColor: theme.backgroundSelected, backgroundColor: theme.backgroundSelected }]}
              />

              {/* Color Palette */}
              <ThemedText type="small" themeColor="textSecondary" style={styles.subLabel}>
                Color
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.paletteRow}>
                {PALETTE_COLORS.map((color) => {
                  const isSelected = selectedColor === color;
                  return (
                    <Pressable
                      key={color}
                      onPress={() => setSelectedColor(color)}
                      style={({ pressed }) => [
                        styles.colorSwatch,
                        { backgroundColor: color },
                        isSelected && styles.colorSwatchSelected,
                        pressed && styles.pressed,
                      ]}
                    >
                      {isSelected && (
                        <SymbolView name="checkmark" size={10} tintColor="#FFFFFF" />
                      )}
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Symbol Palette */}
              <ThemedText type="small" themeColor="textSecondary" style={styles.subLabel}>
                Icon
              </ThemedText>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.paletteRow}>
                {PALETTE_SYMBOLS.map((symbol) => {
                  const isSelected = selectedSymbol === symbol;
                  return (
                    <Pressable
                      key={symbol}
                      onPress={() => setSelectedSymbol(symbol)}
                      style={({ pressed }) => [
                        styles.symbolSwatch,
                        { backgroundColor: isSelected ? selectedColor : theme.backgroundSelected },
                        pressed && styles.pressed,
                      ]}
                    >
                      <SymbolView
                        name={symbol as any}
                        size={14}
                        tintColor={isSelected ? '#FFFFFF' : theme.textSecondary}
                      />
                    </Pressable>
                  );
                })}
              </ScrollView>

              {/* Preview + Add Button */}
              <ThemedView style={styles.addCatFooter}>
                {newCatName.trim().length > 0 && (
                  <ThemedView
                    style={[styles.previewBadge, { backgroundColor: `${selectedColor}15`, borderColor: selectedColor, borderWidth: 1 }]}
                  >
                    <SymbolView name={selectedSymbol as any} size={12} tintColor={selectedColor} />
                    <ThemedText type="small" style={{ color: selectedColor, fontWeight: '600' }}>
                      {newCatName.trim()}
                    </ThemedText>
                  </ThemedView>
                )}

                <Pressable
                  onPress={handleAddCategory}
                  style={({ pressed }) => [
                    styles.addButton,
                    {
                      backgroundColor: selectedColor,
                      shadowColor: selectedColor,
                      shadowOpacity: 0.25,
                      shadowOffset: { width: 0, height: 4 },
                      shadowRadius: 10,
                      elevation: 3,
                      ...Platform.select({
                        web: {
                          boxShadow: `0 6px 15px -4px ${selectedColor}50`
                        }
                      })
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <SymbolView name="plus" size={14} tintColor="#FFFFFF" />
                  <ThemedText style={styles.addButtonText}>Add Category</ThemedText>
                </Pressable>
              </ThemedView>
            </ThemedView>
          </Animated.View>

          {/* MANAGE CATEGORIES CARD */}
          <Animated.View entering={FadeInDown.delay(150)} style={styles.cardOuter}>
            <ThemedView style={[styles.card, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedText type="smallBold" style={styles.cardTitle}>
                Manage Categories ({categories.length})
              </ThemedText>

              <ThemedView style={styles.categoryList}>
                {categories.map((cat) => (
                  <ThemedView
                    key={cat.id}
                    type="backgroundSelected"
                    style={[styles.categoryRow, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}
                  >
                    <ThemedView style={[styles.catColorDot, { backgroundColor: cat.color }]} />
                    <SymbolView name={cat.symbol as any} size={14} tintColor={cat.color} />
                    <ThemedText type="smallBold" style={styles.catName}>{cat.name}</ThemedText>
                    <ThemedView style={[styles.catTaskCount, { backgroundColor: theme.backgroundElement }]}>
                      <ThemedText type="code" style={{ fontSize: 10, color: cat.color, fontWeight: '700' }}>
                        {tasks.filter((t) => t.category === cat.id).length} tasks
                      </ThemedText>
                    </ThemedView>
                    <Pressable
                      onPress={() => handleDeleteCategory(cat.id, cat.name)}
                      style={({ pressed }) => [styles.deleteCatBtn, pressed && styles.pressed]}
                    >
                      <SymbolView name="trash" size={14} tintColor="#EF4444" />
                    </Pressable>
                  </ThemedView>
                ))}
              </ThemedView>
            </ThemedView>
          </Animated.View>

          {/* DANGER ZONE CARD */}
          <Animated.View entering={FadeInDown.delay(200)} style={[styles.cardOuter, styles.lastCard]}>
            <ThemedView style={[styles.card, { borderColor: '#EF444430', borderWidth: 1 }]}>
              <ThemedText type="smallBold" style={{ fontSize: 15, color: '#EF4444' }}>Danger Zone</ThemedText>
              <ThemedText type="small" themeColor="textSecondary">
                Permanently deletes all tasks, categories, focus sessions, and resets your profile.
              </ThemedText>
              <Pressable
                onPress={handleResetData}
                style={({ pressed }) => [
                  styles.resetButton,
                  {
                    backgroundColor: 'rgba(239, 68, 68, 0.05)',
                  },
                  pressed && styles.pressed,
                ]}
              >
                <SymbolView name="exclamationmark.triangle.fill" size={14} tintColor="#EF4444" />
                <ThemedText style={styles.resetButtonText}>Hard Reset All Data</ThemedText>
              </Pressable>
            </ThemedView>
          </Animated.View>

        </ThemedView>
      </ScrollView>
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

  // Header
  sectionHeader: { paddingVertical: Spacing.two },
  headerSubtitle: { fontSize: 14, marginTop: Spacing.one },

  // Cards
  cardOuter: { alignSelf: 'stretch' },
  lastCard: { marginBottom: Spacing.four },
  card: {
    borderRadius: 20,
    padding: Spacing.four,
    gap: Spacing.three,
  },
  cardTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  cardTitle: { fontSize: 15 },

  // Stats
  statsRow: { flexDirection: 'row', gap: Spacing.two },
  statBox: {
    flex: 1,
    borderRadius: 12,
    padding: Spacing.two,
    alignItems: 'center',
    gap: 2,
  },
  statNumber: { fontSize: 18, fontWeight: '800' },

  // Profile
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    borderRadius: 14,
    padding: Spacing.three,
  },
  profileAvatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarEmoji: { fontSize: 22 },
  profileInfo: { flex: 1, gap: 2 },
  profileName: { fontSize: 15 },
  profileLevel: { fontSize: 11, textTransform: 'uppercase' },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: 10,
  },
  nameInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: Spacing.three,
    fontSize: 14,
    fontWeight: '500',
  },

  // Category Builder
  subLabel: { fontSize: 11, marginTop: Spacing.one },
  paletteRow: { gap: Spacing.two, paddingVertical: Spacing.one },
  colorSwatch: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorSwatchSelected: {
    borderWidth: 2,
    borderColor: '#FFFFFF',
    transform: [{ scale: 1.15 }],
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 2 },
    shadowRadius: 4,
    elevation: 3,
  },
  symbolSwatch: {
    width: 34,
    height: 34,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  addCatFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    flexWrap: 'wrap',
  },
  previewBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.one,
    paddingHorizontal: Spacing.two,
    borderRadius: 12,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: 14,
    marginLeft: 'auto',
  },
  addButtonText: {
    color: '#FFFFFF',
    fontWeight: '700',
    fontSize: 14,
  },

  // Category List
  categoryList: { gap: Spacing.two },
  categoryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 12,
    padding: Spacing.two,
  },
  catColorDot: { width: 8, height: 8, borderRadius: 4 },
  catName: { flex: 1, fontSize: 14 },
  catTaskCount: {
    paddingVertical: 2,
    paddingHorizontal: Spacing.two,
    borderRadius: 8,
    backgroundColor: '#00000008',
  },
  deleteCatBtn: { padding: Spacing.one },

  // Danger Zone
  resetButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 14,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  resetButtonText: {
    color: '#EF4444',
    fontWeight: '700',
    fontSize: 14,
  },
});