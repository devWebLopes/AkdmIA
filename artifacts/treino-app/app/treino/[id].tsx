import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ExercicioCard } from "@/components/ExercicioCard";
import { RestTimerModal } from "@/components/RestTimerModal";
import { useWorkout } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

export default function SessaoScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const {
    treinos,
    sessaoAtiva,
    exercicios,
    iniciarSessao,
    marcarSerie,
    finalizarTreino,
    cancelarSessao,
    getExercicioById,
    updateCargaExercicioSessao,
  } = useWorkout();

  const [timerVisible, setTimerVisible] = useState(false);

  const treino = treinos.find((t) => t.id === id);

  if (!treino) {
    return (
      <View style={[s(colors, insets).center]}>
        <Text style={{ color: colors.mutedForeground }}>Treino não encontrado</Text>
      </View>
    );
  }

  const sessaoDesteTreino = sessaoAtiva?.treinoId === id ? sessaoAtiva : null;

  if (!sessaoDesteTreino) {
    return (
      <View style={s(colors, insets).iniciarContainer}>
        <View style={s(colors, insets).iniciarCard}>
          <Ionicons name="barbell-outline" size={56} color={colors.primary} />
          <Text style={s(colors, insets).iniciarTitulo}>{treino.nome}</Text>
          <Text style={s(colors, insets).iniciarSubtitulo}>
            {treino.divisao && `Divisão ${treino.divisao} • `}
            {treino.exercicios.length} exercícios
          </Text>
          <TouchableOpacity
            style={s(colors, insets).iniciarBtn}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              iniciarSessao(treino);
            }}
          >
            <Text style={s(colors, insets).iniciarBtnText}>Iniciar Treino</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  const totalSeries = treino.exercicios.reduce((sum, te) => sum + te.series, 0);
  const seriesFeitas = Object.values(sessaoDesteTreino.seriesFeitas).flat().filter(Boolean).length;
  const progresso = totalSeries > 0 ? seriesFeitas / totalSeries : 0;

  const exerciciosCompletos = treino.exercicios.filter((te) => {
    const sf = sessaoDesteTreino.seriesFeitas[te.exercicioId] ?? [];
    return sf.length > 0 && sf.every(Boolean);
  }).length;

  const handleFinalizar = () => {
    Alert.alert(
      "Finalizar Treino",
      `Você completou ${exerciciosCompletos} de ${treino.exercicios.length} exercícios. Deseja finalizar?`,
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Finalizar",
          style: "default",
          onPress: () => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            finalizarTreino();
            router.back();
          },
        },
      ]
    );
  };

  const handleCancelar = () => {
    Alert.alert("Cancelar Treino", "Tem certeza? O progresso será perdido.", [
      { text: "Não", style: "cancel" },
      {
        text: "Cancelar Treino",
        style: "destructive",
        onPress: () => {
          cancelarSessao();
          router.back();
        },
      },
    ]);
  };

  const cargasOverride = (sessaoDesteTreino as any)._cargasOverride ?? {};
  const st = s(colors, insets);

  return (
    <View style={st.container}>
      <View style={[st.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) }]}>
        <TouchableOpacity onPress={handleCancelar} style={st.headerBtn}>
          <Ionicons name="close" size={22} color={colors.mutedForeground} />
        </TouchableOpacity>
        <View style={st.headerCenter}>
          <Text style={st.headerTitle}>{treino.nome}</Text>
          {treino.divisao ? (
            <Text style={st.headerSub}>Divisão {treino.divisao}</Text>
          ) : null}
        </View>
        <TouchableOpacity onPress={() => setTimerVisible(true)} style={st.headerBtn}>
          <Ionicons name="timer-outline" size={22} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={st.progressContainer}>
        <View style={st.progressBar}>
          <View style={[st.progressFill, { width: `${progresso * 100}%` as any }]} />
        </View>
        <Text style={st.progressText}>
          {Math.round(progresso * 100)}% • {exerciciosCompletos}/{treino.exercicios.length} exercícios
        </Text>
      </View>

      <FlatList
        data={treino.exercicios}
        keyExtractor={(te) => te.exercicioId}
        contentContainerStyle={st.list}
        scrollEnabled={treino.exercicios.length > 0}
        renderItem={({ item: te }) => {
          const ex = getExercicioById(te.exercicioId);
          if (!ex) return null;
          const sf = sessaoDesteTreino.seriesFeitas[te.exercicioId] ?? Array(te.series).fill(false);
          return (
            <ExercicioCard
              exercicio={ex}
              treinoEx={te}
              seriesFeitas={sf}
              onMarcarSerie={(i, v) => marcarSerie(te.exercicioId, i, v)}
              onTimerPress={() => setTimerVisible(true)}
              onCargaChange={(c) => updateCargaExercicioSessao(te.exercicioId, c)}
              cargaOverride={cargasOverride[te.exercicioId]}
            />
          );
        }}
        ListEmptyComponent={
          <View style={st.empty}>
            <Ionicons name="barbell-outline" size={40} color={colors.mutedForeground} />
            <Text style={st.emptyText}>Nenhum exercício neste treino</Text>
          </View>
        }
      />

      <View
        style={[
          st.footer,
          { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 12 },
        ]}
      >
        <TouchableOpacity style={st.finalizarBtn} onPress={handleFinalizar}>
          <Ionicons name="checkmark-circle" size={22} color={colors.primaryForeground} />
          <Text style={st.finalizarBtnText}>Finalizar Treino</Text>
        </TouchableOpacity>
      </View>

      <RestTimerModal visible={timerVisible} onClose={() => setTimerVisible(false)} />
    </View>
  );
}

const s = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    center: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingBottom: 12,
      backgroundColor: colors.background,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerBtn: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    headerCenter: { flex: 1, alignItems: "center" },
    headerTitle: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    headerSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    progressContainer: {
      paddingHorizontal: 20,
      paddingVertical: 12,
      backgroundColor: colors.background,
    },
    progressBar: {
      height: 6,
      backgroundColor: colors.muted,
      borderRadius: 3,
      overflow: "hidden",
      marginBottom: 6,
    },
    progressFill: {
      height: "100%",
      backgroundColor: colors.primary,
      borderRadius: 3,
    },
    progressText: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "right",
    },
    list: { padding: 16, paddingBottom: 100 },
    empty: { alignItems: "center", paddingTop: 60, gap: 12 },
    emptyText: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    footer: {
      position: "absolute",
      bottom: 0,
      left: 0,
      right: 0,
      paddingHorizontal: 20,
      paddingTop: 12,
      backgroundColor: colors.background,
      borderTopWidth: 1,
      borderTopColor: colors.border,
    },
    finalizarBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.primary,
      borderRadius: 16,
      paddingVertical: 16,
    },
    finalizarBtnText: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
    iniciarContainer: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: "center",
      justifyContent: "center",
      padding: 24,
    },
    iniciarCard: {
      backgroundColor: colors.card,
      borderRadius: 24,
      padding: 40,
      alignItems: "center",
      gap: 12,
      width: "100%",
      borderWidth: 1,
      borderColor: colors.border,
    },
    iniciarTitulo: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      textAlign: "center",
      marginTop: 8,
    },
    iniciarSubtitulo: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
    },
    iniciarBtn: {
      backgroundColor: colors.primary,
      borderRadius: 16,
      paddingVertical: 16,
      paddingHorizontal: 48,
      marginTop: 16,
    },
    iniciarBtnText: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
  });
