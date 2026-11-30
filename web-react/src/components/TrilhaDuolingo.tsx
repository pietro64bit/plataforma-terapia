import React, { useState, useEffect } from 'react';
import { CheckCircle2, Lock, Sparkles, Trophy, RotateCcw, Wind, Heart, Smile, Flame, Zap, Compass, Gift } from 'lucide-react';
import { AvatarPreview, type AvatarConfig } from './AvatarPersonalizador';
import { ambientAudio } from '../utils/ambientAudio';

interface TrilhaDuolingoProps {
  avatarConfig: AvatarConfig;
  onNotificar: (titulo: string, mensagem: string) => void;
}

type TipoAtividade =
  | 'escolha'
  | 'respiracao'
  | 'estoura'
  | 'texto'
  | 'palavras-paz'
  | 'sequencia'
  | 'ancora'
  | 'trofeu';

interface EtapaTrilha {
  id: number;
  modulo: 1 | 2 | 3;
  titulo: string;
  categoria: 'Autoconhecimento' | 'Respiração' | 'Diversão' | 'Gratidão' | 'Conquista';
  icone: string;
  xp: number;
  offsetClass: string;
  tipo: TipoAtividade;
  prompt: string;
  opcoes?: string[];
  duracaoResp?: number;
  placeholder?: string;
}

const MODULOS = [
  { id: 1, titulo: 'Módulo 1: Despertar & Calma Interior', cor: 'from-emerald-500 to-teal-500' },
  { id: 2, titulo: 'Módulo 2: Clareza Mental & Leveza', cor: 'from-indigo-500 to-purple-500' },
  { id: 3, titulo: 'Módulo 3: Harmonia & Mestre Zen', cor: 'from-amber-500 to-rose-500' },
] as const;

const ETAPAS: EtapaTrilha[] = [
  // MÓDULO 1
  {
    id: 1, modulo: 1, titulo: 'Check-in Interior', categoria: 'Autoconhecimento', icone: '🌱', xp: 15,
    offsetClass: 'translate-x-0', tipo: 'escolha',
    prompt: 'Como está o seu nível de energia mental agora?',
    opcoes: ['🌿 Calmo', '⚡ Motivado', '🌊 Pensativo', '😴 Cansado'],
  },
  {
    id: 2, modulo: 1, titulo: 'Respiração Guiada 4s', categoria: 'Respiração', icone: '🌬️', xp: 20,
    offsetClass: '-translate-x-10 sm:-translate-x-14', tipo: 'respiracao', duracaoResp: 4,
    prompt: 'Faça uma pausa real: inicie e aguarde os 4 segundos completos inspirando fundo.',
  },
  {
    id: 3, modulo: 1, titulo: 'Estoura-Sorrisos', categoria: 'Diversão', icone: '🫧', xp: 25,
    offsetClass: 'translate-x-10 sm:translate-x-14', tipo: 'estoura',
    prompt: 'Toque nos 5 ícones positivos abaixo para liberar boas vibrações:',
  },
  {
    id: 4, modulo: 1, titulo: 'Espelho Gentil', categoria: 'Autoconhecimento', icone: '🪞', xp: 25,
    offsetClass: '-translate-x-8 sm:-translate-x-12', tipo: 'texto',
    prompt: 'Escreva uma frase gentil que você diria para um amigo querido hoje:',
    placeholder: 'Ex: Você está dando o seu melhor e merece descanso...',
  },
  {
    id: 5, modulo: 1, titulo: 'Pote da Gratidão', categoria: 'Gratidão', icone: '☀️', xp: 30,
    offsetClass: 'translate-x-8 sm:translate-x-12', tipo: 'texto',
    prompt: 'Cite uma coisa simples pela qual você sente gratidão hoje:',
    placeholder: 'Ex: Um café quentinho, uma conversa boa, ter descansado...',
  },
  {
    id: 6, modulo: 1, titulo: 'Baú do Despertar', categoria: 'Conquista', icone: '🎁', xp: 40,
    offsetClass: 'translate-x-0', tipo: 'trofeu',
    prompt: 'Você concluiu o Módulo 1! Resgate sua recompensa do Despertar.',
  },

  // MÓDULO 2
  {
    id: 7, modulo: 2, titulo: 'Soltando o Peso', categoria: 'Autoconhecimento', icone: '🎈', xp: 25,
    offsetClass: 'translate-x-0', tipo: 'escolha',
    prompt: 'Qual preocupação você escolhe soltar um pouco hoje?',
    opcoes: ['📚 Cobrança excessiva', '⏳ Pressa', '💬 Opinião alheia', '🔮 Medo do futuro'],
  },
  {
    id: 8, modulo: 2, titulo: 'Respiração Profunda 6s', categoria: 'Respiração', icone: '🌊', xp: 30,
    offsetClass: '-translate-x-10 sm:-translate-x-14', tipo: 'respiracao', duracaoResp: 6,
    prompt: 'Aprofunde a calma: aguarde os 6 segundos completos respirando devagar.',
  },
  {
    id: 9, modulo: 2, titulo: 'Caça-Palavras da Paz', categoria: 'Diversão', icone: '🔍', xp: 30,
    offsetClass: 'translate-x-10 sm:translate-x-14', tipo: 'palavras-paz',
    prompt: 'Encontre e clique nas 4 palavras positivas (ignore as distrações):',
  },
  {
    id: 10, modulo: 2, titulo: 'Carta para o Futuro', categoria: 'Autoconhecimento', icone: '✉️', xp: 35,
    offsetClass: '-translate-x-8 sm:-translate-x-12', tipo: 'texto',
    prompt: 'Escreva um desejo carinhoso para você na próxima semana:',
    placeholder: 'Ex: Desejo ter mais paciência comigo mesmo...',
  },
  {
    id: 11, modulo: 2, titulo: 'Pequena Vitória', categoria: 'Gratidão', icone: '🏅', xp: 35,
    offsetClass: 'translate-x-8 sm:translate-x-12', tipo: 'texto',
    prompt: 'Qual foi uma pequena conquista que deu certo hoje?',
    placeholder: 'Ex: Bebi água, terminei uma tarefa, respirei fundo...',
  },
  {
    id: 12, modulo: 2, titulo: 'Baú da Clareza', categoria: 'Conquista', icone: '💎', xp: 50,
    offsetClass: 'translate-x-0', tipo: 'trofeu',
    prompt: 'Módulo 2 completo! Você conquistou o Baú da Clareza Mental.',
  },

  // MÓDULO 3
  {
    id: 13, modulo: 3, titulo: 'Limites Saudáveis', categoria: 'Autoconhecimento', icone: '🛡️', xp: 35,
    offsetClass: 'translate-x-0', tipo: 'escolha',
    prompt: 'Onde você vai proteger sua energia com carinho hoje?',
    opcoes: ['📵 Menos telas', '🛑 Dizer "não"', '🛏️ Dormir mais cedo', '☕ Pausa sem culpa'],
  },
  {
    id: 14, modulo: 3, titulo: 'Respiração Zen 8s', categoria: 'Respiração', icone: '🧘', xp: 40,
    offsetClass: '-translate-x-10 sm:-translate-x-14', tipo: 'respiracao', duracaoResp: 8,
    prompt: 'Desafio final de respiração: acompanhe os 8 segundos completos.',
  },
  {
    id: 15, modulo: 3, titulo: 'Ciclo da Natureza', categoria: 'Diversão', icone: '🌸', xp: 40,
    offsetClass: 'translate-x-10 sm:translate-x-14', tipo: 'sequencia',
    prompt: 'Clique na ordem natural do crescimento: Semente → Água → Sol → Flor!',
  },
  {
    id: 16, modulo: 3, titulo: 'Âncora Sensorial', categoria: 'Autoconhecimento', icone: '👀', xp: 40,
    offsetClass: '-translate-x-8 sm:-translate-x-12', tipo: 'ancora',
    prompt: 'Marque 3 percepções do momento presente ao seu redor:',
  },
  {
    id: 17, modulo: 3, titulo: 'Pacto de Autocuidado', categoria: 'Gratidão', icone: '💚', xp: 45,
    offsetClass: 'translate-x-8 sm:translate-x-12', tipo: 'escolha',
    prompt: 'Escolha seu gesto de autocuidado para fechar o dia:',
    opcoes: ['💧 Copo de água', '🚶 Caminhada curta', '🎵 Ouvir música calma', '📖 Ler algo leve'],
  },
  {
    id: 18, modulo: 3, titulo: 'Coroa Mestre Zen', categoria: 'Conquista', icone: '👑', xp: 100,
    offsetClass: 'translate-x-0', tipo: 'trofeu',
    prompt: 'Incrível! Você completou todas as 18 etapas da Trilha de Autoconhecimento!',
  },
];

const STORAGE_TRILHA = 'mastermind_trilha_duolingo_v2';

export default function TrilhaDuolingo({ avatarConfig, onNotificar }: TrilhaDuolingoProps) {
  const [concluidas, setConcluidas] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_TRILHA);
      if (saved) return JSON.parse(saved) as number[];
    } catch { /* ignore */ }
    return [];
  });

  const [etapaAberta, setEtapaAberta] = useState<number>(() => {
    const primeiraPendente = ETAPAS.find((e) => !concluidas.includes(e.id));
    return primeiraPendente ? primeiraPendente.id : 1;
  });

  const [celebrating, setCelebrating] = useState(false);
  const [falaPersonagem, setFalaPersonagem] = useState(
    'Olá! Vamos caminhar juntos por essas 18 etapas de autoconhecimento e diversão!'
  );

  // Estados das atividades (limpos ao trocar de etapa)
  const [escolha, setEscolha] = useState<string | null>(null);
  const [respTimer, setRespTimer] = useState<number | null>(null);
  const [respConcluida, setRespConcluida] = useState(false);
  const [estourados, setEstourados] = useState<number[]>([]);
  const [textoInput, setTextoInput] = useState('');
  const [palavrasEncontradas, setPalavrasEncontradas] = useState<string[]>([]);
  const [sequenciaIdx, setSequenciaIdx] = useState(0);
  const [ancorasMarcadas, setAncorasMarcadas] = useState<string[]>([]);
  const [comboSessao, setComboSessao] = useState(0);
  const [moduloFiltro, setModuloFiltro] = useState<0 | 1 | 2 | 3>(0);
  const [bonusDiarioResgatado, setBonusDiarioResgatado] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_TRILHA, JSON.stringify(concluidas));
    } catch { /* ignore */ }
  }, [concluidas]);

  useEffect(() => {
    if (respTimer === null) return;
    if (respTimer <= 0) {
      setRespTimer(null);
      setRespConcluida(true);
      ambientAudio.playChime(528);
      return;
    }
    const id = setTimeout(() => setRespTimer((t) => (t !== null ? t - 1 : null)), 1000);
    return () => clearTimeout(id);
  }, [respTimer]);

  const resetarEstadosAtividade = () => {
    setEscolha(null);
    setRespTimer(null);
    setRespConcluida(false);
    setEstourados([]);
    setTextoInput('');
    setPalavrasEncontradas([]);
    setSequenciaIdx(0);
    setAncorasMarcadas([]);
  };

  const abrirEtapa = (id: number) => {
    setEtapaAberta(id);
    resetarEstadosAtividade();
  };

  const etapaAtualId = ETAPAS.find((e) => !concluidas.includes(e.id))?.id ?? ETAPAS.length;
  const xpTotal = ETAPAS.filter((e) => concluidas.includes(e.id)).reduce((acc, e) => acc + e.xp, 0) + (bonusDiarioResgatado ? 25 : 0);
  const multiplicador = comboSessao >= 3 ? 2.0 : comboSessao >= 1 ? 1.5 : 1.0;
  const progressoPercent = Math.round((concluidas.length / ETAPAS.length) * 100);

  const concluirEtapa = (etapa: EtapaTrilha) => {
    const novoCombo = comboSessao + 1;
    setComboSessao(novoCombo);
    const xpGanho = Math.round(etapa.xp * (novoCombo >= 3 ? 2.0 : novoCombo >= 1 ? 1.5 : 1.0));

    if (!concluidas.includes(etapa.id)) {
      const novas = [...concluidas, etapa.id];
      setConcluidas(novas);
      if (!bonusDiarioResgatado) {
        setBonusDiarioResgatado(true);
      }
      onNotificar(
        `Etapa "${etapa.titulo}" concluída!`,
        `Você ganhou +${xpGanho} XP (Combo x${novoCombo >= 3 ? '2.0' : '1.5'}) na sua Trilha.`
      );
      const proxima = ETAPAS.find((e) => !novas.includes(e.id));
      if (proxima) {
        setEtapaAberta(proxima.id);
        resetarEstadosAtividade();
      }
    }

    ambientAudio.playHappyVoice('Uhuu!');
    setCelebrating(true);
    setFalaPersonagem(`Uhuul! "${etapa.titulo}" concluída (+${xpGanho} XP • Combo ${novoCombo}x)! 🎉`);
    setTimeout(() => setCelebrating(false), 2400);
  };

  const reiniciarTrilha = () => {
    setConcluidas([]);
    abrirEtapa(1);
    setFalaPersonagem('Trilha reiniciada! Pronto para uma nova jornada completa!');
  };

  const etapaSelecionada = ETAPAS.find((e) => e.id === etapaAberta) || ETAPAS[0];

  const podeConcluir = () => {
    switch (etapaSelecionada.tipo) {
      case 'escolha':
        return Boolean(escolha);
      case 'respiracao':
        return respConcluida;
      case 'estoura':
        return estourados.length >= 5;
      case 'texto':
        return textoInput.trim().length >= 4;
      case 'palavras-paz':
        return palavrasEncontradas.length >= 4;
      case 'sequencia':
        return sequenciaIdx >= 4;
      case 'ancora':
        return ancorasMarcadas.length >= 3;
      case 'trofeu':
        return true;
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
          <Sparkles className="w-4 h-4" /> Jornada Completa de Bem-Estar
        </span>
        <h2 className="text-3xl font-bold text-slate-900">Trilha de Autoconhecimento & Diversão</h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Avance por 3 módulos e 18 desafios interativos passo a passo para acumular XP e comemorar com seu personagem!
        </p>
      </div>

      {/* Painel Dinâmico de Status, Combo & Navegação Rápida */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-5 space-y-4">
        <div className="grid sm:grid-cols-4 gap-3">
          <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="bg-emerald-600 text-white p-2 rounded-xl">
              <Compass className="w-4 h-4" />
            </div>
            <div className="flex-1">
              <div className="flex justify-between text-[11px] font-bold text-emerald-900">
                <span>Progresso Geral</span>
                <span>{progressoPercent}%</span>
              </div>
              <div className="h-2 bg-emerald-200 rounded-full overflow-hidden mt-1.5">
                <div className="h-full bg-emerald-600 rounded-full transition-all duration-500" style={{ width: `${progressoPercent}%` }} />
              </div>
            </div>
          </div>

          <div className="bg-amber-50 border border-amber-200 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="bg-amber-500 text-white p-2 rounded-xl">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-amber-800 uppercase">Combo da Sessão</p>
              <p className="text-sm font-extrabold text-amber-950">{comboSessao}x • Bônus x{multiplicador.toFixed(1)}</p>
            </div>
          </div>

          <div className="bg-indigo-50 border border-indigo-200 rounded-2xl p-3.5 flex items-center gap-3">
            <div className="bg-indigo-600 text-white p-2 rounded-xl">
              <Gift className="w-4 h-4" />
            </div>
            <div>
              <p className="text-[11px] font-bold text-indigo-800 uppercase">Desafio Diário</p>
              <p className="text-xs font-bold text-indigo-950">
                {bonusDiarioResgatado ? '✅ +25 XP resgatado!' : 'Conclua 1 etapa (+25 XP)'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setModuloFiltro(0);
              abrirEtapa(etapaAtualId);
            }}
            className="bg-slate-900 hover:bg-slate-800 text-white rounded-2xl p-3.5 flex items-center justify-center gap-2 text-xs font-bold transition shadow-sm"
          >
            <Zap className="w-4 h-4 text-amber-400" /> Ir para Etapa Atual (#{etapaAtualId})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <span className="text-xs font-bold text-slate-500 mr-1">Visualizar:</span>
          {([
            { id: 0, label: 'Todos os Módulos' },
            { id: 1, label: 'Módulo 1: Despertar' },
            { id: 2, label: 'Módulo 2: Clareza' },
            { id: 3, label: 'Módulo 3: Harmonia' },
          ] as const).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setModuloFiltro(f.id)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition ${
                moduloFiltro === f.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* COLUNA ESQUERDA: Personagem Animado (sem corpo de baixo) + Balão de Fala + Card da Etapa */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-5">
          <div className="bg-white p-6 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center text-center space-y-4">
            <div className="w-full flex items-center justify-between text-xs font-bold text-slate-600 bg-slate-50 px-4 py-2 rounded-2xl border border-slate-200">
              <span className="flex items-center gap-1 text-amber-600">
                <Trophy className="w-4 h-4" /> {xpTotal} XP
              </span>
              <span>{concluidas.length} / {ETAPAS.length} etapas</span>
            </div>

            <div className="relative bg-indigo-50 border border-indigo-200 text-indigo-950 text-xs font-semibold px-4 py-3 rounded-2xl leading-relaxed">
              {falaPersonagem}
            </div>

            {/* Personagem sem a parte de baixo do corpo */}
            <AvatarPreview config={avatarConfig} size={215} mode="full" celebrating={celebrating} />

            <button
              type="button"
              onClick={reiniciarTrilha}
              className="text-xs text-slate-500 hover:text-indigo-700 font-semibold flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Recomeçar Trilha
            </button>
          </div>

          {/* Card Interativo da Etapa Selecionada */}
          <div className="bg-white p-6 rounded-3xl shadow-xl border border-indigo-100 space-y-4">
            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-3">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wide text-indigo-600">
                  Etapa {etapaSelecionada.id} de {ETAPAS.length} • {etapaSelecionada.categoria}
                </span>
                <h3 className="text-lg font-bold text-slate-900">
                  {etapaSelecionada.icone} {etapaSelecionada.titulo}
                </h3>
              </div>
              {concluidas.includes(etapaSelecionada.id) && (
                <span className="bg-emerald-100 text-emerald-800 text-[11px] font-bold px-2.5 py-1 rounded-full shrink-0">
                  Feita ✓
                </span>
              )}
            </div>

            <p className="text-sm text-slate-600">{etapaSelecionada.prompt}</p>

            {/* Tipo: Escolha */}
            {etapaSelecionada.tipo === 'escolha' && etapaSelecionada.opcoes && (
              <div className="grid grid-cols-2 gap-2">
                {etapaSelecionada.opcoes.map((op) => (
                  <button
                    key={op}
                    type="button"
                    onClick={() => setEscolha(op)}
                    className={`py-2.5 px-3 rounded-xl text-xs font-bold border transition ${
                      escolha === op ? 'bg-emerald-50 border-emerald-600 text-emerald-900' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    {op}
                  </button>
                ))}
              </div>
            )}

            {/* Tipo: Respiração */}
            {etapaSelecionada.tipo === 'respiracao' && (
              <div className="flex justify-center">
                <button
                  type="button"
                  disabled={respTimer !== null || respConcluida}
                  onClick={() => setRespTimer(etapaSelecionada.duracaoResp || 4)}
                  className="bg-indigo-600 disabled:bg-slate-200 text-white px-6 py-2.5 rounded-full text-xs font-bold flex items-center gap-2"
                >
                  <Wind className="w-4 h-4" />
                  {respTimer !== null
                    ? `Inspire fundo... ${respTimer}s`
                    : respConcluida
                    ? 'Pausa completa!'
                    : `Iniciar Pausa de ${etapaSelecionada.duracaoResp || 4}s`}
                </button>
              </div>
            )}

            {/* Tipo: Estoura-Sorrisos */}
            {etapaSelecionada.tipo === 'estoura' && (
              <div className="flex flex-wrap gap-2.5 justify-center">
                {['😊', '🌟', '🌿', '🦋', '💛'].map((emoji, idx) => {
                  const estourado = estourados.includes(idx);
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        if (!estourado) {
                          ambientAudio.playChime(500 + idx * 45);
                          setEstourados((prev) => [...prev, idx]);
                        }
                      }}
                      className={`w-12 h-12 rounded-2xl text-xl border-2 transition ${
                        estourado
                          ? 'bg-amber-100 border-amber-400 scale-90 opacity-60'
                          : 'bg-white border-indigo-200 hover:scale-110 shadow-sm'
                      }`}
                    >
                      {estourado ? '✨' : emoji}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tipo: Texto */}
            {etapaSelecionada.tipo === 'texto' && (
              <input
                type="text"
                placeholder={etapaSelecionada.placeholder || 'Escreva aqui...'}
                value={textoInput}
                onChange={(e) => setTextoInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            )}

            {/* Tipo: Caça-Palavras da Paz */}
            {etapaSelecionada.tipo === 'palavras-paz' && (
              <div className="flex flex-wrap gap-2 justify-center">
                {[
                  { w: 'Serenidade', boa: true },
                  { w: 'Pressa', boa: false },
                  { w: 'Acolhimento', boa: true },
                  { w: 'Estresse', boa: false },
                  { w: 'Esperança', boa: true },
                  { w: 'Equilíbrio', boa: true },
                ].map(({ w, boa }) => {
                  const achada = palavrasEncontradas.includes(w);
                  return (
                    <button
                      key={w}
                      type="button"
                      onClick={() => {
                        if (boa && !achada) {
                          ambientAudio.playChime(560);
                          setPalavrasEncontradas((p) => [...p, w]);
                        }
                      }}
                      className={`px-3.5 py-2 rounded-full text-xs font-bold border transition ${
                        achada
                          ? 'bg-emerald-500 border-emerald-600 text-white'
                          : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-indigo-50'
                      }`}
                    >
                      {w}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tipo: Sequência da Natureza */}
            {etapaSelecionada.tipo === 'sequencia' && (
              <div className="space-y-2 text-center">
                <div className="flex justify-center gap-3">
                  {[
                    { icone: '🌸', ordem: 3 },
                    { icone: '🌱', ordem: 0 },
                    { icone: '☀️', ordem: 2 },
                    { icone: '💧', ordem: 1 },
                  ].map((item) => {
                    const feito = sequenciaIdx > item.ordem;
                    return (
                      <button
                        key={item.icone}
                        type="button"
                        onClick={() => {
                          if (sequenciaIdx === item.ordem) {
                            ambientAudio.playChime(480 + item.ordem * 50);
                            setSequenciaIdx((s) => s + 1);
                          }
                        }}
                        className={`w-12 h-12 rounded-2xl text-2xl border-2 transition ${
                          feito
                            ? 'bg-emerald-100 border-emerald-500'
                            : 'bg-white border-slate-200 hover:scale-110'
                        }`}
                      >
                        {item.icone}
                      </button>
                    );
                  })}
                </div>
                <p className="text-[11px] text-slate-500">Progresso: {sequenciaIdx} / 4</p>
              </div>
            )}

            {/* Tipo: Âncora Sensorial */}
            {etapaSelecionada.tipo === 'ancora' && (
              <div className="grid grid-cols-1 gap-2">
                {['👀 Observei uma cor bonita ao redor', '👂 Ouvi um som do ambiente', '🌬️ Senti minha respiração no peito'].map((item) => {
                  const marcado = ancorasMarcadas.includes(item);
                  return (
                    <button
                      key={item}
                      type="button"
                      onClick={() =>
                        setAncorasMarcadas((prev) =>
                          prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item]
                        )
                      }
                      className={`py-2 px-3 rounded-xl text-xs font-bold border text-left transition ${
                        marcado ? 'bg-emerald-50 border-emerald-600 text-emerald-900' : 'bg-white border-slate-200 text-slate-700'
                      }`}
                    >
                      {marcado ? '✓ ' : ''}{item}
                    </button>
                  );
                })}
              </div>
            )}

            {/* Tipo: Troféu */}
            {etapaSelecionada.tipo === 'trofeu' && (
              <div className="text-center py-2">
                <Smile className="w-10 h-10 text-amber-500 mx-auto" />
              </div>
            )}

            <button
              type="button"
              disabled={!podeConcluir()}
              onClick={() => concluirEtapa(etapaSelecionada)}
              className="w-full bg-emerald-600 disabled:bg-slate-200 disabled:text-slate-400 text-white py-2.5 rounded-full text-sm font-bold transition flex items-center justify-center gap-2"
            >
              <Heart className="w-4 h-4" />
              {etapaSelecionada.tipo === 'trofeu' ? 'Resgatar Recompensa' : `Concluir Etapa ${etapaSelecionada.id}`}
            </button>
          </div>
        </div>

        {/* COLUNA DIREITA: Caminho Longo Sinuoso em 3 Módulos */}
        <div className="lg:col-span-7 space-y-6">
          {MODULOS.filter((m) => moduloFiltro === 0 || m.id === moduloFiltro).map((mod) => {
            const etapasDoModulo = ETAPAS.filter((e) => e.modulo === mod.id);
            const concluidasModulo = etapasDoModulo.filter((e) => concluidas.includes(e.id)).length;
            const pctModulo = Math.round((concluidasModulo / etapasDoModulo.length) * 100);
            return (
              <div key={mod.id} className="bg-white rounded-3xl shadow-xl border border-slate-100 overflow-hidden">
                <div className={`bg-gradient-to-r ${mod.cor} px-6 py-4 text-white space-y-2`}>
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-sm sm:text-base !text-white">{mod.titulo}</h3>
                    <span className="text-xs font-bold bg-white/20 px-3 py-1 rounded-full">
                      {concluidasModulo}/{etapasDoModulo.length} ({pctModulo}%)
                    </span>
                  </div>
                  <div className="h-1.5 bg-white/25 rounded-full overflow-hidden">
                    <div className="h-full bg-white rounded-full transition-all duration-500" style={{ width: `${pctModulo}%` }} />
                  </div>
                </div>

                <div className="p-8 flex flex-col items-center space-y-3">
                  {etapasDoModulo.map((etapa, idx) => {
                    const feita = concluidas.includes(etapa.id);
                    const ehAtual = etapa.id === etapaAtualId && !feita;
                    const desbloqueada = feita || etapa.id <= etapaAtualId;
                    const selecionada = etapaAberta === etapa.id;
                    const temProximo = idx < etapasDoModulo.length - 1;

                    return (
                      <React.Fragment key={etapa.id}>
                        <div className={`flex flex-col items-center transition-transform ${etapa.offsetClass}`}>
                          <div className="relative flex items-center justify-center">
                            {ehAtual && (
                              <div className="absolute -left-14 top-1/2 -translate-y-1/2 hidden sm:block animate-bounce">
                                <AvatarPreview config={avatarConfig} size={42} mode="head" className="ring-2 ring-emerald-500 shadow-md" />
                              </div>
                            )}

                            <button
                              type="button"
                              disabled={!desbloqueada}
                              onClick={() => desbloqueada && abrirEtapa(etapa.id)}
                              className={`w-20 h-20 rounded-full flex items-center justify-center text-3xl border-b-4 transition-all ${
                                feita
                                  ? 'bg-emerald-500 border-emerald-700 text-white shadow-lg hover:scale-105'
                                  : ehAtual
                                  ? 'bg-amber-400 border-amber-600 text-white shadow-xl ring-4 ring-amber-200 hover:scale-105 animate-pulse'
                                  : 'bg-slate-200 border-slate-300 text-slate-400 cursor-not-allowed'
                              } ${selecionada ? 'scale-105 ring-4 ring-indigo-300' : ''}`}
                            >
                              {feita ? <CheckCircle2 className="w-8 h-8" /> : desbloqueada ? etapa.icone : <Lock className="w-6 h-6" />}
                            </button>
                          </div>

                          <span className={`mt-2 text-xs font-bold ${desbloqueada ? 'text-slate-800' : 'text-slate-400'}`}>
                            {etapa.titulo}
                          </span>
                          <span className="text-[10px] font-semibold text-indigo-600">
                            {feita ? 'Concluída (Revisar) • ' : ''}{etapa.categoria} • +{etapa.xp} XP
                          </span>
                        </div>
                        {temProximo && (
                          <div
                            className={`w-1 h-5 rounded-full ${
                              feita ? 'bg-emerald-400' : 'border-l-2 border-dashed border-slate-300'
                            }`}
                          />
                        )}
                      </React.Fragment>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
