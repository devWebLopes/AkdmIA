import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import React from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useWorkout } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

export default function PerfilScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sessoes, treinos, exercicios } = useWorkout();

  const sessoesCompletas = sessoes.filter((s) => s.completada);
  const totalTreinos = sessoesCompletas.length;
  const totalMinutos = sessoesCompletas.reduce((sum, s) => sum + (s.duracaoMinutos ?? 0), 0);
  const mediaMinutos = totalTreinos > 0 ? Math.round(totalMinutos / totalTreinos) : 0;

  const diasTreinados = new Set(sessoesCompletas.map((s) => s.data));
  const streak = calcStreak([...diasTreinados]);

  const treinoMaisUsado = (() => {
    const contagem: Record<string, number> = {};
    sessoesCompletas.forEach((s) => {
      contagem[s.treinoId] = (contagem[s.treinoId] ?? 0) + 1;
    });
    const maxId = Object.keys(contagem).sort((a, b) => contagem[b] - contagem[a])[0];
    return maxId ? treinos.find((t) => t.id === maxId) : null;
  })();

  const handleLimparHistorico = () => {
    Alert.alert(
      "Limpar Histórico",
      "Isso irá remover todos os treinos realizados. Treinos e exercícios serão mantidos.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Limpar",
          style: "destructive",
          onPress: async () => {
            await AsyncStorage.removeItem("@treino:sessoes");
            await AsyncStorage.removeItem("@treino:sessaoAtiva");
            Alert.alert("Concluído", "Histórico limpo. Reinicie o app para ver as mudanças.");
          },
        },
      ]
    );
  };

  const st = styles(colors, insets);

  return (
    <ScrollView style={st.container} contentContainerStyle={st.content}>
      <View
        style={[
          st.header,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) },
        ]}
      >
        <Text style={st.headerTitle}>Perfil</Text>
      </View>

      <View style={st.avatarCard}>
        <View style={st.avatar}>
          <Ionicons name="person" size={40} color={colors.primary} />
        </View>
        <Text style={st.avatarNome}>Meu Perfil</Text>
        <Text style={st.avatarSub}>App de Treino Pessoal</Text>
      </View>

      <View style={st.statsGrid}>
        <View style={st.statCard}>
          <Ionicons name="barbell-outline" size={24} color={colors.primary} />
          <Text style={st.statNum}>{totalTreinos}</Text>
          <Text style={st.statLabel}>Treinos</Text>
        </View>
        <View style={st.statCard}>
          <Ionicons name="flame" size={24} color="#FF6B35" />
          <Text style={st.statNum}>{streak}</Text>
          <Text style={st.statLabel}>Sequência</Text>
        </View>
        <View style={st.statCard}>
          <Ionicons name="time-outline" size={24} color={colors.accent} />
          <Text style={st.statNum}>{mediaMinutos}</Text>
          <Text style={st.statLabel}>Min/Treino</Text>
        </View>
        <View style={st.statCard}>
          <Ionicons name="calendar-outline" size={24} color={colors.primary} />
          <Text style={st.statNum}>{diasTreinados.size}</Text>
          <Text style={st.statLabel}>Dias</Text>
        </View>
      </View>

      {treinoMaisUsado && (
        <View style={st.destaquesCard}>
          <Text style={st.destaquesTitle}>Treino Favorito</Text>
          <View style={st.destaquesRow}>
            <View style={st.divisaoBadge}>
              <Text style={st.divisaoText}>{treinoMaisUsado.divisao}</Text>
            </View>
            <View style={st.destaquesInfo}>
              <Text style={st.destaquesNome}>{treinoMaisUsado.nome}</Text>
              <Text style={st.destaquesSub}>
                {sessoesCompletas.filter((s) => s.treinoId === treinoMaisUsado.id).length} sessões
              </Text>
            </View>
          </View>
        </View>
      )}

      <View style={st.resumoCard}>
        <Text style={st.resumoTitle}>Biblioteca</Text>
        <View style={st.resumoRow}>
          <Text style={st.resumoLabel}>Treinos cadastrados</Text>
          <Text style={st.resumoValor}>{treinos.length}</Text>
        </View>
        <View style={st.divider} />
        <View style={st.resumoRow}>
          <Text style={st.resumoLabel}>Exercícios cadastrados</Text>
          <Text style={st.resumoValor}>{exercicios.length}</Text>
        </View>
        <View style={st.divider} />
        <View style={st.resumoRow}>
          <Text style={st.resumoLabel}>Total de minutos treinados</Text>
          <Text style={st.resumoValor}>{totalMinutos}</Text>
        </View>
      </View>

      <TouchableOpacity style={st.dangerBtn} onPress={handleLimparHistorico}>
        <Ionicons name="trash-outline" size={18} color={colors.destructive} />
        <Text style={st.dangerBtnText}>Limpar Histórico</Text>
      </TouchableOpacity>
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

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100,
    },
    header: { marginBottom: 24 },
    headerTitle: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    avatarCard: {
      alignItems: "center",
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 28,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.primary + "44",
    },
    avatarNome: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    avatarSub: {
      fontSize: 13,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 4,
    },
    statsGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 12,
      marginBottom: 20,
    },
    statCard: {
      flex: 1,
      minWidth: "45%",
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      alignItems: "center",
      gap: 8,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statNum: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    destaquesCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    destaquesTitle: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 12,
    },
    destaquesRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: 14,
    },
    divisaoBadge: {
      width: 48,
      height: 48,
      borderRadius: 12,
      backgroundColor: colors.primary + "22",
      alignItems: "center",
      justifyContent: "center",
    },
    divisaoText: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    destaquesInfo: {},
    destaquesNome: {
      fontSize: 16,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    destaquesSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    resumoCard: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 16,
      marginBottom: 20,
      borderWidth: 1,
      borderColor: colors.border,
    },
    resumoTitle: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      textTransform: "uppercase",
      letterSpacing: 0.5,
      marginBottom: 16,
    },
    resumoRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 10,
    },
    resumoLabel: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
    },
    resumoValor: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    divider: { height: 1, backgroundColor: colors.border },
    dangerBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 8,
      padding: 16,
      borderRadius: 14,
      borderWidth: 1,
      borderColor: colors.destructive + "44",
      backgroundColor: colors.destructive + "11",
    },
    dangerBtnText: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.destructive,
    },
  });
