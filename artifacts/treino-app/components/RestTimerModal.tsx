import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useColors } from "@/hooks/useColors";

interface Props {
  visible: boolean;
  onClose: () => void;
}

const OPCOES_SEGUNDOS = [30, 60, 90, 120];

export function RestTimerModal({ visible, onClose }: Props) {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const [totalSegundos, setTotalSegundos] = useState(60);
  const [restando, setRestando] = useState(60);
  const [rodando, setRodando] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const progress = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (visible) {
      setRestando(totalSegundos);
      setRodando(true);
      progress.setValue(1);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [visible, totalSegundos]);

  useEffect(() => {
    if (!visible) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setRodando(false);
      return;
    }
    if (rodando) {
      Animated.timing(progress, {
        toValue: 0,
        duration: totalSegundos * 1000,
        useNativeDriver: false,
      }).start();
      intervalRef.current = setInterval(() => {
        setRestando((prev) => {
          if (prev <= 1) {
            clearInterval(intervalRef.current!);
            setRodando(false);
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [rodando, visible]);

  const handleSelecionarTempo = (seg: number) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setTotalSegundos(seg);
    setRestando(seg);
    setRodando(false);
    progress.setValue(1);
    setTimeout(() => setRodando(true), 100);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const handleToggle = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    if (rodando) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      progress.stopAnimation();
    } else {
      Animated.timing(progress, {
        toValue: 0,
        duration: restando * 1000,
        useNativeDriver: false,
      }).start();
    }
    setRodando((r) => !r);
  };

  const handleReset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    progress.setValue(1);
    setRestando(totalSegundos);
    setRodando(true);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
  };

  const minutos = Math.floor(restando / 60);
  const segundos = restando % 60;
  const timeStr = `${minutos}:${segundos.toString().padStart(2, "0")}`;

  const circleSize = 200;
  const strokeWidth = 10;
  const radius = (circleSize - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const s = styles(colors, insets);

  return (
    <Modal
      visible={visible}
      transparent
      animationType="slide"
      onRequestClose={onClose}
    >
      <Pressable style={s.backdrop} onPress={onClose}>
        <Pressable style={s.sheet} onPress={() => {}}>
          <View style={s.handle} />
          <Text style={s.title}>Descanso</Text>

          <View style={s.timerContainer}>
            <View style={s.circleContainer}>
              <Animated.View
                style={[
                  s.progressRing,
                  {
                    borderColor: progress.interpolate({
                      inputRange: [0, 1],
                      outputRange: [colors.destructive, colors.primary],
                    }),
                    opacity: progress.interpolate({
                      inputRange: [0, 0.1, 1],
                      outputRange: [0.5, 1, 1],
                    }),
                  },
                ]}
              />
              <Text style={s.timeText}>{timeStr}</Text>
              {restando === 0 && <Text style={s.finishedText}>Pronto!</Text>}
            </View>
          </View>

          <View style={s.opcoesRow}>
            {OPCOES_SEGUNDOS.map((seg) => (
              <TouchableOpacity
                key={seg}
                style={[s.opcaoBtn, totalSegundos === seg && s.opcaoBtnAtivo]}
                onPress={() => handleSelecionarTempo(seg)}
              >
                <Text style={[s.opcaoText, totalSegundos === seg && s.opcaoTextAtivo]}>
                  {seg}s
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <View style={s.controles}>
            <TouchableOpacity style={s.ctrlBtn} onPress={handleReset}>
              <Ionicons name="refresh" size={24} color={colors.mutedForeground} />
            </TouchableOpacity>
            <TouchableOpacity style={s.playBtn} onPress={handleToggle}>
              <Ionicons
                name={rodando ? "pause" : "play"}
                size={30}
                color={colors.primaryForeground}
              />
            </TouchableOpacity>
            <TouchableOpacity style={s.ctrlBtn} onPress={onClose}>
              <Ionicons name="close" size={24} color={colors.mutedForeground} />
            </TouchableOpacity>
          </View>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { bottom: number }) =>
  StyleSheet.create({
    backdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.7)",
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingTop: 12,
      paddingHorizontal: 24,
      paddingBottom: 24 + insets.bottom,
      alignItems: "center",
    },
    handle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      marginBottom: 20,
    },
    title: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 32,
    },
    timerContainer: {
      marginBottom: 32,
    },
    circleContainer: {
      width: 180,
      height: 180,
      borderRadius: 90,
      backgroundColor: colors.surface,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 8,
      borderColor: colors.primary,
    },
    progressRing: {
      position: "absolute",
      width: 180,
      height: 180,
      borderRadius: 90,
      borderWidth: 8,
    },
    timeText: {
      fontSize: 52,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    finishedText: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.accent,
      marginTop: 4,
    },
    opcoesRow: {
      flexDirection: "row",
      gap: 10,
      marginBottom: 32,
    },
    opcaoBtn: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.muted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    opcaoBtnAtivo: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    opcaoText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    opcaoTextAtivo: {
      color: colors.primaryForeground,
    },
    controles: {
      flexDirection: "row",
      alignItems: "center",
      gap: 24,
    },
    ctrlBtn: {
      width: 48,
      height: 48,
      borderRadius: 24,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    playBtn: {
      width: 72,
      height: 72,
      borderRadius: 36,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
  });
