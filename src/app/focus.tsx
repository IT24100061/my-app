import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SymbolView } from 'expo-symbols';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withTiming,
  withSequence,
  Easing,
  FadeInDown,
  runOnJS,
} from 'react-native-reanimated';

import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { BottomTabInset, MaxContentWidth, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useTasks } from '@/hooks/use-tasks';

type TimerMode = 'work' | 'short_break' | 'long_break';

const TIMER_CONFIGS = {
  work: { duration: 25 * 60, label: 'Work Session', color: '#FF5E7E' },
  short_break: { duration: 5 * 60, label: 'Short Break', color: '#10B981' },
  long_break: { duration: 15 * 60, label: 'Long Break', color: '#3B82F6' },
} as const;

export default function FocusZoneScreen() {
  const safeAreaInsets = useSafeAreaInsets();
  const insets = {
    ...safeAreaInsets,
    bottom: safeAreaInsets.bottom + BottomTabInset + Spacing.three,
  };
  const theme = useTheme();
  const { addFocusSession } = useTasks();

  // TIMER STATES
  const [timerMode, setTimerMode] = useState<TimerMode>('work');
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const timerIntervalRef = useRef<any>(null);

  // AMBIENT NOISE
  const [activeSound, setActiveSound] = useState<string | null>(null);

  // BREATHING COACH STATES
  const [breathingStep, setBreathingStep] = useState<'idle' | 'inhale' | 'hold' | 'exhale'>('idle');
  const [breathingText, setBreathingText] = useState('Tap Coach to start breathing exercises');
  const breathingScale = useSharedValue(1);

  // Animation values for equalizers
  const eqBar1 = useSharedValue(1);
  const eqBar2 = useSharedValue(1);
  const eqBar3 = useSharedValue(1);
  const eqBar4 = useSharedValue(1);

  // Pomodoro pulse
  const timerPulseScale = useSharedValue(1);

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

  const handleSwitchMode = useCallback((mode: TimerMode) => {
    setIsRunning(false);
    if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    setTimerMode(mode);
    setTimeLeft(TIMER_CONFIGS[mode].duration);
    timerPulseScale.value = 1;
  }, [timerPulseScale]);

  useEffect(() => {
    if (isRunning) {
      timerPulseScale.value = withRepeat(
        withSequence(
          withTiming(1.05, { duration: 1000, easing: Easing.ease }),
          withTiming(1.0, { duration: 1000, easing: Easing.ease })
        ),
        -1,
        false
      );

      timerIntervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            setIsRunning(false);
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);

            addFocusSession({
              duration: Math.round(TIMER_CONFIGS[timerMode].duration / 60),
              type: timerMode,
            });

            Alert.alert(
              'Session Finished!',
              `${TIMER_CONFIGS[timerMode].label} is complete. You have leveled up your concentration! 🏆`,
              [{ text: 'Great Job!' }]
            );

            const nextMode = timerMode === 'work' ? 'short_break' : 'work';
            handleSwitchMode(nextMode);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      timerPulseScale.value = withTiming(1.0, { duration: 500 });
    }

    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRunning, timerMode, addFocusSession, handleSwitchMode, timerPulseScale]);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleToggleTimer = () => setIsRunning((prev) => !prev);

  const handleResetTimer = () => {
    setIsRunning(false);
    setTimeLeft(TIMER_CONFIGS[timerMode].duration);
  };

  useEffect(() => {
    if (activeSound) {
      eqBar1.value = withRepeat(withTiming(3, { duration: 400, easing: Easing.bounce }), -1, true);
      eqBar2.value = withRepeat(withTiming(2.5, { duration: 300, easing: Easing.bounce }), -1, true);
      eqBar3.value = withRepeat(withTiming(3.5, { duration: 500, easing: Easing.bounce }), -1, true);
      eqBar4.value = withRepeat(withTiming(2, { duration: 350, easing: Easing.bounce }), -1, true);
    } else {
      eqBar1.value = withTiming(1, { duration: 300 });
      eqBar2.value = withTiming(1, { duration: 300 });
      eqBar3.value = withTiming(1, { duration: 300 });
      eqBar4.value = withTiming(1, { duration: 300 });
    }
  }, [activeSound, eqBar1, eqBar2, eqBar3, eqBar4]);

  const toggleSound = (soundId: string) => {
    setActiveSound((prev) => (prev === soundId ? null : soundId));
  };

  // Breathing — use runOnJS to safely call JS from Reanimated callbacks
  const startHoldPhase = useCallback(() => {
    setBreathingStep('hold');
    setBreathingText('Hold...');
  }, []);

  const startExhalePhase = useCallback(() => {
    setBreathingStep('exhale');
    setBreathingText('Exhale Slowly...');
  }, []);

  const endBreathingCycle = useCallback(() => {
    setBreathingStep('idle');
    setBreathingText('Wonderful. Tap again to continue.');
  }, []);

  const runBreathingCycle = useCallback(() => {
    if (breathingStep !== 'idle') return;

    setBreathingStep('inhale');
    setBreathingText('Inhale Deeply...');

    breathingScale.value = withTiming(
      1.6,
      { duration: 4000, easing: Easing.inOut(Easing.ease) },
      (finished) => {
        if (finished) {
          runOnJS(startHoldPhase)();
          breathingScale.value = withTiming(
            1.6,
            { duration: 2000 },
            (held) => {
              if (held) {
                runOnJS(startExhalePhase)();
                breathingScale.value = withTiming(
                  1.0,
                  { duration: 4000, easing: Easing.inOut(Easing.ease) },
                  (done) => {
                    if (done) {
                      runOnJS(endBreathingCycle)();
                    }
                  }
                );
              }
            }
          );
        }
      }
    );
  }, [breathingStep, breathingScale, startHoldPhase, startExhalePhase, endBreathingCycle]);

  // Animated styles
  const animatedTimerPulse = useAnimatedStyle(() => ({
    transform: [{ scale: timerPulseScale.value }],
  }));

  const animatedBreathingCircle = useAnimatedStyle(() => ({
    transform: [{ scale: breathingScale.value }],
  }));

  const animatedEq1 = useAnimatedStyle(() => ({ transform: [{ scaleY: eqBar1.value }] }));
  const animatedEq2 = useAnimatedStyle(() => ({ transform: [{ scaleY: eqBar2.value }] }));
  const animatedEq3 = useAnimatedStyle(() => ({ transform: [{ scaleY: eqBar3.value }] }));
  const animatedEq4 = useAnimatedStyle(() => ({ transform: [{ scaleY: eqBar4.value }] }));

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
            <ThemedText type="subtitle">Focus Zone</ThemedText>
            <ThemedText themeColor="textSecondary" style={styles.headerSubtitle}>
              Boost your cognitive endurance and stay locked in.
            </ThemedText>
          </ThemedView>

          {/* POMODORO TIMER */}
          <Animated.View entering={FadeInDown} style={styles.timerCardOuter}>
            <ThemedView style={[styles.timerCard, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>

              {/* Mode Selector */}
              <ThemedView style={styles.timerModeSelector}>
                {(['work', 'short_break', 'long_break'] as const).map((mode) => {
                  const isSelected = timerMode === mode;
                  const btnColor = TIMER_CONFIGS[mode].color;
                  return (
                    <Pressable
                      key={mode}
                      onPress={() => handleSwitchMode(mode)}
                      style={({ pressed }) => [
                        styles.timerModeOption,
                        isSelected && { backgroundColor: `${btnColor}15`, borderColor: btnColor, borderWidth: 1 },
                        pressed && styles.pressed,
                      ]}
                    >
                      <ThemedText
                        type="smallBold"
                        style={{ color: isSelected ? btnColor : theme.textSecondary, textTransform: 'capitalize' }}
                      >
                        {mode.replace('_', ' ')}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ThemedView>

              {/* Timer Circle */}
              <ThemedView style={styles.timerVisualContainer}>
                <Animated.View
                  style={[
                    styles.timerCircleOuter,
                    {
                      borderColor: `${TIMER_CONFIGS[timerMode].color}40`,
                      backgroundColor: theme.backgroundElement,
                      shadowColor: TIMER_CONFIGS[timerMode].color,
                      shadowOpacity: isRunning ? 0.35 : 0.1,
                      shadowOffset: { width: 0, height: 8 },
                      shadowRadius: isRunning ? 24 : 12,
                      elevation: isRunning ? 6 : 3,
                      ...Platform.select({
                        web: {
                          boxShadow: isRunning
                            ? `0 16px 40px -10px ${TIMER_CONFIGS[timerMode].color}50, inset 0 1px 0 rgba(255,255,255,0.05)`
                            : `0 8px 24px -10px ${TIMER_CONFIGS[timerMode].color}20`,
                        }
                      })
                    },
                    animatedTimerPulse,
                  ]}
                >
                  <ThemedView type="backgroundElement" style={styles.timerCircleInner}>
                    <ThemedText style={styles.timerDigits}>{formatTime(timeLeft)}</ThemedText>
                    <ThemedText type="code" style={{ fontSize: 10, color: TIMER_CONFIGS[timerMode].color, fontWeight: '700' }}>
                      {TIMER_CONFIGS[timerMode].label.toUpperCase()}
                    </ThemedText>
                  </ThemedView>
                </Animated.View>
              </ThemedView>

              {/* Controls */}
              <ThemedView style={styles.timerControlRow}>
                <Pressable
                  onPress={handleResetTimer}
                  style={({ pressed }) => [styles.timerActionCircleSmall, pressed && styles.pressed]}
                >
                  <SymbolView name="arrow.clockwise" size={18} tintColor={theme.text} />
                </Pressable>

                <Pressable
                  onPress={handleToggleTimer}
                  style={({ pressed }) => [
                    styles.timerActionCircleLarge,
                    {
                      backgroundColor: TIMER_CONFIGS[timerMode].color,
                      shadowColor: TIMER_CONFIGS[timerMode].color,
                      shadowOpacity: 0.3,
                      shadowOffset: { width: 0, height: 4 },
                      shadowRadius: 10,
                      elevation: 4,
                      ...Platform.select({
                        web: {
                          boxShadow: `0 8px 20px -4px ${TIMER_CONFIGS[timerMode].color}60`,
                        }
                      })
                    },
                    pressed && styles.pressed,
                  ]}
                >
                  <SymbolView
                    name={isRunning ? 'pause.fill' : 'play.fill'}
                    size={24}
                    tintColor="#FFFFFF"
                  />
                </Pressable>

                <Pressable
                  onPress={() => handleSwitchMode(timerMode === 'work' ? 'short_break' : 'work')}
                  style={({ pressed }) => [styles.timerActionCircleSmall, pressed && styles.pressed]}
                >
                  <SymbolView name="forward.end.fill" size={18} tintColor={theme.text} />
                </Pressable>
              </ThemedView>

            </ThemedView>
          </Animated.View>

          {/* BREATHING COACH */}
          <Animated.View entering={FadeInDown.delay(100)} style={styles.breathCardOuter}>
            <ThemedView style={[styles.breathCard, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>
              <ThemedText type="smallBold" style={styles.sectionHeading}>Breathing Coach</ThemedText>

              <ThemedView style={styles.breathingZone}>
                <Pressable onPress={runBreathingCycle} disabled={breathingStep !== 'idle'} style={styles.breathingPressable}>
                  {/* Outer concentric wave 2 */}
                  <Animated.View
                    style={[
                      styles.breathingRingOuter,
                      {
                        backgroundColor:
                          breathingStep === 'inhale' ? '#60A5FA08' :
                            breathingStep === 'hold' ? '#FBBF2408' :
                              breathingStep === 'exhale' ? '#34D39908' : 'rgba(167, 139, 250, 0.04)',
                        transform: [{ scale: breathingScale.value * 1.3 }],
                      },
                    ]}
                  />
                  {/* Outer concentric wave 1 */}
                  <Animated.View
                    style={[
                      styles.breathingRingMiddle,
                      {
                        backgroundColor:
                          breathingStep === 'inhale' ? '#60A5FA18' :
                            breathingStep === 'hold' ? '#FBBF2418' :
                              breathingStep === 'exhale' ? '#34D39918' : 'rgba(167, 139, 250, 0.08)',
                        transform: [{ scale: breathingScale.value * 1.15 }],
                      },
                    ]}
                  />
                  {/* Core circle */}
                  <Animated.View
                    style={[
                      styles.breathingCircle,
                      {
                        backgroundColor:
                          breathingStep === 'inhale' ? '#60A5FA35' :
                            breathingStep === 'hold' ? '#FBBF2435' :
                              breathingStep === 'exhale' ? '#34D39935' : 'rgba(167, 139, 250, 0.15)',
                      },
                      animatedBreathingCircle,
                    ]}
                  >
                    <ThemedView type="backgroundElement" style={styles.breathingCircleCore}>
                      <SymbolView
                        name="wind"
                        size={20}
                        tintColor={
                          breathingStep === 'inhale' ? '#3B82F6' :
                            breathingStep === 'hold' ? '#F59E0B' :
                              breathingStep === 'exhale' ? '#10B981' : '#8B5CF6'
                        }
                      />
                    </ThemedView>
                  </Animated.View>
                </Pressable>
              </ThemedView>

              <ThemedText type="smallBold" style={styles.breathingInstructionText}>
                {breathingText}
              </ThemedText>
            </ThemedView>
          </Animated.View>

          {/* AMBIENT SOUNDS */}
          <Animated.View entering={FadeInDown.delay(200)} style={styles.noiseCardOuter}>
            <ThemedView style={[styles.noiseCard, { borderColor: theme.backgroundSelected, borderWidth: 1 }]}>

              <ThemedView style={styles.soundHeaderRow}>
                <ThemedView>
                  <ThemedText type="smallBold" style={styles.sectionHeading}>Ambient Sounds</ThemedText>
                  <ThemedText type="small" themeColor="textSecondary">
                    Synthesize background noise filters
                  </ThemedText>
                </ThemedView>

                {activeSound && (
                  <ThemedView style={styles.equalizerContainer}>
                    <Animated.View style={[styles.eqBar, animatedEq1]} />
                    <Animated.View style={[styles.eqBar, animatedEq2]} />
                    <Animated.View style={[styles.eqBar, animatedEq3]} />
                    <Animated.View style={[styles.eqBar, animatedEq4]} />
                  </ThemedView>
                )}
              </ThemedView>

              <ThemedView style={styles.soundGrid}>
                {[
                  { id: 'rain', name: 'Rainfall', icon: 'cloud.rain.fill', color: '#60A5FA' },
                  { id: 'forest', name: 'Forest Birds', icon: 'leaf.fill', color: '#34D399' },
                  { id: 'ocean', name: 'Waves', icon: 'waveform.path.ecg', color: '#2563EB' },
                  { id: 'white', name: 'Cafe Noise', icon: 'mug.fill', color: '#F59E0B' },
                ].map((sound) => {
                  const isCurrent = activeSound === sound.id;
                  const activeSoundStyle = isCurrent ? {
                    borderColor: sound.color,
                    backgroundColor: `${sound.color}15`,
                    shadowColor: sound.color,
                    shadowOpacity: 0.15,
                    shadowOffset: { width: 0, height: 4 },
                    shadowRadius: 8,
                    elevation: 3,
                    ...Platform.select({
                      web: {
                        boxShadow: `0 8px 20px -6px ${sound.color}40`,
                      }
                    })
                  } : {
                    borderColor: 'transparent',
                    backgroundColor: theme.backgroundSelected,
                  };

                  return (
                    <Pressable
                      key={sound.id}
                      onPress={() => toggleSound(sound.id)}
                      style={({ pressed }) => [
                        styles.soundOptionButton,
                        activeSoundStyle,
                        { borderWidth: 1 },
                        pressed && styles.pressed,
                      ]}
                    >
                      <SymbolView
                        name={sound.icon as any}
                        size={18}
                        tintColor={isCurrent ? sound.color : theme.textSecondary}
                      />
                      <ThemedText
                        type="smallBold"
                        style={[styles.soundText, { color: isCurrent ? sound.color : theme.text }]}
                      >
                        {sound.name}
                      </ThemedText>
                    </Pressable>
                  );
                })}
              </ThemedView>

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
  scrollView: {
    flex: 1,
  },
  contentContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  innerWrapper: {
    maxWidth: MaxContentWidth,
    flexGrow: 1,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.three,
    paddingBottom: Spacing.six,
    gap: Spacing.four,
  },
  pressed: {
    opacity: 0.7,
  },

  // Headers
  sectionHeader: {
    paddingVertical: Spacing.three,
  },
  headerSubtitle: {
    fontSize: 14,
    marginTop: Spacing.one,
    fontWeight: '500',
  },

  // Timer Card
  timerCardOuter: {
    alignSelf: 'stretch',
  },
  timerCard: {
    borderRadius: 32,
    padding: Spacing.five,
    alignItems: 'center',
    gap: Spacing.five,
    shadowColor: '#000000',
    shadowOpacity: 0.04,
    shadowOffset: { width: 0, height: 8 },
    shadowRadius: 20,
    elevation: 3,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 20px 40px -15px rgba(0,0,0,0.06), inset 0 1px 0 0 rgba(255,255,255,0.05)',
      }
    })
  },
  timerModeSelector: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0,0,0,0.03)',
    borderRadius: 20,
    padding: 6,
    alignSelf: 'stretch',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 2px 4px 0 rgba(0,0,0,0.04)',
      }
    })
  },
  timerModeOption: {
    flex: 1,
    paddingVertical: Spacing.two + 2,
    borderRadius: 14,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  timerVisualContainer: {
    paddingVertical: Spacing.four,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCircleOuter: {
    width: 240,
    height: 240,
    borderRadius: 120,
    borderWidth: 1.5,
    padding: Spacing.two,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerCircleInner: {
    width: 220,
    height: 220,
    borderRadius: 110,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 0 20px 0 rgba(0,0,0,0.02)',
      }
    })
  },
  timerDigits: {
    fontSize: 54,
    fontWeight: '900',
    letterSpacing: -1.5,
    fontVariant: ['tabular-nums'],
  },
  timerControlRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.five,
  },
  timerActionCircleSmall: {
    width: 48,
    height: 48,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(224, 225, 230, 0.15)',
    backgroundColor: 'rgba(0,0,0,0.02)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  timerActionCircleLarge: {
    width: 76,
    height: 76,
    borderRadius: 38,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
  },

  // Breathing Coach
  breathCardOuter: {
    alignSelf: 'stretch',
  },
  breathCard: {
    borderRadius: 28,
    padding: Spacing.four + 2,
    gap: Spacing.four,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05), inset 0 1px 0 0 rgba(255,255,255,0.05)',
      }
    })
  },
  sectionHeading: {
    fontSize: 16,
    fontWeight: '700',
  },
  breathingZone: {
    height: 180,
    alignItems: 'center',
    justifyContent: 'center',
  },
  breathingPressable: {
    width: 160,
    height: 160,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  breathingRingOuter: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  breathingRingMiddle: {
    position: 'absolute',
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  breathingCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    zIndex: 2,
    elevation: 4,
    ...Platform.select({
      web: {
        boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)',
      }
    })
  },
  breathingCircleCore: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
    ...Platform.select({
      web: {
        boxShadow: 'inset 0 1px 0 0 rgba(255,255,255,0.15)',
      }
    })
  },
  breathingInstructionText: {
    textAlign: 'center',
    fontSize: 14,
    fontWeight: '600',
    letterSpacing: -0.2,
    lineHeight: 20,
  },

  // Ambient Sounds
  noiseCardOuter: {
    alignSelf: 'stretch',
    marginBottom: Spacing.four,
  },
  noiseCard: {
    borderRadius: 28,
    padding: Spacing.four + 2,
    gap: Spacing.four,
    ...Platform.select({
      web: {
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        boxShadow: '0 20px 40px -15px rgba(0,0,0,0.05), inset 0 1px 0 0 rgba(255,255,255,0.05)',
      }
    })
  },
  soundHeaderRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  equalizerContainer: {
    flexDirection: 'row',
    height: 20,
    alignItems: 'center',
    gap: 3,
  },
  eqBar: {
    width: 3,
    height: 8,
    borderRadius: 1.5,
    backgroundColor: '#3C87F7',
  },
  soundGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.two,
  },
  soundOptionButton: {
    flexGrow: 1,
    flexBasis: '45%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: Spacing.three + 2,
    paddingHorizontal: Spacing.four,
    borderRadius: 18,
    gap: Spacing.three,
  },
  soundText: {
    fontSize: 14,
    fontWeight: '600',
  },
});