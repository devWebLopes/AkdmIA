import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
import React from "react";
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorkout } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { treinos, sessaoAtiva, sessoes, exercicios } = useWorkout();

  const hoje = new Date().toISOString().split("T")[0];
  const treinouHoje = sessoes.some((s) => s.data === hoje && s.completada);
  const totalTreinos = sessoes.filter((s) => s.completada).length;
  const ultimaSessao = sessoes.filter((s) => s.completada).slice(-1)[0];
  const ultimoTreino = ultimaSessao
    ? treinos.find((t) => t.id === ultimaSessao.treinoId)
    : null;

  const streak = calcStreak(sessoes.filter((s) => s.completada).map((s) => s.data));

  const st = styles(colors, insets);

  return (
    <ScrollView
      style={st.container}
      contentContainerStyle={st.content}
      showsVerticalScrollIndicator={false}
    >
      <View
        style={[
          st.headerSection,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) },
        ]}
      >
        <View>
          <Text style={st.greeting}>Olá! 💪</Text>
          <Text style={st.subtitle}>
            {treinouHoje
              ? "Ótimo trabalho hoje!"
              : "Pronto para treinar?"}
          </Text>
        </View>
        <View style={[st.streakBadge, streak > 0 && st.streakBadgeActive]}>
          <Ionicons
            name="flame"
            size={18}
            color={streak > 0 ? "#FF6B35" : colors.mutedForeground}
          />
          <Text style={[st.streakText, streak > 0 && st.streakTextActive]}>
            {streak}
          </Text>
        </View>
      </View>

      <View style={st.statsRow}>
        <View style={st.statCard}>
          <Text style={st.statNum}>{totalTreinos}</Text>
          <Text style={st.statLabel}>Treinos</Text>
        </View>
        <View style={st.statCard}>
          <Text style={st.statNum}>{streak}</Text>
          <Text style={st.statLabel}>Sequência</Text>
        </View>
        <View style={st.statCard}>
          <Text style={st.statNum}>{treinos.length}</Text>
          <Text style={st.statLabel}>Programas</Text>
        </View>
      </View>

      {sessaoAtiva && (
        <View style={st.sessaoAtivaCard}>
          <View style={st.sessaoAtivaHeader}>
            <View style={st.pulseDot} />
            <Text style={st.sessaoAtivaLabel}>Treino em Andamento</Text>
          </View>
          <Text style={st.sessaoAtivaNome}>
            {treinos.find((t) => t.id === sessaoAtiva.treinoId)?.nome ?? "Treino"}
          </Text>
          <TouchableOpacity
            style={st.retornarBtn}
            onPress={() => router.push(`/treino/${sessaoAtiva.treinoId}`)}
          >
            <Text style={st.retornarBtnText}>Retornar ao Treino</Text>
            <Ionicons name="arrow-forward" size={16} color={colors.primaryForeground} />
          </TouchableOpacity>
        </View>
      )}

      <View style={st.sectionHeader}>
        <Text style={st.sectionTitle}>Seus Treinos</Text>
        <TouchableOpacity
          onPress={() => router.push("/(tabs)/treinos")}
          style={st.verTodosBtn}
        >
          <Text style={st.verTodosText}>Ver todos</Text>
        </TouchableOpacity>
      </View>

      {treinos.length === 0 ? (
        <TouchableOpacity
          style={st.emptyCard}
          onPress={() => router.push("/treino/novo")}
        >
          <Ionicons name="add-circle-outline" size={40} color={colors.primary} />
          <Text style={st.emptyTitle}>Nenhum treino ainda</Text>
          <Text style={st.emptyText}>Toque para criar seu primeiro treino</Text>
        </TouchableOpacity>
      ) : (
        treinos.slice(0, 3).map((t) => (
          <TouchableOpacity
            key={t.id}
            style={st.treinoCard}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.push(`/treino/${t.id}`);
            }}
          >
            <View style={st.divisaoBadge}>
              <Text style={st.divisaoText}>{t.divisao}</Text>
            </View>
            <View style={st.treinoInfo}>
              <Text style={st.treinoNome}>{t.nome}</Text>
              <Text style={st.treinoSub}>
                {t.exercicios.length} exercícios
                {t.validade ? ` • Válido até ${t.validade}` : ""}
              </Text>
            </View>
            <Ionicons name="play-circle" size={30} color={colors.primary} />
          </TouchableOpacity>
        ))
      )}

      {ultimoTreino && (
        <View style={st.ultimoSection}>
          <Text style={st.sectionTitle}>Último Treino</Text>
          <View style={st.ultimoCard}>
            <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
            <View style={st.ultimoInfo}>
              <Text style={st.ultimoNome}>{ultimoTreino.nome}</Text>
              <Text style={st.ultimoData}>
                {formatarData(ultimaSessao!.data)}
                {ultimaSessao?.duracaoMinutos
                  ? ` • ${ultimaSessao.duracaoMinutos} min`
                  : ""}
              </Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
}

function calcStreak(datas: string[]): number {
  if (datas.length === 0) return 0;
  const sorted = [...new Set(datas)].sort().reverse();
  const hoje = new Date();
  let streak = 0;
  for (let i = 0; i < sorted.length; i++) {
    const diff = Math.floor(
      (hoje.getTime() - new Date(sorted[i] + "T12:00:00").getTime()) /
        (1000 * 60 * 60 * 24)
    );
    if (diff === i || diff === i + 1) streak++;
    else break;
  }
  return streak;
}

function formatarData(iso: string): string {
  const [y, m, d] = iso.split("-");
  return `${d}/${m}/${y}`;
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: { paddingHorizontal: 20, paddingBottom: insets.bottom + 100 },
    headerSection: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 24,
    },
    greeting: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    subtitle: {
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 4,
    },
    streakBadge: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.muted,
      borderRadius: 20,
      paddingHorizontal: 14,
      paddingVertical: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    streakBadgeActive: {
      backgroundColor: "#FF6B3522",
      borderColor: "#FF6B35",
    },
    streakText: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.mutedForeground,
    },
    streakTextActive: { color: "#FF6B35" },
    statsRow: {
      flexDirection: "row",
      gap: 12,
      marginBottom: 24,
    },
    statCard: {
      flex: 1,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      alignItems: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    statNum: {
      fontSize: 26,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    statLabel: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    sessaoAtivaCard: {
      backgroundColor: colors.primary + "22",
      borderRadius: 18,
      padding: 18,
      marginBottom: 24,
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    sessaoAtivaHeader: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
      marginBottom: 8,
    },
    pulseDot: {
      width: 8,
      height: 8,
      borderRadius: 4,
      backgroundColor: colors.accent,
    },
    sessaoAtivaLabel: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.accent,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    sessaoAtivaNome: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 14,
    },
    retornarBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingVertical: 12,
    },
    retornarBtnText: {
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 14,
    },
    sectionTitle: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    verTodosBtn: {},
    verTodosText: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
    },
    emptyCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 40,
      alignItems: "center",
      gap: 10,
      borderWidth: 1,
      borderColor: colors.border,
      borderStyle: "dashed",
      marginBottom: 24,
    },
    emptyTitle: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    emptyText: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
    },
    treinoCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    divisaoBadge: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.primary + "44",
    },
    divisaoText: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    treinoInfo: { flex: 1 },
    treinoNome: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    treinoSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    ultimoSection: { marginTop: 24 },
    ultimoCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginTop: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    ultimoInfo: { flex: 1 },
    ultimoNome: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    ultimoData: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
  });
