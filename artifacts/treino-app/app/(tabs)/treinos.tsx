import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router } from "expo-router";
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
import { useWorkout } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

type Tab = "treinos" | "exercicios";

export default function TreinosScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { treinos, exercicios, deleteTreino, deleteExercicio, getExercicioById } = useWorkout();
  const [activeTab, setActiveTab] = useState<Tab>("treinos");

  const st = styles(colors, insets);

  return (
    <View style={st.container}>
      <View
        style={[
          st.header,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) },
        ]}
      >
        <Text style={st.headerTitle}>Biblioteca</Text>
        <TouchableOpacity
          style={st.addBtn}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            if (activeTab === "treinos") {
              router.push("/treino/novo");
            } else {
              router.push("/exercicio/novo");
            }
          }}
        >
          <Ionicons name="add" size={22} color={colors.primaryForeground} />
        </TouchableOpacity>
      </View>

      <View style={st.tabsRow}>
        <TouchableOpacity
          style={[st.tab, activeTab === "treinos" && st.tabAtivo]}
          onPress={() => setActiveTab("treinos")}
        >
          <Text style={[st.tabText, activeTab === "treinos" && st.tabTextAtivo]}>
            Treinos ({treinos.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[st.tab, activeTab === "exercicios" && st.tabAtivo]}
          onPress={() => setActiveTab("exercicios")}
        >
          <Text style={[st.tabText, activeTab === "exercicios" && st.tabTextAtivo]}>
            Exercícios ({exercicios.length})
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === "treinos" ? (
        <FlatList
          data={treinos}
          keyExtractor={(t) => t.id}
          contentContainerStyle={st.list}
          scrollEnabled={treinos.length > 0}
          renderItem={({ item: t }) => (
            <View style={st.treinoCard}>
              <TouchableOpacity
                style={st.treinoCardContent}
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
                  <View style={st.exChips}>
                    {t.exercicios.slice(0, 3).map((te) => {
                      const ex = getExercicioById(te.exercicioId);
                      return ex ? (
                        <View key={te.exercicioId} style={st.exChip}>
                          <Text style={st.exChipText}>{ex.grupoMuscular}</Text>
                        </View>
                      ) : null;
                    })}
                    {t.exercicios.length > 3 && (
                      <View style={st.exChip}>
                        <Text style={st.exChipText}>+{t.exercicios.length - 3}</Text>
                      </View>
                    )}
                  </View>
                </View>
              </TouchableOpacity>
              <View style={st.treinoActions}>
                <TouchableOpacity
                  style={st.actionBtn}
                  onPress={() => router.push({ pathname: "/treino/novo", params: { editId: t.id } })}
                >
                  <Ionicons name="pencil-outline" size={16} color={colors.mutedForeground} />
                </TouchableOpacity>
                <TouchableOpacity
                  style={[st.actionBtn, st.playBtn]}
                  onPress={() => {
                    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
                    router.push(`/treino/${t.id}`);
                  }}
                >
                  <Ionicons name="play" size={16} color={colors.primaryForeground} />
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            <TouchableOpacity
              style={st.emptyCard}
              onPress={() => router.push("/treino/novo")}
            >
              <Ionicons name="barbell-outline" size={40} color={colors.primary} />
              <Text style={st.emptyTitle}>Nenhum treino</Text>
              <Text style={st.emptyText}>Toque para criar um treino</Text>
            </TouchableOpacity>
          }
        />
      ) : (
        <FlatList
          data={exercicios}
          keyExtractor={(e) => e.id}
          contentContainerStyle={st.list}
          scrollEnabled={exercicios.length > 0}
          renderItem={({ item: ex }) => (
            <TouchableOpacity
              style={st.exCard}
              onPress={() =>
                router.push({ pathname: "/exercicio/novo", params: { editId: ex.id } })
              }
            >
              <View style={st.exGrupoBadge}>
                <Text style={st.exGrupoInicial}>
                  {ex.grupoMuscular.slice(0, 2).toUpperCase()}
                </Text>
              </View>
              <View style={st.exInfo}>
                <Text style={st.exNome}>{ex.nome}</Text>
                <Text style={st.exSub}>
                  {ex.grupoMuscular} • {ex.series}x{ex.repeticoes} • {ex.carga}
                </Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <TouchableOpacity
              style={st.emptyCard}
              onPress={() => router.push("/exercicio/novo")}
            >
              <Ionicons name="fitness-outline" size={40} color={colors.primary} />
              <Text style={st.emptyTitle}>Nenhum exercício</Text>
              <Text style={st.emptyText}>Toque para adicionar um exercício</Text>
            </TouchableOpacity>
          }
        />
      )}
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingHorizontal: 20,
      paddingBottom: 12,
    },
    headerTitle: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    addBtn: {
      width: 44,
      height: 44,
      borderRadius: 22,
      backgroundColor: colors.primary,
      alignItems: "center",
      justifyContent: "center",
    },
    tabsRow: {
      flexDirection: "row",
      marginHorizontal: 20,
      marginBottom: 16,
      backgroundColor: colors.muted,
      borderRadius: 14,
      padding: 4,
    },
    tab: {
      flex: 1,
      paddingVertical: 10,
      borderRadius: 11,
      alignItems: "center",
    },
    tabAtivo: { backgroundColor: colors.card },
    tabText: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    tabTextAtivo: {
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    list: {
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 90,
    },
    treinoCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 16,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
      gap: 12,
    },
    treinoCardContent: {
      flexDirection: "row",
      gap: 14,
    },
    divisaoBadge: {
      width: 52,
      height: 52,
      borderRadius: 14,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.primary + "44",
    },
    divisaoText: {
      fontSize: 22,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    treinoInfo: { flex: 1 },
    treinoNome: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      marginBottom: 4,
    },
    treinoSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginBottom: 8,
    },
    exChips: { flexDirection: "row", flexWrap: "wrap", gap: 4 },
    exChip: {
      backgroundColor: colors.muted,
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 3,
    },
    exChipText: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    treinoActions: {
      flexDirection: "row",
      gap: 8,
      justifyContent: "flex-end",
    },
    actionBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    playBtn: {
      backgroundColor: colors.primary,
    },
    exCard: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    exGrupoBadge: {
      width: 44,
      height: 44,
      borderRadius: 12,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
    },
    exGrupoInicial: {
      fontSize: 14,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    exInfo: { flex: 1 },
    exNome: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    exSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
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
      marginTop: 20,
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
    },
  });
