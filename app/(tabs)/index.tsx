// ======================= IMPORTAÇÕES GERAIS =======================
import DateTimePicker, {
  DateTimePickerEvent,
} from "@react-native-community/datetimepicker";
import React, { useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

// ======================= TIPOS E AUXILIARES =======================

// TaskType
type Prioridade = "Baixa" | "Média" | "Alta";

type Tarefa = {
  id: string;
  titulo: string;
  responsavel: string;
  prazo: string;
  concluida: boolean;
  prioridade: Prioridade;
};

// AccountType
type TipoConta =
  | "Luz"
  | "Água"
  | "Internet"
  | "Compras básicas"
  | "Compras para eventos";

type Conta = {
  id: string;
  tipo: TipoConta;
  descricao: string;
  valor: string;
  vencimento: string;
  pago: boolean;
};

// EventType
type Evento = {
  id: string;
  titulo: string;
  data: string;
  descricao: string;
};

// TableType
type AbaKey = "tarefas" | "contas" | "calendario" 

// FormatingData
function formatarData(data: Date): string {
  const dia = String(data.getDate()).padStart(2, "0");
  const mes = String(data.getMonth() + 1).padStart(2, "0");
  const ano = data.getFullYear();
  return `${dia}/${mes}/${ano}`;
}

// ======================= Visual =======================

// Gambiarra Collors
const temaClaro = {
  bg: "#fefdf5",            
  bgCard: "#ffffff",        
  bgCardSecundario: "#fef3c7", 
  textoPrimario: "#111827", 
  textoSecundario: "#4b5563",
  borda: "#e5e7eb",
  destaque: "#eab308",      
  sucesso: "#16a34a",       
  pendente: "#dc2626",    
};

const temaEscuro = {
  bg: "#020617",        
  bgCard: "#111827",      
  bgCardSecundario: "#1f2937",
  textoPrimario: "#f9fafb",
  textoSecundario: "#9ca3af",
  borda: "#1f2937",
  destaque: "#facc15",     
  sucesso: "#22c55e",
  pendente: "#f97373",   
};

// ======================= COMPONENTE PRINCIPAL =======================

export default function HomeScreen() {
  // === TEMA: CLARO/ESCURO ===
  const [temaEhEscuro, setTemaEhEscuro] = useState(true);
  const tema = temaEhEscuro ? temaEscuro : temaClaro;

  // === ABAS: ESTADO ATUAL ===
  const [abaAtual, setAbaAtual] = useState<AbaKey>("tarefas");

  // =============================================================
  // === MORADORES (RESPONSÁVEIS) - USADOS EM TAREFAS/FILTROS ====
  // =============================================================
  const [moradores, setMoradores] = useState<string[]>(["Baiano", "Konxinha", "Bananinha","Jason", "Pier", "Benner"]);
  const [novoMorador, setNovoMorador] = useState("");
  const [responsavelSelecionado, setResponsavelSelecionado] = useState("");

  // ======================= TAREFAS: ESTADOS =======================
  const [tituloTarefa, setTituloTarefa] = useState("");
  const [prazoDate, setPrazoDate] = useState<Date | null>(null);
  const [mostrarPrazoPicker, setMostrarPrazoPicker] = useState(false);

  // === TAREFAS: PRIORIDADE SELECIONADA ===
  const [prioridadeSelecionada, setPrioridadeSelecionada] =
    useState<Prioridade>("Média");

  // === TAREFAS: LISTA COMPLETA ===
  const [tarefas, setTarefas] = useState<Tarefa[]>([]);

  // === TAREFAS: FILTROS (RESPONSÁVEL / PRIORIDADE) ===
  const [filtroResponsavel, setFiltroResponsavel] = useState<string | null>(null);
  const [filtroPrioridade, setFiltroPrioridade] =
    useState<Prioridade | null>(null);

  // ======================= CONTAS: ESTADOS =======================
  const [contas, setContas] = useState<Conta[]>([]);
  const [contaTipo, setContaTipo] = useState<TipoConta | null>(null);
  const [contaDescricao, setContaDescricao] = useState("");
  const [contaValor, setContaValor] = useState("");
  const [contaVencimentoDate, setContaVencimentoDate] =
    useState<Date | null>(null);
  const [mostrarContaDatePicker, setMostrarContaDatePicker] = useState(false);

  // ======================= EVENTOS: ESTADOS =======================
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [eventoTitulo, setEventoTitulo] = useState("");
  const [eventoDescricao, setEventoDescricao] = useState("");
  const [eventoDate, setEventoDate] = useState<Date | null>(null);
  const [mostrarEventoDatePicker, setMostrarEventoDatePicker] =
    useState(false);

  // =============================================================
  // === MORADORES: FUNÇÃO PARA ADICIONAR NOVO RESPONSÁVEL    ===
  // =============================================================
  function handleAdicionarMorador() {
    const nome = novoMorador.trim();
    if (!nome) return;

    if (moradores.includes(nome)) {
      Alert.alert("Morador já existe", "Esse nome já está na lista.");
      return;
    }

    setMoradores((prev) => [...prev, nome]);
    setNovoMorador("");
  }

  // =============================================================
  // ======================= TAREFAS: FUNÇÕES =======================
  // =============================================================

  function handleAdicionarTarefa() {
    if (!tituloTarefa.trim() || !prazoDate || !responsavelSelecionado.trim()) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha título, selecione um responsável e escolha a data de prazo."
      );
      return;
    }

    const novaTarefa: Tarefa = {
      id: Date.now().toString(),
      titulo: tituloTarefa.trim(),
      responsavel: responsavelSelecionado.trim(),
      prazo: formatarData(prazoDate),
      concluida: false,
      prioridade: prioridadeSelecionada, // <<< PRIORIDADE GRAVADA AQUI
    };

    setTarefas((prev) => [novaTarefa, ...prev]);
    setTituloTarefa("");
    setPrazoDate(null);
  }

  function alternarConclusaoTarefa(id: string) {
    setTarefas((prev) =>
      prev.map((t) =>
        t.id === id ? { ...t, concluida: !t.concluida } : t
      )
    );
  }

  function removerTarefa(id: string) {
    Alert.alert("Remover tarefa", "Tem certeza que deseja remover?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => {
          setTarefas((prev) => prev.filter((t) => t.id !== id));
        },
      },
    ]);
  }

  const tarefasPendentes = tarefas.filter((t) => !t.concluida);
  const tarefasConcluidas = tarefas.filter((t) => t.concluida);

  // === TAREFAS: APLICAÇÃO DOS FILTROS (RESPONSÁVEL + PRIORIDADE) ===
  const tarefasFiltradas = tarefas.filter((t) => {
    if (filtroResponsavel && t.responsavel !== filtroResponsavel) return false;
    if (filtroPrioridade && t.prioridade !== filtroPrioridade) return false;
    return true;
  });

  // =============================================================
  // ======================= CONTAS: FUNÇÕES =======================
  // =============================================================

  function handleAdicionarConta() {
    if (!contaTipo || !contaDescricao.trim() || !contaValor.trim() || !contaVencimentoDate) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha tipo da conta, descrição, valor e data de vencimento."
      );
      return;
    }

    const novaConta: Conta = {
      id: Date.now().toString(),
      tipo: contaTipo,
      descricao: contaDescricao.trim(),
      valor: contaValor.trim(),
      vencimento: formatarData(contaVencimentoDate),
      pago: false,
    };

    setContas((prev) => [novaConta, ...prev]);
    setContaDescricao("");
    setContaValor("");
    setContaVencimentoDate(null);
  }

  function alternarPagoConta(id: string) {
    setContas((prev) =>
      prev.map((c) =>
        c.id === id ? { ...c, pago: !c.pago } : c
      )
    );
  }

  function removerConta(id: string) {
    Alert.alert("Remover conta", "Tem certeza que deseja remover?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => {
          setContas((prev) => prev.filter((c) => c.id !== id));
        },
      },
    ]);
  }

  // =============================================================
  // ======================= EVENTOS: FUNÇÕES =====================
  // =============================================================

  function handleAdicionarEvento() {
    if (!eventoTitulo.trim() || !eventoDate) {
      Alert.alert(
        "Campos obrigatórios",
        "Preencha o título do evento e escolha a data."
      );
      return;
    }

    const novoEvento: Evento = {
      id: Date.now().toString(),
      titulo: eventoTitulo.trim(),
      data: formatarData(eventoDate),
      descricao: eventoDescricao.trim(),
    };

    setEventos((prev) => [novoEvento, ...prev]);
    setEventoTitulo("");
    setEventoDescricao("");
    setEventoDate(null);
  }

  function removerEvento(id: string) {
    Alert.alert("Remover evento", "Tem certeza que deseja remover?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Remover",
        style: "destructive",
        onPress: () => {
          setEventos((prev) => prev.filter((e) => e.id !== id));
        },
      },
    ]);
  }

  // =============================================================
  // ======================= DATE PICKERS =========================
  // =============================================================

  // === TAREFAS: PRAZO ===
  function onChangePrazo(
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) {
    if (event.type === "dismissed") {
      setMostrarPrazoPicker(false);
      return;
    }
    const currentDate = selectedDate || prazoDate || new Date();
    setPrazoDate(currentDate);
    setMostrarPrazoPicker(false); // fecha sempre ao selecionar
  }

  // === CONTAS: VENCIMENTO ===
  function onChangeContaVencimento(
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) {
    if (event.type === "dismissed") {
      setMostrarContaDatePicker(false);
      return;
    }
    const currentDate = selectedDate || contaVencimentoDate || new Date();
    setContaVencimentoDate(currentDate);
    setMostrarContaDatePicker(false);
  }

  // === EVENTOS: DATA ===
  function onChangeEventoData(
    event: DateTimePickerEvent,
    selectedDate?: Date
  ) {
    if (event.type === "dismissed") {
      setMostrarEventoDatePicker(false);
      return;
    }
    const currentDate = selectedDate || eventoDate || new Date();
    setEventoDate(currentDate);
    setMostrarEventoDatePicker(false);
  }

  // =============================================================
  // ======================= RENDER: ITENS ========================
  // =============================================================

  // === TAREFAS: CARTÃO INDIVIDUAL ===
  function renderItemTarefa({ item }: { item: Tarefa }) {
    return (
      <TouchableOpacity
        style={[
          styles.cardTarefa,
          { backgroundColor: tema.bgCard },
          item.concluida && {
            opacity: 0.6,
            borderWidth: 1,
            borderColor: tema.sucesso,
          },
        ]}
        onPress={() => alternarConclusaoTarefa(item.id)}
        onLongPress={() => removerTarefa(item.id)}
      >
        <View style={styles.linhaTitulo}>
          <Text
            style={[
              styles.tituloTarefa,
              {
                color: tema.textoPrimario,
                textDecorationLine: item.concluida ? "line-through" : "none",
              },
            ]}
          >
            {item.titulo}
          </Text>
          <View
            style={[
              styles.tagStatus,
              {
                backgroundColor: item.concluida
                  ? tema.sucesso
                  : tema.pendente,
              },
            ]}
          >
            <Text style={styles.tagStatusTexto}>
              {item.concluida ? "Concluída" : "Pendente"}
            </Text>
          </View>
        </View>

        <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
          Responsável: {item.responsavel}
        </Text>
        <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
          Prazo: {item.prazo}
        </Text>
        <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
          Prioridade: {item.prioridade}
        </Text>

        <Text style={[styles.dicaCard, { color: tema.textoSecundario }]}>
          Toque para alternar status • Segure para remover
        </Text>
      </TouchableOpacity>
    );
  }

  // === CONTAS: CARTÃO INDIVIDUAL ===
  function renderItemConta({ item }: { item: Conta }) {
    return (
      <TouchableOpacity
        style={[
          styles.cardTarefa,
          { backgroundColor: tema.bgCard },
          item.pago && {
            opacity: 0.6,
            borderWidth: 1,
            borderColor: tema.sucesso,
          },
        ]}
        onPress={() => alternarPagoConta(item.id)}
        onLongPress={() => removerConta(item.id)}
      >
        <View style={styles.linhaTitulo}>
          <Text
            style={[
              styles.tituloTarefa,
              {
                color: tema.textoPrimario,
                textDecorationLine: item.pago ? "line-through" : "none",
              },
            ]}
          >
            {item.tipo} — {item.descricao}
          </Text>
          <View
            style={[
              styles.tagStatus,
              {
                backgroundColor: item.pago
                  ? tema.sucesso
                  : tema.pendente,
              },
            ]}
          >
            <Text style={styles.tagStatusTexto}>
              {item.pago ? "Paga" : "Pendente"}
            </Text>
          </View>
        </View>

        <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
          Valor: R$ {item.valor}
        </Text>
        <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
          Vencimento: {item.vencimento}
        </Text>

        <Text style={[styles.dicaCard, { color: tema.textoSecundario }]}>
          Toque para marcar como paga • Segure para remover
        </Text>
      </TouchableOpacity>
    );
  }

  // === EVENTOS: CARTÃO INDIVIDUAL ===
  function renderItemEvento({ item }: { item: Evento }) {
    return (
      <TouchableOpacity
        style={[
          styles.cardTarefa,
          { backgroundColor: tema.bgCard },
        ]}
        onLongPress={() => removerEvento(item.id)}
      >
        <View style={styles.linhaTitulo}>
          <Text
            style={[
              styles.tituloTarefa,
              { color: tema.textoPrimario },
            ]}
          >
            {item.titulo}
          </Text>
          <View
            style={[
              styles.tagStatus,
              { backgroundColor: tema.destaque },
            ]}
          >
            <Text style={[styles.tagStatusTexto, { color: "#fff" }]}>
              {item.data}
            </Text>
          </View>
        </View>

        {!!item.descricao && (
          <Text style={[styles.textoMenor, { color: tema.textoSecundario }]}>
            {item.descricao}
          </Text>
        )}

        <Text style={[styles.dicaCard, { color: tema.textoSecundario }]}>
          Segure para remover o evento
        </Text>
      </TouchableOpacity>
    );
  }

  // =============================================================
  // ======================= CONTEÚDO DAS ABAS ===================
  // =============================================================

  function renderConteudoAba() {
    // ==================== ABA: TAREFAS ====================
    if (abaAtual === "tarefas") {
      return (
        <>
          {/* === TAREFAS: RESUMO PENDENTES/CONCLUÍDAS === */}
          <View className="resumo-tarefas" style={styles.resumoContainer}>
            <View
              style={[
                styles.resumoBox,
                { backgroundColor: tema.bgCardSecundario },
              ]}
            >
              <Text
                style={[
                  styles.resumoNumero,
                  { color: tema.textoPrimario },
                ]}
              >
                {tarefasPendentes.length}
              </Text>
              <Text
                style={[
                  styles.resumoLabel,
                  { color: tema.textoSecundario },
                ]}
              >
                Pendentes
              </Text>
            </View>
            <View
              style={[
                styles.resumoBox,
                { backgroundColor: tema.bgCardSecundario },
              ]}
            >
              <Text
                style={[
                  styles.resumoNumero,
                  { color: tema.textoPrimario },
                ]}
              >
                {tarefasConcluidas.length}
              </Text>
              <Text
                style={[
                  styles.resumoLabel,
                  { color: tema.textoSecundario },
                ]}
              >
                Concluídas
              </Text>
            </View>
          </View>

          {/* =======================================================
              === FORMULÁRIO DE TAREFA (CADASTRO / "MODAL" LÓGICO) ===
              Ctrl+F: FORMULARIO_TAREFA
          ======================================================= */}
          <View
            /* FORMULARIO_TAREFA */
            style={[
              styles.formContainer,
              { backgroundColor: tema.bgCard },
            ]}
          >
            <Text
              style={[
                styles.formTitulo,
                { color: tema.textoPrimario },
              ]}
            >
              Nova tarefa
            </Text>

            {/* TÍTULO DA TAREFA */}
            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: tema.bgCardSecundario,
                  color: tema.textoPrimario,
                  borderColor: tema.borda,
                },
              ]}
              placeholder="Título da tarefa"
              placeholderTextColor={tema.textoSecundario}
              value={tituloTarefa}
              onChangeText={setTituloTarefa}
            />

            {/* RESPONSÁVEL */}
            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Responsável:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 8 }}
            >
              {moradores.map((m) => {
                const selecionado = m === responsavelSelecionado;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.chipMorador,
                      {
                        borderColor: selecionado
                          ? tema.destaque
                          : tema.borda,
                        backgroundColor: selecionado
                          ? tema.destaque
                          : tema.bgCardSecundario,
                      },
                    ]}
                    onPress={() => setResponsavelSelecionado(m)}
                  >
                    <Text
                      style={{
                        color: selecionado ? "#ffffff" : tema.textoPrimario,
                        fontWeight: "600",
                      }}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* ADIÇÃO DE NOVO MORADOR */}
            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Adicionar novo morador:
            </Text>
            <View style={styles.linhaMorador}>
              <TextInput
                style={[
                  styles.inputFlex,
                  {
                    backgroundColor: tema.bgCardSecundario,
                    color: tema.textoPrimario,
                    borderColor: tema.borda,
                  },
                ]}
                placeholder="Nome do morador"
                placeholderTextColor={tema.textoSecundario}
                value={novoMorador}
                onChangeText={setNovoMorador}
              />
              <TouchableOpacity
                style={[
                  styles.botaoPequeno,
                  { backgroundColor: tema.destaque },
                ]}
                onPress={handleAdicionarMorador}
              >
                <Text style={styles.botaoPequenoTexto}>Adicionar</Text>
              </TouchableOpacity>
            </View>

            {/* === TAREFAS: PRIORIDADE (CHIPS) ===
                Ctrl+F: PRIORIDADE_TAREFA
            */}
            <Text
              /* PRIORIDADE_TAREFA */
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Prioridade:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 8 }}
            >
              {(["Baixa", "Média", "Alta"] as Prioridade[]).map((p) => {
                const selecionado = p === prioridadeSelecionada;
                return (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.chipMorador,
                      {
                        borderColor: selecionado
                          ? tema.destaque
                          : tema.borda,
                        backgroundColor: selecionado
                          ? tema.destaque
                          : tema.bgCardSecundario,
                      },
                    ]}
                    onPress={() => setPrioridadeSelecionada(p)}
                  >
                    <Text
                      style={{
                        color: selecionado ? "#ffffff" : tema.textoPrimario,
                        fontWeight: "600",
                      }}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* PRAZO: BOTÃO + DATE PICKER */}
            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Prazo da tarefa:
            </Text>
            <TouchableOpacity
              style={[
                styles.botaoData,
                {
                  borderColor: tema.borda,
                  backgroundColor: tema.bgCardSecundario,
                },
              ]}
              onPress={() => setMostrarPrazoPicker(true)}
            >
              <Text
                style={{
                  color: prazoDate ? tema.textoPrimario : tema.textoSecundario,
                }}
              >
                {prazoDate ? formatarData(prazoDate) : "Selecionar data"}
              </Text>
            </TouchableOpacity>

            {mostrarPrazoPicker && (
              <DateTimePicker
                value={prazoDate || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onChangePrazo}
              />
            )}

            <TouchableOpacity
              style={[
                styles.botaoAdicionar,
                { backgroundColor: tema.destaque },
              ]}
              onPress={handleAdicionarTarefa}
            >
              <Text style={styles.botaoAdicionarTexto}>Salvar tarefa</Text>
            </TouchableOpacity>
          </View>

          {/* =======================================================
              === FILTROS DE TAREFAS (RESPONSÁVEL + PRIORIDADE) ===
              Ctrl+F: FILTROS_TAREFAS
          ======================================================= */}
          <View /* FILTROS_TAREFAS */ style={{ marginBottom: 8 }}>
            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario, marginBottom: 4 },
              ]}
            >
              Filtrar por responsável:
            </Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 4 }}
            >
              {/* "TODOS" RESPONSÁVEIS */}
              <TouchableOpacity
                style={[
                  styles.chipMorador,
                  {
                    borderColor: !filtroResponsavel
                      ? tema.destaque
                      : tema.borda,
                    backgroundColor: !filtroResponsavel
                      ? tema.destaque
                      : tema.bgCardSecundario,
                    marginRight: 8,
                  },
                ]}
                onPress={() => setFiltroResponsavel(null)}
              >
                <Text
                  style={{
                    color: !filtroResponsavel ? "#ffffff" : tema.textoPrimario,
                    fontWeight: "600",
                  }}
                >
                  Todos
                </Text>
              </TouchableOpacity>

              {moradores.map((m) => {
                const selecionado = filtroResponsavel === m;
                return (
                  <TouchableOpacity
                    key={m}
                    style={[
                      styles.chipMorador,
                      {
                        borderColor: selecionado
                          ? tema.destaque
                          : tema.borda,
                        backgroundColor: selecionado
                          ? tema.destaque
                          : tema.bgCardSecundario,
                      },
                    ]}
                    onPress={() =>
                      setFiltroResponsavel(selecionado ? null : m)
                    }
                  >
                    <Text
                      style={{
                        color: selecionado ? "#ffffff" : tema.textoPrimario,
                        fontWeight: "600",
                      }}
                    >
                      {m}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario, marginBottom: 4 },
              ]}
            >
              Filtrar por prioridade:
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {/* "TODAS" PRIORIDADES */}
              <TouchableOpacity
                style={[
                  styles.chipMorador,
                  {
                    borderColor: !filtroPrioridade
                      ? tema.destaque
                      : tema.borda,
                    backgroundColor: !filtroPrioridade
                      ? tema.destaque
                      : tema.bgCardSecundario,
                    marginRight: 8,
                  },
                ]}
                onPress={() => setFiltroPrioridade(null)}
              >
                <Text
                  style={{
                    color: !filtroPrioridade ? "#ffffff" : tema.textoPrimario,
                    fontWeight: "600",
                  }}
                >
                  Todas
                </Text>
              </TouchableOpacity>

              {(["Baixa", "Média", "Alta"] as Prioridade[]).map((p) => {
                const selecionado = filtroPrioridade === p;
                return (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.chipMorador,
                      {
                        borderColor: selecionado
                          ? tema.destaque
                          : tema.borda,
                        backgroundColor: selecionado
                          ? tema.destaque
                          : tema.bgCardSecundario,
                      },
                    ]}
                    onPress={() =>
                      setFiltroPrioridade(selecionado ? null : p)
                    }
                  >
                    <Text
                      style={{
                        color: selecionado ? "#ffffff" : tema.textoPrimario,
                        fontWeight: "600",
                      }}
                    >
                      {p}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </View>

          {/* LISTA DE TAREFAS (USA tarefasFiltradas) */}
          <Text
            style={[
              styles.listaTitulo,
              { color: tema.textoPrimario },
            ]}
          >
            Tarefas da república
          </Text>

          <FlatList
            data={tarefasFiltradas}
            keyExtractor={(item) => item.id}
            renderItem={renderItemTarefa}
            ListEmptyComponent={
              <Text
                style={[
                  styles.listaVazia,
                  { color: tema.textoSecundario },
                ]}
              >
                Nenhuma tarefa cadastrada. Comece criando uma acima.
              </Text>
            }
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        </>
      );
    }

    // ==================== ABA: CONTAS ====================
    if (abaAtual === "contas") {
      const tiposConta: TipoConta[] = [
        "Luz",
        "Água",
        "Internet",
        "Compras básicas",
        "Compras para eventos",
      ];

      return (
        <>
          {/* CONTAS: FORMULÁRIO */}
          <View
            /* FORMULARIO_CONTAS */
            style={[
              styles.formContainer,
              { backgroundColor: tema.bgCard },
            ]}
          >
            <Text
              style={[
                styles.formTitulo,
                { color: tema.textoPrimario },
              ]}
            >
              Nova conta
            </Text>

            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Tipo da conta:
            </Text>

            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 8 }}
            >
              {tiposConta.map((tipo) => {
                const selecionado = tipo === contaTipo;
                return (
                  <TouchableOpacity
                    key={tipo}
                    style={[
                      styles.chipMorador,
                      {
                        borderColor: selecionado
                          ? tema.destaque
                          : tema.borda,
                        backgroundColor: selecionado
                          ? tema.destaque
                          : tema.bgCardSecundario,
                      },
                    ]}
                    onPress={() => setContaTipo(tipo)}
                  >
                    <Text
                      style={{
                        color: selecionado ? "#ffffff" : tema.textoPrimario,
                        fontWeight: "600",
                      }}
                    >
                      {tipo}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: tema.bgCardSecundario,
                  color: tema.textoPrimario,
                  borderColor: tema.borda,
                },
              ]}
              placeholder="Descrição (ex: Luz novembro)"
              placeholderTextColor={tema.textoSecundario}
              value={contaDescricao}
              onChangeText={setContaDescricao}
            />

            <TextInput
              style={[
                styles.input,
                {
                  backgroundColor: tema.bgCardSecundario,
                  color: tema.textoPrimario,
                  borderColor: tema.borda,
                },
              ]}
              placeholder="Valor (ex: 250,00)"
              placeholderTextColor={tema.textoSecundario}
              value={contaValor}
              onChangeText={setContaValor}
              keyboardType="numeric"
            />

            <Text
              style={[
                styles.subtituloPequeno,
                { color: tema.textoSecundario },
              ]}
            >
              Vencimento:
            </Text>
            <TouchableOpacity
              style={[
                styles.botaoData,
                {
                  borderColor: tema.borda,
                  backgroundColor: tema.bgCardSecundario,
                },
              ]}
              onPress={() => setMostrarContaDatePicker(true)}
            >
              <Text
                style={{
                  color: contaVencimentoDate
                    ? tema.textoPrimario
                    : tema.textoSecundario,
                }}
              >
                {contaVencimentoDate
                  ? formatarData(contaVencimentoDate)
                  : "Selecionar data"}
              </Text>
            </TouchableOpacity>

            {mostrarContaDatePicker && (
              <DateTimePicker
                value={contaVencimentoDate || new Date()}
                mode="date"
                display={Platform.OS === "ios" ? "spinner" : "default"}
                onChange={onChangeContaVencimento}
              />
            )}

            <TouchableOpacity
              style={[
                styles.botaoAdicionar,
                { backgroundColor: tema.destaque },
              ]}
              onPress={handleAdicionarConta}
            >
              <Text style={styles.botaoAdicionarTexto}>Salvar conta</Text>
            </TouchableOpacity>
          </View>

          {/* CONTAS: LISTA */}
          <Text
            style={[
              styles.listaTitulo,
              { color: tema.textoPrimario },
            ]}
          >
            Contas cadastradas
          </Text>

          <FlatList
            data={contas}
            keyExtractor={(item) => item.id}
            renderItem={renderItemConta}
            ListEmptyComponent={
              <Text
                style={[
                  styles.listaVazia,
                  { color: tema.textoSecundario },
                ]}
              >
                Nenhuma conta cadastrada.
              </Text>
            }
            contentContainerStyle={{ paddingBottom: 40 }}
          />
        </>
      );
    }

    // ==================== ABA: CALENDÁRIO / EVENTOS ====================
    return (
      <>
        {/* FORMULÁRIO DE EVENTOS */}
        <View
          /* FORMULARIO_EVENTOS */
          style={[
            styles.formContainer,
            { backgroundColor: tema.bgCard },
          ]}
        >
          <Text
            style={[
              styles.formTitulo,
              { color: tema.textoPrimario },
            ]}
          >
            Novo evento / festa
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: tema.bgCardSecundario,
                color: tema.textoPrimario,
                borderColor: tema.borda,
              },
            ]}
            placeholder="Título do evento (ex: Calourada, Churrasco...)"
            placeholderTextColor={tema.textoSecundario}
            value={eventoTitulo}
            onChangeText={setEventoTitulo}
          />

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: tema.bgCardSecundario,
                color: tema.textoPrimario,
                borderColor: tema.borda,
              },
            ]}
            placeholder="Descrição (opcional)"
            placeholderTextColor={tema.textoSecundario}
            value={eventoDescricao}
            onChangeText={setEventoDescricao}
            multiline
          />

          <Text
            style={[
              styles.subtituloPequeno,
              { color: tema.textoSecundario },
            ]}
          >
            Data do evento:
          </Text>
          <TouchableOpacity
            style={[
              styles.botaoData,
              {
                borderColor: tema.borda,
                backgroundColor: tema.bgCardSecundario,
              },
            ]}
            onPress={() => setMostrarEventoDatePicker(true)}
          >
            <Text
              style={{
                color: eventoDate ? tema.textoPrimario : tema.textoSecundario,
              }}
            >
              {eventoDate ? formatarData(eventoDate) : "Selecionar data"}
            </Text>
          </TouchableOpacity>

          {mostrarEventoDatePicker && (
            <DateTimePicker
              value={eventoDate || new Date()}
              mode="date"
              display={Platform.OS === "ios" ? "spinner" : "default"}
              onChange={onChangeEventoData}
            />
          )}

          <TouchableOpacity
            style={[
              styles.botaoAdicionar,
              { backgroundColor: tema.destaque },
            ]}
            onPress={handleAdicionarEvento}
          >
            <Text style={styles.botaoAdicionarTexto}>Salvar evento</Text>
          </TouchableOpacity>
        </View>

        {/* EVENTOS: LISTA */}
        <Text
          style={[
            styles.listaTitulo,
            { color: tema.textoPrimario },
          ]}
        >
          Eventos da república
        </Text>

        <FlatList
          data={eventos}
          keyExtractor={(item) => item.id}
          renderItem={renderItemEvento}
          ListEmptyComponent={
            <Text
              style={[
                styles.listaVazia,
                { color: tema.textoSecundario },
              ]}
            >
              Nenhum evento cadastrado.
            </Text>
          }
          contentContainerStyle={{ paddingBottom: 40 }}
        />
      </>
    );
  }

  // =============================================================
  // ======================= JSX PRINCIPAL ========================
  // =============================================================

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: tema.bg }]}
    >
      <StatusBar
        barStyle={temaEhEscuro ? "light-content" : "dark-content"}
      />

      {/* CABEÇALHO (SETINHA VOLTAR + TEMA) */}
      <View style={styles.header}>
  {/* Botão de voltar */}
  <TouchableOpacity
    onPress={() =>
      Alert.alert(
        "Botão Voltar",
        "Aqui você pode integrar com a navegação (ex.: navigation.goBack())."
      )
    }
    style={styles.botaoVoltar}
  >
    <Text style={{ color: tema.destaque, fontSize: 18 }}>←</Text>
  </TouchableOpacity>

  {/* LOGO DA REPÚBLICA GAMBIARRA */}
  <View style={{ marginRight: 8 }}>
    <Image
      source={require("../../assets/images/repgamb.png")}
      style={{ width: 48, height: 48, borderRadius: 999 }}
      resizeMode="contain"
    />
  </View>

  {/* Título e subtítulo */}
  <View style={styles.headerTituloBox}>
    <Text
      style={[
        styles.tituloApp,
        { color: tema.textoPrimario },
      ]}
    >
      República Gambiarra
    </Text>
    <Text
      style={[
        styles.subtituloApp,
        { color: tema.textoSecundario },
      ]}
    >
      Tarefas, contas e eventos em um só lugar
    </Text>
  </View>

  {/* Botão de troca de tema */}
  <TouchableOpacity
    onPress={() => setTemaEhEscuro((prev) => !prev)}
    style={[
      styles.toggleTema,
      { borderColor: tema.borda, backgroundColor: tema.bgCard },
    ]}
  >
    <Text
      style={{
        color: tema.textoPrimario,
        fontSize: 11,
        fontWeight: "600",
      }}
    >
      {temaEhEscuro ? "🌙 Escuro" : "☀️ Claro"}
    </Text>
  </TouchableOpacity>
</View>

      {/* ABAS SUPERIORES */}
      <View
        style={[
          styles.abasContainer,
          { borderBottomColor: tema.borda },
        ]}
      >
        {(
          [
            { key: "tarefas", label: "Tarefas" },
            { key: "contas", label: "Contas" },
            { key: "calendario", label: "Calendário" },
          ] as { key: AbaKey; label: string }[]
        ).map((aba) => {
          const ativa = abaAtual === aba.key;
          return (
            <TouchableOpacity
              key={aba.key}
              style={styles.abaBotao}
              onPress={() => setAbaAtual(aba.key)}
            >
              <Text
                style={{
                  color: ativa ? tema.destaque : tema.textoSecundario,
                  fontWeight: ativa ? "700" : "500",
                }}
              >
                {aba.label}
              </Text>
              {ativa && (
                <View
                  style={[
                    styles.abaIndicador,
                    { backgroundColor: tema.destaque },
                  ]}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* CONTEÚDO DA ABA ATUAL */}
      <View style={styles.conteudo}>{renderConteudoAba()}</View>
    </SafeAreaView>
  );
}

// ======================= ESTILOS =======================

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 12,
    paddingTop: 4,
    paddingBottom: 8,
  },
  botaoVoltar: {
    padding: 4,
    paddingRight: 8,
  },
  headerTituloBox: {
    flex: 1,
  },
  toggleTema: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
  },
  tituloApp: {
    fontSize: 20,
    fontWeight: "700",
  },
  subtituloApp: {
    fontSize: 12,
  },
  abasContainer: {
    flexDirection: "row",
    borderBottomWidth: 1,
    paddingHorizontal: 12,
  },
  abaBotao: {
    flex: 1,
    alignItems: "center",
    paddingVertical: 8,
  },
  abaIndicador: {
    marginTop: 4,
    height: 2,
    width: "60%",
    borderRadius: 999,
  },
  conteudo: {
    flex: 1,
    paddingHorizontal: 12,
    paddingTop: 8,
  },
  resumoContainer: {
    flexDirection: "row",
    marginBottom: 12,
  },
  resumoBox: {
    flex: 1,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
    marginHorizontal: 4,
    alignItems: "center",
  },
  resumoNumero: {
    fontSize: 20,
    fontWeight: "700",
  },
  resumoLabel: {
    fontSize: 12,
    marginTop: 2,
  },
  formContainer: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
  },
  formTitulo: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginBottom: 8,
    fontSize: 14,
  },
  subtituloPequeno: {
    fontSize: 12,
    marginBottom: 4,
  },
  chipMorador: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
    borderWidth: 1,
    marginRight: 6,
  },
  linhaMorador: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 8,
    gap: 6,
  },
  inputFlex: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
  },
  botaoPequeno: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  botaoPequenoTexto: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 12,
  },
  botaoAdicionar: {
    marginTop: 6,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  botaoAdicionarTexto: {
    color: "#022c22",
    fontWeight: "700",
    fontSize: 15,
  },
  botaoData: {
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 8,
    paddingHorizontal: 10,
    marginBottom: 8,
  },
  listaTitulo: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
  },
  listaVazia: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },
  cardTarefa: {
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
  },
  linhaTitulo: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 4,
  },
  tituloTarefa: {
    fontSize: 16,
    fontWeight: "600",
  },
  textoMenor: {
    fontSize: 13,
  },
  dicaCard: {
    fontSize: 11,
    marginTop: 4,
  },
  tagStatus: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  tagStatusTexto: {
    fontSize: 11,
    fontWeight: "700",
    color: "#111827",
  },
});
