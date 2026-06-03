import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { router, useLocalSearchParams } from "expo-router";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useWorkout, Exercicio, TreinoExercicio } from "@/context/WorkoutContext";
import { useColors } from "@/hooks/useColors";

export default function NovoTreinoScreen() {
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { treinos, exercicios, addTreino, updateTreino, deleteTreino } = useWorkout();

  const treinoExistente = editId ? treinos.find((t) => t.id === editId) : null;

  const [nome, setNome] = useState(treinoExistente?.nome ?? "");
  const [divisao, setDivisao] = useState(treinoExistente?.divisao ?? "A");
  const [validade, setValidade] = useState(treinoExistente?.validade ?? "");
  const [exerciciosSelecionados, setExerciciosSelecionados] = useState<TreinoExercicio[]>(
    treinoExistente?.exercicios ?? []
  );
  const [modalAberto, setModalAberto] = useState(false);
  const [busca, setBusca] = useState("");

  const gruposUnicos = Array.from(new Set(exercicios.map((e) => e.grupoMuscular)));
  const exerciciosFiltrados = busca
    ? exercicios.filter(
        (e) =>
          e.nome.toLowerCase().includes(busca.toLowerCase()) ||
          e.grupoMuscular.toLowerCase().includes(busca.toLowerCase())
      )
    : exercicios;

  const isSelecionado = (id: string) =>
    exerciciosSelecionados.some((te) => te.exercicioId === id);

  const toggleExercicio = (ex: Exercicio) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (isSelecionado(ex.id)) {
      setExerciciosSelecionados((prev) =>
        prev.filter((te) => te.exercicioId !== ex.id)
      );
    } else {
      setExerciciosSelecionados((prev) => [
        ...prev,
        {
          exercicioId: ex.id,
          series: ex.series,
          repeticoes: ex.repeticoes,
          carga: ex.carga,
        },
      ]);
    }
  };

  const atualizarCampoExercicio = (
    exercicioId: string,
    campo: keyof Omit<TreinoExercicio, "exercicioId">,
    valor: string | number
  ) => {
    setExerciciosSelecionados((prev) =>
      prev.map((te) =>
        te.exercicioId === exercicioId ? { ...te, [campo]: valor } : te
      )
    );
  };

  const handleExcluir = () => {
    if (!treinoExistente) return;
    Alert.alert("Excluir Treino", `Tem certeza que deseja excluir "${treinoExistente.nome}"?`, [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: () => {
          deleteTreino(treinoExistente.id);
          Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
          router.back();
        },
      },
    ]);
  };

  const handleSalvar = () => {
    if (!nome.trim()) {
      Alert.alert("Atenção", "Informe um nome para o treino.");
      return;
    }
    if (exerciciosSelecionados.length === 0) {
      Alert.alert("Atenção", "Adicione pelo menos um exercício.");
      return;
    }
    if (treinoExistente) {
      updateTreino(treinoExistente.id, {
        nome: nome.trim(),
        divisao,
        validade: validade.trim(),
        exercicios: exerciciosSelecionados,
      });
    } else {
      addTreino({
        nome: nome.trim(),
        divisao,
        validade: validade.trim(),
        exercicios: exerciciosSelecionados,
      });
    }
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    router.back();
  };

  const st = styles(colors, insets);

  return (
    <View style={st.container}>
      <View
        style={[
          st.header,
          { paddingTop: insets.top + (Platform.OS === "web" ? 67 : 0) },
        ]}
      >
        <TouchableOpacity onPress={() => router.back()} style={st.headerBtn}>
          <Ionicons name="arrow-back" size={22} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={st.headerTitle}>
          {treinoExistente ? "Editar Treino" : "Novo Treino"}
        </Text>
        <View style={st.headerRight}>
          {treinoExistente && (
            <TouchableOpacity onPress={handleExcluir} style={st.headerIconBtn}>
              <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            </TouchableOpacity>
          )}
          <TouchableOpacity onPress={handleSalvar} style={st.salvarBtn}>
            <Text style={st.salvarText}>Salvar</Text>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        contentContainerStyle={st.scroll}
        keyboardShouldPersistTaps="handled"
      >
        <View style={st.section}>
          <Text style={st.label}>Nome do Treino</Text>
          <TextInput
            style={st.input}
            value={nome}
            onChangeText={setNome}
            placeholder="Ex: Treino A - Peito e Tríceps"
            placeholderTextColor={colors.mutedForeground}
          />
        </View>

        <View style={st.row}>
          <View style={[st.section, { flex: 1 }]}>
            <Text style={st.label}>Divisão</Text>
            <View style={st.divisaoRow}>
              {["A", "B", "C", "D"].map((d) => (
                <TouchableOpacity
                  key={d}
                  style={[st.divisaoBtn, divisao === d && st.divisaoBtnAtivo]}
                  onPress={() => setDivisao(d)}
                >
                  <Text
                    style={[st.divisaoBtnText, divisao === d && st.divisaoBtnTextAtivo]}
                  >
                    {d}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          <View style={[st.section, { flex: 2 }]}>
            <Text style={st.label}>Validade (opcional)</Text>
            <TextInput
              style={st.input}
              value={validade}
              onChangeText={setValidade}
              placeholder="Ex: 10/07/2026"
              placeholderTextColor={colors.mutedForeground}
            />
          </View>
        </View>

        <View style={st.sectionHeader}>
          <Text style={st.sectionTitle}>
            Exercícios ({exerciciosSelecionados.length})
          </Text>
          <TouchableOpacity
            style={st.addBtn}
            onPress={() => setModalAberto(true)}
          >
            <Ionicons name="add" size={18} color={colors.primaryForeground} />
            <Text style={st.addBtnText}>Adicionar</Text>
          </TouchableOpacity>
        </View>

        {exerciciosSelecionados.length === 0 ? (
          <TouchableOpacity
            style={st.emptyExCard}
            onPress={() => setModalAberto(true)}
          >
            <Ionicons
              name="barbell-outline"
              size={32}
              color={colors.mutedForeground}
            />
            <Text style={st.emptyExText}>
              Toque para adicionar exercícios
            </Text>
          </TouchableOpacity>
        ) : (
          exerciciosSelecionados.map((te) => {
            const ex = exercicios.find((e) => e.id === te.exercicioId);
            if (!ex) return null;
            return (
              <View key={te.exercicioId} style={st.exItemCard}>
                <View style={st.exItemHeader}>
                  <View>
                    <Text style={st.exItemNome}>{ex.nome}</Text>
                    <Text style={st.exItemGrupo}>{ex.grupoMuscular}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => toggleExercicio(ex)}
                    style={st.removeBtn}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={16}
                      color={colors.destructive}
                    />
                  </TouchableOpacity>
                </View>
                <View style={st.exItemFields}>
                  <View style={st.exField}>
                    <Text style={st.exFieldLabel}>Séries</Text>
                    <TextInput
                      style={st.exFieldInput}
                      value={String(te.series)}
                      onChangeText={(v) =>
                        atualizarCampoExercicio(te.exercicioId, "series", parseInt(v) || 1)
                      }
                      keyboardType="number-pad"
                      placeholderTextColor={colors.mutedForeground}
                    />
                  </View>
                  <View style={st.exField}>
                    <Text style={st.exFieldLabel}>Reps</Text>
                    <TextInput
                      style={st.exFieldInput}
                      value={te.repeticoes}
                      onChangeText={(v) =>
                        atualizarCampoExercicio(te.exercicioId, "repeticoes", v)
                      }
                      placeholderTextColor={colors.mutedForeground}
                    />
                  </View>
                  <View style={st.exField}>
                    <Text style={st.exFieldLabel}>Carga</Text>
                    <TextInput
                      style={st.exFieldInput}
                      value={te.carga}
                      onChangeText={(v) =>
                        atualizarCampoExercicio(te.exercicioId, "carga", v)
                      }
                      placeholderTextColor={colors.mutedForeground}
                    />
                  </View>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>

      <Modal visible={modalAberto} animationType="slide" transparent>
        <View style={st.modalBackdrop}>
          <View
            style={[
              st.modalSheet,
              { paddingBottom: insets.bottom + (Platform.OS === "web" ? 34 : 0) },
            ]}
          >
            <View style={st.modalHandle} />
            <View style={st.modalHeader}>
              <Text style={st.modalTitle}>Selecionar Exercícios</Text>
              <TouchableOpacity onPress={() => setModalAberto(false)}>
                <Ionicons name="close" size={24} color={colors.foreground} />
              </TouchableOpacity>
            </View>
            <TextInput
              style={st.searchInput}
              value={busca}
              onChangeText={setBusca}
              placeholder="Buscar exercício..."
              placeholderTextColor={colors.mutedForeground}
            />
            <FlatList
              data={exerciciosFiltrados}
              keyExtractor={(e) => e.id}
              renderItem={({ item: ex }) => (
                <TouchableOpacity
                  style={st.exSelectItem}
                  onPress={() => toggleExercicio(ex)}
                >
                  <View style={st.exSelectInfo}>
                    <Text style={st.exSelectNome}>{ex.nome}</Text>
                    <Text style={st.exSelectGrupo}>{ex.grupoMuscular}</Text>
                  </View>
                  <View
                    style={[
                      st.checkbox,
                      isSelecionado(ex.id) && st.checkboxSelecionado,
                    ]}
                  >
                    {isSelecionado(ex.id) && (
                      <Ionicons
                        name="checkmark"
                        size={14}
                        color={colors.primaryForeground}
                      />
                    )}
                  </View>
                </TouchableOpacity>
              )}
              ItemSeparatorComponent={() => <View style={st.separator} />}
            />
            <TouchableOpacity
              style={st.confirmarBtn}
              onPress={() => setModalAberto(false)}
            >
              <Text style={st.confirmarBtnText}>
                Confirmar ({exerciciosSelecionados.length})
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = (colors: ReturnType<typeof useColors>, insets: { top: number; bottom: number }) =>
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
    headerRight: {
      flexDirection: "row",
      alignItems: "center",
      gap: 8,
    },
    headerIconBtn: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.destructive + "18",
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
    salvarBtn: {
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingHorizontal: 16,
      paddingVertical: 8,
    },
    salvarText: {
      fontSize: 14,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
    scroll: { padding: 20, paddingBottom: 60 },
    section: { marginBottom: 20 },
    row: { flexDirection: "row", gap: 12, marginBottom: 20 },
    label: {
      fontSize: 13,
      fontFamily: "Inter_600SemiBold",
      color: colors.mutedForeground,
      marginBottom: 8,
      textTransform: "uppercase",
      letterSpacing: 0.5,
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
    divisaoRow: { flexDirection: "row", gap: 8 },
    divisaoBtn: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    divisaoBtnAtivo: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    divisaoBtnText: {
      fontSize: 15,
      fontFamily: "Inter_700Bold",
      color: colors.mutedForeground,
    },
    divisaoBtnTextAtivo: { color: colors.primaryForeground },
    sectionHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 12,
    },
    sectionTitle: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    addBtn: {
      flexDirection: "row",
      alignItems: "center",
      gap: 4,
      backgroundColor: colors.primary,
      borderRadius: 12,
      paddingHorizontal: 14,
      paddingVertical: 8,
    },
    addBtnText: {
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.primaryForeground,
    },
    emptyExCard: {
      backgroundColor: colors.card,
      borderRadius: 16,
      padding: 40,
      alignItems: "center",
      gap: 12,
      borderWidth: 1,
      borderColor: colors.border,
      borderStyle: "dashed",
    },
    emptyExText: {
      fontSize: 14,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      textAlign: "center",
    },
    exItemCard: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 14,
      marginBottom: 10,
      borderWidth: 1,
      borderColor: colors.border,
    },
    exItemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: 12,
    },
    exItemNome: {
      fontSize: 15,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
    },
    exItemGrupo: {
      fontSize: 11,
      fontFamily: "Inter_500Medium",
      color: colors.primary,
      marginTop: 2,
    },
    removeBtn: {
      padding: 4,
    },
    exItemFields: { flexDirection: "row", gap: 10 },
    exField: { flex: 1 },
    exFieldLabel: {
      fontSize: 11,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
      marginBottom: 4,
    },
    exFieldInput: {
      backgroundColor: colors.muted,
      borderRadius: 8,
      padding: 8,
      fontSize: 14,
      fontFamily: "Inter_600SemiBold",
      color: colors.foreground,
      textAlign: "center",
      borderWidth: 1,
      borderColor: colors.border,
    },
    modalBackdrop: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "flex-end",
    },
    modalSheet: {
      backgroundColor: colors.card,
      borderTopLeftRadius: 28,
      borderTopRightRadius: 28,
      paddingTop: 12,
      paddingHorizontal: 20,
      maxHeight: "85%",
    },
    modalHandle: {
      width: 40,
      height: 4,
      borderRadius: 2,
      backgroundColor: colors.border,
      alignSelf: "center",
      marginBottom: 16,
    },
    modalHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: 16,
    },
    modalTitle: {
      fontSize: 18,
      fontFamily: "Inter_700Bold",
      color: colors.foreground,
    },
    searchInput: {
      backgroundColor: colors.muted,
      borderRadius: 12,
      padding: 12,
      fontSize: 15,
      fontFamily: "Inter_400Regular",
      color: colors.foreground,
      marginBottom: 12,
      borderWidth: 1,
      borderColor: colors.border,
    },
    exSelectItem: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingVertical: 12,
    },
    exSelectInfo: {},
    exSelectNome: {
      fontSize: 15,
      fontFamily: "Inter_500Medium",
      color: colors.foreground,
    },
    exSelectGrupo: {
      fontSize: 12,
      fontFamily: "Inter_400Regular",
      color: colors.mutedForeground,
    },
    checkbox: {
      width: 24,
      height: 24,
      borderRadius: 6,
      borderWidth: 2,
      borderColor: colors.border,
      backgroundColor: colors.muted,
      alignItems: "center",
      justifyContent: "center",
    },
    checkboxSelecionado: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    separator: { height: 1, backgroundColor: colors.border },
    confirmarBtn: {
      backgroundColor: colors.primary,
      borderRadius: 14,
      paddingVertical: 16,
      alignItems: "center",
      marginVertical: 16,
    },
    confirmarBtnText: {
      fontSize: 16,
      fontFamily: "Inter_700Bold",
      color: colors.primaryForeground,
    },
  });
