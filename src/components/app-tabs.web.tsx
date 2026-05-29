import {
  Tabs,
  TabList,
  TabTrigger,
  TabSlot,
  TabTriggerSlotProps,
  TabListProps,
} from 'expo-router/ui';
import { SymbolView } from 'expo-symbols';
import { Pressable, useColorScheme, View, StyleSheet, Platform } from 'react-native';

import { ExternalLink } from './external-link';
import { ThemedText } from './themed-text';
import { ThemedView } from './themed-view';

import { Colors, MaxContentWidth, Spacing } from '@/constants/theme';

export default function AppTabs() {
  return (
    <Tabs>
      <TabSlot style={{ height: '100%' }} />
      <TabList asChild>
        <CustomTabList>
          <TabTrigger name="index" href="/" asChild>
            <TabButton icon="checkmark.circle">Tasks</TabButton>
          </TabTrigger>
          <TabTrigger name="focus" href="/focus" asChild>
            <TabButton icon="timer">Focus</TabButton>
          </TabTrigger>
          <TabTrigger name="settings" href="/settings" asChild>
            <TabButton icon="gearshape">Settings</TabButton>
          </TabTrigger>
        </CustomTabList>
      </TabList>
    </Tabs>
  );
}

export function TabButton({ children, isFocused, icon, ...props }: TabTriggerSlotProps & { icon?: string }) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const buttonStyle = {
    backgroundColor: isFocused 
      ? (scheme === 'dark' ? 'rgba(60, 135, 247, 0.15)' : 'rgba(60, 135, 247, 0.08)')
      : 'transparent',
    borderWidth: 1,
    borderColor: isFocused
      ? (scheme === 'dark' ? 'rgba(60, 135, 247, 0.3)' : 'rgba(60, 135, 247, 0.15)')
      : 'transparent',
  };

  return (
    <Pressable {...props} style={({ pressed }) => pressed && styles.pressed}>
      <ThemedView
        style={[
          styles.tabButtonView,
          buttonStyle,
          { flexDirection: 'row', alignItems: 'center', gap: Spacing.one }
        ]}>
        {icon && (
          <SymbolView
            name={{ 
              ios: icon === 'checkmark.circle' ? 'checkmark.circle' : icon === 'timer' ? 'timer' : 'gearshape', 
              android: icon === 'checkmark.circle' ? 'check_circle' : icon === 'timer' ? 'timer' : 'settings',
              web: icon === 'checkmark.circle' ? 'check_circle' : icon === 'timer' ? 'timer' : 'settings' 
            }}
            size={14}
            tintColor={isFocused ? '#3C87F7' : colors.textSecondary}
          />
        )}
        <ThemedText
          type="smallBold"
          style={{ color: isFocused ? '#3C87F7' : colors.textSecondary }}
        >
          {children}
        </ThemedText>
      </ThemedView>
    </Pressable>
  );
}

export function CustomTabList(props: TabListProps) {
  const scheme = useColorScheme();
  const colors = Colors[scheme === 'unspecified' ? 'light' : scheme];

  const glassStyle = {
    backgroundColor: scheme === 'dark' ? 'rgba(17, 22, 37, 0.75)' : 'rgba(255, 255, 255, 0.85)',
    borderColor: scheme === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(15, 23, 42, 0.06)',
    borderWidth: 1,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: scheme === 'dark' 
          ? '0 12px 40px -10px rgba(0,0,0,0.6), inset 0 1px 0 0 rgba(255,255,255,0.05)' 
          : '0 12px 40px -10px rgba(15,23,42,0.05), inset 0 1px 0 0 rgba(255,255,255,0.8)',
      },
      default: {
        shadowColor: '#000000',
        shadowOpacity: 0.08,
        shadowOffset: { width: 0, height: 6 },
        shadowRadius: 16,
        elevation: 4,
      }
    })
  };

  return (
    <View {...props} style={styles.tabListContainer}>
      <ThemedView style={[styles.innerContainer, glassStyle]}>
        <ThemedText style={styles.brandText}>
          FocusFlow
        </ThemedText>

        {props.children}

        <ExternalLink href="https://docs.expo.dev" asChild>
          <Pressable style={styles.externalPressable}>
            <ThemedText type="smallBold" themeColor="textSecondary">Docs</ThemedText>
            <SymbolView
              tintColor={colors.textSecondary}
              name={{ ios: 'arrow.up.right.square', web: 'link' }}
              size={12}
            />
          </Pressable>
        </ExternalLink>
      </ThemedView>
    </View>
  );
}

const styles = StyleSheet.create({
  tabListContainer: {
    position: 'absolute',
    width: '100%',
    padding: Spacing.three,
    justifyContent: 'center',
    alignItems: 'center',
    flexDirection: 'row',
  },
  innerContainer: {
    paddingVertical: Spacing.two + 4,
    paddingHorizontal: Spacing.five,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    flexGrow: 1,
    gap: Spacing.two,
    maxWidth: MaxContentWidth,
  },
  brandText: {
    marginRight: 'auto',
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.5,
    color: '#3C87F7',
  },
  pressed: {
    opacity: 0.7,
  },
  tabButtonView: {
    paddingVertical: Spacing.one + 2,
    paddingHorizontal: Spacing.three + 2,
    borderRadius: 14,
  },
  externalPressable: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: Spacing.one,
    marginLeft: Spacing.three,
  },
});
