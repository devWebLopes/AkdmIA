import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorkout } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

const GRUPOS_MUSCULARES = [
  "Peito",
  "Costas",
  "Ombros",
  "Bíceps",
  "Tríceps",
  "Pernas",
  "Glúteos",
  "Abdômen",
  "Panturrilha",
];

export default function NovoExercicioScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { exercicios, addExercicio, updateExercicio, deleteExercicio } = useWorkout();

  const exExistente = editId ? exercicios.find((e) => e.id === editId) : null;

  const [nome, setNome] = useState(exExistente?.nome ?? "");
  const [grupoMuscular, setGrupoMuscular] = useState(exExistente?.grupoMuscular ?? "");
  const [series, setSeries] = useState(String(exExistente?.series ?? "3"));
  const [repeticoes, setRepeticoes] = useState(exExistente?.repeticoes ?? "10");
  const [carga, setCarga] = useState(exExistente?.carga ?? "SC");
  const [notas, setNotas] = useState(exExistente?.notas ?? "");

  const handleSalvar = () => {
    if (!nome.trim()) {
      Alert.alert("Atenção", "Informe o nome do exercício.");
      return;
    }
    if (!grupoMuscular) {
      Alert.alert("Atenção", "Selecione o grupo muscular.");
      return;
    }
    const seriesNum = parseInt(series) || 3;
    if (exExistente) {
      updateExercicio(exExistente.id, {
        nome: nome.trim(),
        grupoMuscular,
        series: seriesNum,
        repeticoes: repeticoes.trim(),
        carga: carga.trim(),
        notas: notas.trim(),
      });
    } else {
      addExercicio({
        nome: nome.trim(),
        grupoMuscular,
        series: seriesNum,
        repeticoes: repeticoes.trim(),
        carga: carga.trim(),
        notas: notas.trim() || undefined,
      });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const handleExcluir = () => {
    if (!exExistente) return;
    Alert.alert("Excluir Exercício", "Tem certeza que deseja excluir este exercício?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          deleteExercicio(exExistente.id);
          router.back();
        },
      },
    ]);
  };

  const st = styles(colors, insets);

  return (
    <View style={st.container}>
      <View
        style={[st.header, { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) }]}
      >
        <TouchableOpacity onPress={() => router.back()} style={st.headerBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>
          {exExistente ? "Editar Exercício" : "Novo Exercício"}
        </Text>
        {exExistente ? (
          <TouchableOpacity onPress={handleExcluir} style={st.headerBtn}>
            <Ionicons name="trash-outline" size={20} color={colors.destructive} />
          </TouchableOpacity>
        ) : (
          <View style={st.headerBtn} />
        )}
      </View>

      <ScrollView
        contentContainerStyle={st.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={st.section}>
          <Text style={st.label}>Nome do Exercício</Text>
          <TextInput
            style={st.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Ex: Supino Reto"
            placeholderTextColor={colors.mutedForeground}
            autoCapitalize="words"
          />
        </View>

        <View style={st.section}>
          <Text style={st.label}>Grupo Muscular</Text>
          <View style={st.gruposGrid}>
            {GRUPOS_MUSCULARES.map((g) => (
              <TouchableOpacity
                key={g}
                style={[st.grupoChip, grupoMuscular === g && st.grupoChipAtivo]}
                onPress={() => {
                  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                  setGrupoMuscular(g);
                }}
              >
                <Text
                  style={[st.grupoChipText, grupoMuscular === g && st.grupoChipTextAtivo]}
                >
                  {g}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={st.row}>
          <View style={[st.section, { flex: 1 }]}>
            <Text style={st.label}>Séries</Text>
            <TextInput
              style={st.inputCentrado}
              value={series}
              onChangeText={setSeries}
              keyboardType="number-pad"
              placeholder="3"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={[st.section, { flex: 1 }]}>
            <Text style={st.label}>Repetições</Text>
            <TextInput
              style={st.inputCentrado}
              value={repeticoes}
              onChangeText={setRepeticoes}
              placeholder='10'
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
          <View style={[st.section, { flex: 1 }]}>
            <Text style={st.label}>Carga</Text>
            <TextInput
              style={st.inputCentrado}
              value={carga}
              onChangeText={setCarga}
              placeholder="SC"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        </View>

        <View style={st.section}>
          <Text style={st.label}>Notas (opcional)</Text>
          <TextInput
            style={[st.input, st.textArea]}
            value={notas}
            onChangeText={setNotas}
            placeholder="Observações sobre o exercício..."
            placeholderTextColor={colors.mutedForeground}
            multiline
            numberOfLines={3}
          />
        </View>

        <TouchableOpacity style={st.salvarBtn} onPress={handleSalvar}>
          <Ionicons name="checkmark-circle" size={20} color={colors.primaryForeground} />
          <Text style={st.salvarBtnText}>
            {exExistente ? "Salvar Alterações" : "Criar Exercício"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number }) =>
  StyleSheet.create({
    container: { flex: 1, backgroundColor: colors.background },
    header: {
      flexDirection: "row",
      alignItems: "center",
      paddingHorizontal: 16,
      paddingBottom: 12,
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
    headerTitle: {
      flex: 1,
      textAlign: "center",
      fontSize: 17,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    scroll: { padding: 20, paddingBottom: 60 },
    section: { marginBottom: 20 },
    row: { flexDirection: "row", gap: 12 },
    label: {
      fontSize: 12,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: 0.6,
    },
    input: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
    },
    inputCentrado: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 14,
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      borderWidth: 1,
      borderColor: colors.border,
      textAlign: "center",
    },
    textArea: { minHeight: 80, textAlignVertical: "top" },
    gruposGrid: {
      flexDirection: "row",
      flexWrap: "wrap",
      gap: 8,
    },
    grupoChip: {
      paddingHorizontal: 16,
      paddingVertical: 8,
      borderRadius: 20,
      backgroundColor: colors.muted,
      borderWidth: 1,
      borderColor: colors.border,
    },
    grupoChipAtivo: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    grupoChipText: {
      fontSize: 13,
      fontFamily: "Inter_500Medium",
      color: colors.mutedForeground,
    },
    grupoChipTextAtivo: { color: colors.primaryForeground },
    salvarBtn: {
      flexDirection: "row",
      alignItems: "center",
      justifyContent: "center",
      gap: 10,
      backgroundColor: colors.primary,
      borderRadius: 16,
      paddingVertical: 16,
      marginTop: 8,
    },
    salvarBtnText: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
  });
