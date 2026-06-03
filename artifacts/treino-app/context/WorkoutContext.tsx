import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export interface Exercicio {
  id: string;
  nome: string;
  grupoMuscular: string;
  series: number;
  repeticoes: string;
  carga: string;
  notas?: string;
}

export interface TreinoExercicio {
  exercicioId: string;
  series: number;
  repeticoes: string;
  carga: string;
}

export interface Treino {
  id: string;
  nome: string;
  divisao: string;
  exercicios: TreinoExercicio[];
  validade?: string;
}

export interface Sessao {
  id: string;
  treinoId: string;
  data: string;
  completada: boolean;
  seriesFeitas: { [exercicioId: string]: boolean[] };
  duracaoMinutos?: number;
  inicioTimestamp?: number;
}

interface WorkoutContextType {
  exercicios: Exercicio[];
  treinos: Treino[];
  sessoes: Sessao[];
  sessaoAtiva: Sessao | null;
  isLoaded: boolean;
  addExercicio: (ex: Omit<Exercicio, "id">) => void;
  updateExercicio: (id: string, ex: Partial<Exercicio>) => void;
  deleteExercicio: (id: string) => void;
  addTreino: (t: Omit<Treino, "id">) => void;
  updateTreino: (id: string, t: Partial<Treino>) => void;
  deleteTreino: (id: string) => void;
  iniciarSessao: (treino: Treino) => void;
  marcarSerie: (exercicioId: string, serieIndex: number, feita: boolean) => void;
  finalizarTreino: () => Sessao | null;
  cancelarSessao: () => void;
  getExercicioById: (id: string) => Exercicio | undefined;
  getDiasTreinados: () => Set<string>;
  updateCargaExercicioSessao: (exercicioId: string, carga: string) => void;
}

const WorkoutContext = createContext<WorkoutContextType | null>(null);

const STORAGE_KEYS = {
  exercicios: "@treino:exercicios",
  treinos: "@treino:treinos",
  sessoes: "@treino:sessoes",
  sessaoAtiva: "@treino:sessaoAtiva",
};

function genId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

const EXERCICIOS_DEFAULT: Exercicio[] = [
  { id: genId(), nome: "Supino Reto", grupoMuscular: "Peito", series: 4, repeticoes: "10", carga: "60kg" },
  { id: genId(), nome: "Supino Inclinado", grupoMuscular: "Peito", series: 3, repeticoes: "10", carga: "50kg" },
  { id: genId(), nome: "Crucifixo", grupoMuscular: "Peito", series: 3, repeticoes: "12", carga: "20kg" },
  { id: genId(), nome: "Remada Curvada", grupoMuscular: "Costas", series: 4, repeticoes: "10", carga: "60kg" },
  { id: genId(), nome: "Puxada Frontal", grupoMuscular: "Costas", series: 4, repeticoes: "10", carga: "SC" },
  { id: genId(), nome: "Agachamento Livre", grupoMuscular: "Pernas", series: 4, repeticoes: "10", carga: "80kg" },
  { id: genId(), nome: "Leg Press", grupoMuscular: "Pernas", series: 4, repeticoes: "12", carga: "120kg" },
  { id: genId(), nome: "Rosca Direta", grupoMuscular: "Bíceps", series: 3, repeticoes: "12", carga: "30kg" },
  { id: genId(), nome: "Tríceps Pulley", grupoMuscular: "Tríceps", series: 3, repeticoes: "12", carga: "25kg" },
  { id: genId(), nome: "Desenvolvimento", grupoMuscular: "Ombros", series: 4, repeticoes: "10", carga: "40kg" },
  { id: genId(), nome: "Prancha Frontal", grupoMuscular: "Abdômen", series: 4, repeticoes: "40\"", carga: "SC" },
  { id: genId(), nome: "Oblíquo Bici", grupoMuscular: "Abdômen", series: 4, repeticoes: "30", carga: "SC" },
];

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const [exercicios, setExercicios] = useState<Exercicio[]>([]);
  const [treinos, setTreinos] = useState<Treino[]>([]);
  const [sessoes, setSessoes] = useState<Sessao[]>([]);
  const [sessaoAtiva, setSessaoAtiva] = useState<Sessao | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const [exStr, trStr, seStr, saStr] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.exercicios),
          AsyncStorage.getItem(STORAGE_KEYS.treinos),
          AsyncStorage.getItem(STORAGE_KEYS.sessoes),
          AsyncStorage.getItem(STORAGE_KEYS.sessaoAtiva),
        ]);
        const loadedEx: Exercicio[] = exStr ? JSON.parse(exStr) : EXERCICIOS_DEFAULT;
        const loadedTr: Treino[] = trStr ? JSON.parse(trStr) : [];
        const loadedSe: Sessao[] = seStr ? JSON.parse(seStr) : [];
        const loadedSa: Sessao | null = saStr ? JSON.parse(saStr) : null;
        setExercicios(loadedEx);
        setTreinos(loadedTr);
        setSessoes(loadedSe);
        setSessaoAtiva(loadedSa);
        if (!exStr) {
          await AsyncStorage.setItem(STORAGE_KEYS.exercicios, JSON.stringify(EXERCICIOS_DEFAULT));
        }
      } catch (e) {
        setExercicios(EXERCICIOS_DEFAULT);
      } finally {
        setIsLoaded(true);
      }
    })();
  }, []);

  const saveExercicios = useCallback(async (list: Exercicio[]) => {
    setExercicios(list);
    await AsyncStorage.setItem(STORAGE_KEYS.exercicios, JSON.stringify(list));
  }, []);

  const saveTreinos = useCallback(async (list: Treino[]) => {
    setTreinos(list);
    await AsyncStorage.setItem(STORAGE_KEYS.treinos, JSON.stringify(list));
  }, []);

  const saveSessoes = useCallback(async (list: Sessao[]) => {
    setSessoes(list);
    await AsyncStorage.setItem(STORAGE_KEYS.sessoes, JSON.stringify(list));
  }, []);

  const addExercicio = useCallback((ex: Omit<Exercicio, "id">) => {
    const novo: Exercicio = { ...ex, id: genId() };
    setExercicios((prev) => {
      const next = [...prev, novo];
      AsyncStorage.setItem(STORAGE_KEYS.exercicios, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateExercicio = useCallback((id: string, updates: Partial<Exercicio>) => {
    setExercicios((prev) => {
      const next = prev.map((e) => (e.id === id ? { ...e, ...updates } : e));
      AsyncStorage.setItem(STORAGE_KEYS.exercicios, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteExercicio = useCallback((id: string) => {
    setExercicios((prev) => {
      const next = prev.filter((e) => e.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.exercicios, JSON.stringify(next));
      return next;
    });
  }, []);

  const addTreino = useCallback((t: Omit<Treino, "id">) => {
    const novo: Treino = { ...t, id: genId() };
    setTreinos((prev) => {
      const next = [...prev, novo];
      AsyncStorage.setItem(STORAGE_KEYS.treinos, JSON.stringify(next));
      return next;
    });
  }, []);

  const updateTreino = useCallback((id: string, updates: Partial<Treino>) => {
    setTreinos((prev) => {
      const next = prev.map((t) => (t.id === id ? { ...t, ...updates } : t));
      AsyncStorage.setItem(STORAGE_KEYS.treinos, JSON.stringify(next));
      return next;
    });
  }, []);

  const deleteTreino = useCallback((id: string) => {
    setTreinos((prev) => {
      const next = prev.filter((t) => t.id !== id);
      AsyncStorage.setItem(STORAGE_KEYS.treinos, JSON.stringify(next));
      return next;
    });
  }, []);

  const iniciarSessao = useCallback((treino: Treino) => {
    const hoje = new Date().toISOString().split("T")[0];
    const seriesFeitas: { [key: string]: boolean[] } = {};
    treino.exercicios.forEach((te) => {
      seriesFeitas[te.exercicioId] = Array(te.series).fill(false);
    });
    const nova: Sessao = {
      id: genId(),
      treinoId: treino.id,
      data: hoje,
      completada: false,
      seriesFeitas,
      inicioTimestamp: Date.now(),
    };
    setSessaoAtiva(nova);
    AsyncStorage.setItem(STORAGE_KEYS.sessaoAtiva, JSON.stringify(nova));
  }, []);

  const marcarSerie = useCallback((exercicioId: string, serieIndex: number, feita: boolean) => {
    setSessaoAtiva((prev) => {
      if (!prev) return prev;
      const seriesExercicio = [...(prev.seriesFeitas[exercicioId] ?? [])];
      seriesExercicio[serieIndex] = feita;
      const updated: Sessao = {
        ...prev,
        seriesFeitas: { ...prev.seriesFeitas, [exercicioId]: seriesExercicio },
      };
      AsyncStorage.setItem(STORAGE_KEYS.sessaoAtiva, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateCargaExercicioSessao = useCallback((exercicioId: string, carga: string) => {
    setSessaoAtiva((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, _cargasOverride: { ...(prev as any)._cargasOverride, [exercicioId]: carga } };
      AsyncStorage.setItem(STORAGE_KEYS.sessaoAtiva, JSON.stringify(updated));
      return updated;
    });
  }, []);

  const finalizarTreino = useCallback((): Sessao | null => {
    if (!sessaoAtiva) return null;
    const agora = Date.now();
    const inicio = sessaoAtiva.inicioTimestamp ?? agora;
    const duracaoMinutos = Math.round((agora - inicio) / 60000);
    const sessaoFinalizada: Sessao = {
      ...sessaoAtiva,
      completada: true,
      duracaoMinutos,
    };
    setSessaoAtiva(null);
    AsyncStorage.removeItem(STORAGE_KEYS.sessaoAtiva);
    setSessoes((prev) => {
      const next = [...prev, sessaoFinalizada];
      AsyncStorage.setItem(STORAGE_KEYS.sessoes, JSON.stringify(next));
      return next;
    });
    return sessaoFinalizada;
  }, [sessaoAtiva]);

  const cancelarSessao = useCallback(() => {
    setSessaoAtiva(null);
    AsyncStorage.removeItem(STORAGE_KEYS.sessaoAtiva);
  }, []);

  const getExercicioById = useCallback(
    (id: string) => exercicios.find((e) => e.id === id),
    [exercicios]
  );

  const getDiasTreinados = useCallback((): Set<string> => {
    return new Set(sessoes.filter((s) => s.completada).map((s) => s.data));
  }, [sessoes]);

  return (
    <WorkoutContext.Provider
      value={{
        exercicios,
        treinos,
        sessoes,
        sessaoAtiva,
        isLoaded,
        addExercicio,
        updateExercicio,
        deleteExercicio,
        addTreino,
        updateTreino,
        deleteTreino,
        iniciarSessao,
        marcarSerie,
        finalizarTreino,
        cancelarSessao,
        getExercicioById,
        getDiasTreinados,
        updateCargaExercicioSessao,
      }}
    >
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkout(): WorkoutContextType {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error("useWorkout must be used inside WorkoutProvider");
  return ctx;
}
