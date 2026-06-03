import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React, { useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useColors } from "@/hooks/useColors";
import { Exercicio, TreinoExercicio } from "@/context/WorkoutContext";

interface Props {
  exercicio: Exercicio;
  treinoEx: TreinoExercicio;
  seriesFeitas: boolean[];
  onMarcarSerie: (index: number, feita: boolean) => void;
  onTimerPress: () => void;
  onCargaChange?: (carga: string) => void;
  cargaOverride?: string;
}

export function ExercicioCard({
  exercicio,
  treinoEx,
  seriesFeitas,
  onMarcarSerie,
  onTimerPress,
  onCargaChange,
  cargaOverride,
}: Props) {
  const colors = useColors();
  const [editandoCarga, setEditandoCarga] = useState(false);
  const [cargaLocal, setCargaLocal] = useState(cargaOverride ?? treinoEx.carga);

  const totalSeries = treinoEx.series;
  const seriesCompletas = seriesFeitas.filter(Boolean).length;
  const completo = seriesCompletas === totalSeries;

  const handleSeriePress = (index: number) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onMarcarSerie(index, !seriesFeitas[index]);
    if (!seriesFeitas[index] && index === seriesCompletas) {
      onTimerPress();
    }
  };

  const handleCargaSalvar = () => {
    setEditandoCarga(false);
    onCargaChange?.(cargaLocal);
  };

  const s = styles(colors);

  return (
    <View style={[s.card, completo && s.cardCompleto]}>
      <View style={s.headerRow}>
        <View style={s.headerLeft}>
          <Text style={s.nome}>{exercicio.nome}</Text>
          <Text style={s.grupo}>{exercicio.grupoMuscular.toUpperCase()}</Text>
        </View>
        <View style={[s.statusBadge, completo && s.statusBadgeCompleto]}>
          {completo ? (
            <Ionicons name="checkmark" size={16} color={colors.accentForeground} />
          ) : (
            <Text style={s.statusText}>
              {seriesCompletas}/{totalSeries}
            </Text>
          )}
        </View>
      </View>

      <View style={s.infoRow}>
        <View style={s.infoItem}>
          <Text style={s.infoLabel}>Séries</Text>
          <Text style={s.infoValue}>{treinoEx.series}</Text>
        </View>
        <View style={s.infoItem}>
          <Text style={s.infoLabel}>Reps</Text>
          <Text style={s.infoValue}>{treinoEx.repeticoes}</Text>
        </View>
        <View style={s.infoItem}>
          <Text style={s.infoLabel}>Carga</Text>
          {editandoCarga ? (
            <View style={s.cargaInputRow}>
              <TextInput
                style={s.cargaInput}
                value={cargaLocal}
                onChangeText={setCargaLocal}
                onBlur={handleCargaSalvar}
                onSubmitEditing={handleCargaSalvar}
                autoFocus
                selectTextOnFocus
                returnKeyType="done"
                placeholderTextColor={colors.mutedForeground}
              />
            </View>
          ) : (
            <TouchableOpacity onPress={() => setEditandoCarga(true)} style={s.cargaRow}>
              <Text style={s.infoValue}>{cargaLocal}</Text>
              <Ionicons name="pencil" size={10} color={colors.mutedForeground} style={s.editIcon} />
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={s.seriesRow}>
        {Array.from({ length: totalSeries }).map((_, i) => (
          <Pressable
            key={i}
            style={({ pressed }) => [
              s.serieBall,
              seriesFeitas[i] && s.serieBallFeita,
              pressed && s.serieBallPressed,
            ]}
            onPress={() => handleSeriePress(i)}
          >
            {seriesFeitas[i] ? (
              <Ionicons name="checkmark" size={14} color={colors.accentForeground} />
            ) : (
              <Text style={s.serieNum}>{i + 1}</Text>
            )}
          </Pressable>
        ))}
        <TouchableOpacity style={s.timerBtn} onPress={onTimerPress}>
          <Ionicons name="timer-outline" size={18} color={colors.primary} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>) =>
  StyleSheet.create({
    card: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    cardCompleto: {
      borderColor: colors.accent,
      borderWidth: 1.5,
    },
    headerRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    headerLeft: {
      flex: 1,
    },
    nome: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 2,
    },
    grupo: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
      letterSpacing: 0.8,
    },
    statusBadge: {
      width: 32,
      height: 32,
      borderRadius: 16,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    statusBadgeCompleto: {
      backgroundColor: colors.accent,
    },
    statusText: {
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    infoRow: {
      flexDirection: "row",
      gap: 24,
      marginBottom: 14,
    },
    infoItem: {
      alignItems: "flex-start",
    },
    infoLabel: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginBottom: 2,
    },
    infoValue: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    cargaRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
    },
    editIcon: {
      marginTop: 2,
    },
    cargaInputRow: {
      flexDirection: "row",
      alignItems: "center",
    },
    cargaInput: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      borderBottomWidth: 1,
      borderBottomColor: colors.primary,
      minWidth: 50,
      paddingVertical: 0,
    },
    seriesRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    serieBall: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.muted,
      borderWidth: 1.5,
      borderColor: colors.border,
      alignItems: "center",
      justifyContent: "center",
    },
    serieBallFeita: {
      backgroundColor: colors.accent,
      borderColor: colors.accent,
    },
    serieBallPressed: {
      opacity: 0.7,
      transform: [{ scale: 0.95 }],
    },
    serieNum: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    timerBtn: {
      marginLeft: "auto" as any,
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
  });
