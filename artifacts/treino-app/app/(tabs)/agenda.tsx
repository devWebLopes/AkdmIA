import { Ionicons } from "@expo/vector-icons";
import React, { useState } from "react";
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

const MESES = [
  "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
  "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro",
];
const DIAS_SEMANA = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

export default function AgendaScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { sessoes, treinos } = useWorkout();

  const hoje = new Date();
  const [ano, setAno] = useState(hoje.getFullYear());
  const [mes, setMes] = useState(hoje.getMonth());

  const diasTreinados = new Set(
    sessoes.filter((s) => s.completada).map((s) => s.data)
  );

  const primeiroDia = new Date(ano, mes, 1).getDay();
  const diasNoMes = new Date(ano, mes + 1, 0).getDate();

  const semanas: (number | null)[][] = [];
  let semanaAtual: (number | null)[] = Array(primeiroDia).fill(null);
  for (let d = 1; d <= diasNoMes; d++) {
    semanaAtual.push(d);
    if (semanaAtual.length === 7) {
      semanas.push(semanaAtual);
      semanaAtual = [];
    }
  }
  if (semanaAtual.length > 0) {
    while (semanaAtual.length < 7) semanaAtual.push(null);
    semanas.push(semanaAtual);
  }

  const navegarMes = (delta: number) => {
    let novoMes = mes + delta;
    let novoAno = ano;
    if (novoMes < 0) { novoMes = 11; novoAno--; }
    if (novoMes > 11) { novoMes = 0; novoAno++; }
    setMes(novoMes);
    setAno(novoAno);
  };

  const sessoesDoMes = sessoes
    .filter((s) => {
      const [y, m] = s.data.split("-");
      return parseInt(y) === ano && parseInt(m) - 1 === mes && s.completada;
    })
    .sort((a, b) => b.data.localeCompare(a.data));

  const totalMes = sessoesDoMes.length;

  const isTreinado = (dia: number) => {
    const dataStr = `${ano}-${String(mes + 1).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
    return diasTreinados.has(dataStr);
  };

  const isHoje = (dia: number) => {
    return (
      dia === hoje.getDate() &&
      mes === hoje.getMonth() &&
      ano === hoje.getFullYear()
    );
  };

  const st = styles(colors, insets);

  return (
    <ScrollView style={st.container} contentContainerStyle={st.content}>
      <View
        style={[
          st.headerSection,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 16) },
        ]}
      >
        <Text style={st.headerTitle}>Agenda</Text>
      </View>

      <View style={st.calendarioCard}>
        <View style={st.navRow}>
          <TouchableOpacity onPress={() => navegarMes(-1)} style={st.navBtn}>
            <Ionicons name="chevron-back" size={20} color={colors.foreground} />
          </TouchableOpacity>
          <Text style={st.mesAno}>
            {MESES[mes]} {ano}
          </Text>
          <TouchableOpacity onPress={() => navegarMes(1)} style={st.navBtn}>
            <Ionicons name="chevron-forward" size={20} color={colors.foreground} />
          </TouchableOpacity>
        </View>

        <View style={st.diasSemanaRow}>
          {DIAS_SEMANA.map((d) => (
            <Text key={d} style={st.diaSemanaText}>{d}</Text>
          ))}
        </View>

        {semanas.map((semana, si) => (
          <View key={si} style={st.semanaRow}>
            {semana.map((dia, di) => (
              <View
                key={`${si}-${di}`}
                style={[
                  st.diaCell,
                  dia && isTreinado(dia) && st.diaCellTreinado,
                  dia && isHoje(dia) && st.diaCellHoje,
                  !dia && st.diaCellVazio,
                ]}
              >
                {dia ? (
                  <>
                    <Text
                      style={[
                        st.diaNum,
                        isTreinado(dia) && st.diaNumTreinado,
                        isHoje(dia) && !isTreinado(dia) && st.diaNumHoje,
                      ]}
                    >
                      {dia}
                    </Text>
                    {isTreinado(dia) && (
                      <View style={st.dotTreinado} />
                    )}
                  </>
                ) : null}
              </View>
            ))}
          </View>
        ))}
      </View>

      <View style={st.statsCard}>
        <View style={st.statItem}>
          <Text style={st.statNum}>{totalMes}</Text>
          <Text style={st.statLabel}>Treinos no mês</Text>
        </View>
        <View style={st.statDivider} />
        <View style={st.statItem}>
          <Text style={st.statNum}>{diasTreinados.size}</Text>
          <Text style={st.statLabel}>Total de dias</Text>
        </View>
      </View>

      {sessoesDoMes.length > 0 && (
        <>
          <Text style={st.historicoTitle}>Histórico de {MESES[mes]}</Text>
          {sessoesDoMes.map((s) => {
            const t = treinos.find((t) => t.id === s.treinoId);
            const [y, m2, d] = s.data.split("-");
            return (
              <View key={s.id} style={st.sessaoCard}>
                <View style={st.sessaoDia}>
                  <Text style={st.sessaoDiaNum}>{d}</Text>
                  <Text style={st.sessaoDiaMes}>{MESES[parseInt(m2) - 1].slice(0, 3)}</Text>
                </View>
                <View style={st.sessaoInfo}>
                  <Text style={st.sessaoNome}>{t?.nome ?? "Treino"}</Text>
                  <Text style={st.sessaoSub}>
                    {t?.divisao ? `Divisão ${t.divisao} • ` : ""}
                    {s.duracaoMinutos ? `${s.duracaoMinutos} min` : "Concluído"}
                  </Text>
                </View>
                <Ionicons name="checkmark-circle" size={24} color={colors.accent} />
              </View>
            );
          })}
        </>
      )}

      {sessoesDoMes.length === 0 && (
        <View style={st.emptyMes}>
          <Ionicons name="calendar-outline" size={36} color={colors.mutedForeground} />
          <Text style={st.emptyMesText}>Nenhum treino em {MESES[mes]}</Text>
        </View>
      )}
    </ScrollView>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    content: {
      paddingHorizontal: 20,
      paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) + 100,
    },
    headerSection: { marginBottom: 24 },
    headerTitle: {
      fontSize: 28,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    calendarioCard: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 16,
      marginBottom: 16,
      borderWidth: 1,
      borderColor: colors.border,
    },
    navRow: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "space-between",
      marginBottom: 16,
    },
    navBtn: {
      width: 36,
      height: 36,
      borderRadius: 10,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    mesAno: {
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    diasSemanaRow: {
      flexDirection: "row",
      marginBottom: 8,
    },
    diaSemanaText: {
      flex: 1,
      textAlign: "center",
      fontSize: 11,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
    },
    semanaRow: {
      flexDirection: "row",
      marginBottom: 4,
    },
    diaCell: {
      flex: 1,
      height: 44,
      alignItems: "center",
      justifyContent: "center",
      borderRadius: 10,
      gap: 2,
    },
    diaCellVazio: {},
    diaCellTreinado: {
      backgroundColor: colors.primary + "22",
    },
    diaCellHoje: {
      borderWidth: 1.5,
      borderColor: colors.primary,
    },
    diaNum: {
      fontSize: 14,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    diaNumTreinado: {
      fontFamily: "Inter_700Bold",
      color: colors.primary,
    },
    diaNumHoje: {
      color: colors.primary,
      fontFamily: "Inter_700Bold",
    },
    dotTreinado: {
      width: 4,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.accent,
    },
    statsCard: {
      flexDirection: "row",
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 16,
      marginBottom: 24,
      borderWidth: 1,
      borderColor: colors.border,
    },
    statItem: { flex: 1, alignItems: "center" },
    statNum: {
      fontSize: 30,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    statLabel: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 4,
    },
    statDivider: {
      width: 1,
      backgroundColor: colors.border,
      marginVertical: 4,
    },
    historicoTitle: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
      marginBottom: 12,
    },
    sessaoCard: {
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
    sessaoDia: {
      alignItems: "center",
      width: 40,
    },
    sessaoDiaNum: {
      fontSize: 20,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    sessaoDiaMes: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    sessaoInfo: { flex: 1 },
    sessaoNome: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    sessaoSub: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginTop: 2,
    },
    emptyMes: {
      alignItems: "center",
      paddingVertical: 40,
      gap: 12,
    },
    emptyMesText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
  });
