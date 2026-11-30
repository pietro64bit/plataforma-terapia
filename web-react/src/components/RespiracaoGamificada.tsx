import React, { useState, useEffect, useCallback } from 'react';
import {
  Wind, Play, Pause, RotateCcw, Volume2, VolumeX,
  Flame, Award, Gift, CheckCircle2, Sparkles, Music, Gamepad2, Trophy
} from 'lucide-react';
import { ambientAudio } from '../utils/ambientAudio';
import { AvatarPreview, AVATAR_PADRAO, type AvatarConfig } from './AvatarPersonalizador';

const FASES_BOX = [
  { nome: 'Inspire', duracao: 4, instrucao: 'Puxe o ar suavemente pelo nariz enchendo o abdômen.', escala: 'scale-125', cor: 'bg-emerald-200 border-emerald-500' },
  { nome: 'Segure', duracao: 4, instrucao: 'Mantenha o ar nos pulmões e solte os ombros.', escala: 'scale-125', cor: 'bg-amber-100 border-amber-400' },
  { nome: 'Expire', duracao: 4, instrucao: 'Solte o ar devagar pela boca esvaziando totalmente.', escala: 'scale-90', cor: 'bg-sky-100 border-sky-400' },
  { nome: 'Aguarde', duracao: 4, instrucao: 'Descanse com os pulmões vazios antes do próximo ciclo.', escala: 'scale-90', cor: 'bg-purple-100 border-purple-400' },
];

export interface SeloTitulo {
  id: string;
  titulo: string;
  icone: string;
  requisito: string;
  desbloqueado: boolean;
}

export interface ProgressoBemEstar {
  streakDias: number;
  ultimoDiaPratica: string | null;
  ciclosHoje: number;
  dataHoje: string;
  totalCiclos: number;
  recompensaDiariaResgatada: string | null;
  seloEquipado: string | null;
  melhorBolhas?: number;
  memoriasVencidas?: number;
}

interface RespiracaoGamificadaProps {
  humorRegistradoHoje: boolean;
  avatarPersonalizado: boolean;
  visitouReflexao: boolean;
  avatarConfig?: AvatarConfig;
  onSeloEquipadoChange?: (titulo: string | null) => void;
}

const STORAGE_KEY = 'mastermind_bemestar_progresso_v1';
const getHojeISO = () => new Date().toISOString().split('T')[0];
const getOntemISO = () => {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().split('T')[0];
};

function carregarProgresso(): ProgressoBemEstar {
  const hoje = getHojeISO();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as ProgressoBemEstar;
      const mesmoDia = parsed.dataHoje === hoje;
      const ontem = getOntemISO();
      const streakValido =
        parsed.ultimoDiaPratica === hoje || parsed.ultimoDiaPratica === ontem
          ? parsed.streakDias
          : 0;
      return {
        ...parsed,
        dataHoje: hoje,
        ciclosHoje: mesmoDia ? parsed.ciclosHoje : 0,
        streakDias: streakValido,
      };
    }
  } catch {
    // ignore
  }
  return {
    streakDias: 0,
    ultimoDiaPratica: null,
    ciclosHoje: 0,
    dataHoje: hoje,
    totalCiclos: 0,
    recompensaDiariaResgatada: null,
    seloEquipado: null,
    melhorBolhas: 0,
    memoriasVencidas: 0,
  };
}

// ============================================================================
// MINIGAME 1: ESTOURE AS BOLHAS DA CALMA
// ============================================================================
const PALAVRAS_BOLHAS = ['Calma', 'Paz', 'Leveza', 'Foco', 'Respira', 'Gratidão', 'Coragem', 'Alegria'];
const CORES_BOLHAS = [
  'bg-emerald-200/90 border-emerald-400 text-emerald-900',
  'bg-sky-200/90 border-sky-400 text-sky-900',
  'bg-amber-200/90 border-amber-400 text-amber-900',
  'bg-purple-200/90 border-purple-400 text-purple-900',
  'bg-rose-200/90 border-rose-400 text-rose-900',
];

interface Bolha {
  id: number;
  x: number;
  y: number;
  palavra: string;
  cor: string;
  velocidade: number;
}

function MinigameBolhas({
  recorde,
  onNovoRecorde,
}: {
  recorde: number;
  onNovoRecorde: (pontos: number) => void;
}) {
  const [jogando, setJogando] = useState(false);
  const [pontos, setPontos] = useState(0);
  const [bolhas, setBolhas] = useState<Bolha[]>([]);

  useEffect(() => {
    if (!jogando) return;
    const spawn = setInterval(() => {
      setBolhas((prev) => {
        if (prev.length >= 8) return prev;
        const id = Date.now() + Math.random();
        return [
          ...prev,
          {
            id,
            x: 10 + Math.random() * 74,
            y: 92,
            palavra: PALAVRAS_BOLHAS[Math.floor(Math.random() * PALAVRAS_BOLHAS.length)],
            cor: CORES_BOLHAS[Math.floor(Math.random() * CORES_BOLHAS.length)],
            velocidade: 1.4 + Math.random() * 1.4,
          },
        ];
      });
    }, 750);

    const move = setInterval(() => {
      setBolhas((prev) =>
        prev
          .map((b) => ({ ...b, y: b.y - b.velocidade }))
          .filter((b) => b.y > -12)
      );
    }, 60);

    return () => {
      clearInterval(spawn);
      clearInterval(move);
    };
  }, [jogando]);

  const estourar = (id: number) => {
    ambientAudio.playChime(528 + Math.random() * 160);
    setBolhas((prev) => prev.filter((b) => b.id !== id));
    setPontos((p) => {
      const novo = p + 1;
      if (novo > recorde) onNovoRecorde(novo);
      return novo;
    });
  };

  return (
    <div className="w-full space-y-4 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-700">
        <span>🫧 Pontos: <strong className="text-indigo-700">{pontos}</strong></span>
        <span className="flex items-center gap-1 text-amber-600"><Trophy className="w-3.5 h-3.5" /> Recorde: {recorde}</span>
        <button
          type="button"
          onClick={() => {
            if (!jogando) setPontos(0);
            setJogando((v) => !v);
          }}
          className="bg-emerald-600 text-white px-4 py-1.5 rounded-full text-xs font-semibold"
        >
          {jogando ? 'Pausar Jogo' : 'Jogar Agora'}
        </button>
      </div>

      <div className="relative h-72 w-full rounded-3xl border-2 border-indigo-100 bg-gradient-to-b from-sky-50 via-indigo-50/40 to-emerald-50 overflow-hidden select-none">
        {!jogando && bolhas.length === 0 && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 space-y-2">
            <span className="text-4xl">🫧</span>
            <p className="text-sm font-bold text-slate-700">Estoure as Bolhas da Calma!</p>
            <p className="text-xs text-slate-500 max-w-xs">
              Clique nas bolhas flutuantes para liberar pensamentos leves e relaxar a mente.
            </p>
          </div>
        )}

        {bolhas.map((b) => (
          <button
            key={b.id}
            type="button"
            onClick={() => estourar(b.id)}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 px-3.5 py-2.5 rounded-full border-2 text-[11px] font-extrabold shadow-md hover:scale-110 active:scale-90 transition-transform cursor-pointer ${b.cor}`}
          >
            {b.palavra}
          </button>
        ))}
      </div>
    </div>
  );
}

// ============================================================================
// MINIGAME 2: MEMÓRIA ZEN
// ============================================================================
const PARES_MEMORIA = ['🌿', '☀️', '🦋', '🌈', '🐢', '🌸'];

interface CartaMem {
  uid: number;
  simbolo: string;
  virada: boolean;
  combinada: boolean;
}

function criarBaralho(): CartaMem[] {
  const duplicado = [...PARES_MEMORIA, ...PARES_MEMORIA];
  for (let i = duplicado.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [duplicado[i], duplicado[j]] = [duplicado[j], duplicado[i]];
  }
  return duplicado.map((simbolo, idx) => ({
    uid: idx,
    simbolo,
    virada: false,
    combinada: false,
  }));
}

function MinigameMemoria({
  vitorias,
  onVitoria,
}: {
  vitorias: number;
  onVitoria: () => void;
}) {
  const [cartas, setCartas] = useState<CartaMem[]>(criarBaralho);
  const [selecionadas, setSelecionadas] = useState<number[]>([]);
  const [jogadas, setJogadas] = useState(0);
  const [bloqueado, setBloqueado] = useState(false);

  const venceu = cartas.every((c) => c.combinada);

  const reiniciar = useCallback(() => {
    setCartas(criarBaralho());
    setSelecionadas([]);
    setJogadas(0);
    setBloqueado(false);
  }, []);

  const clicarCarta = (idx: number) => {
    if (bloqueado || cartas[idx].virada || cartas[idx].combinada) return;

    const novas = cartas.map((c, i) => (i === idx ? { ...c, virada: true } : c));
    setCartas(novas);

    const novaSelecao = [...selecionadas, idx];
    setSelecionadas(novaSelecao);

    if (novaSelecao.length === 2) {
      setJogadas((j) => j + 1);
      setBloqueado(true);
      const [i1, i2] = novaSelecao;
      if (novas[i1].simbolo === novas[i2].simbolo) {
        ambientAudio.playChime(659);
        setTimeout(() => {
          setCartas((prev) => {
            const atualizadas = prev.map((c, i) =>
              i === i1 || i === i2 ? { ...c, combinada: true } : c
            );
            if (atualizadas.every((c) => c.combinada)) {
              onVitoria();
            }
            return atualizadas;
          });
          setSelecionadas([]);
          setBloqueado(false);
        }, 350);
      } else {
        setTimeout(() => {
          setCartas((prev) =>
            prev.map((c, i) => (i === i1 || i === i2 ? { ...c, virada: false } : c))
          );
          setSelecionadas([]);
          setBloqueado(false);
        }, 700);
      }
    }
  };

  return (
    <div className="w-full space-y-4 text-center">
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl text-xs font-bold text-slate-700">
        <span>🧠 Jogadas: <strong className="text-indigo-700">{jogadas}</strong></span>
        <span className="flex items-center gap-1 text-emerald-700"><Trophy className="w-3.5 h-3.5" /> Vitórias: {vitorias}</span>
        <button
          type="button"
          onClick={reiniciar}
          className="bg-white border border-slate-200 text-slate-700 px-3.5 py-1.5 rounded-full text-xs font-semibold hover:bg-slate-100"
        >
          Embaralhar
        </button>
      </div>

      {venceu ? (
        <div className="h-64 flex flex-col items-center justify-center bg-emerald-50 border-2 border-emerald-200 rounded-3xl p-6 space-y-3">
          <span className="text-4xl">🎉</span>
          <p className="text-base font-bold text-emerald-900">Parabéns! Você completou em {jogadas} jogadas!</p>
          <button
            type="button"
            onClick={reiniciar}
            className="bg-emerald-600 text-white px-5 py-2 rounded-full text-xs font-bold"
          >
            Jogar Novamente
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-4 gap-2.5 max-w-sm mx-auto">
          {cartas.map((c, idx) => {
            const aberta = c.virada || c.combinada;
            return (
              <button
                key={c.uid}
                type="button"
                onClick={() => clicarCarta(idx)}
                className={`h-16 sm:h-20 rounded-2xl text-2xl font-bold flex items-center justify-center border-2 transition-all duration-300 ${
                  c.combinada
                    ? 'bg-emerald-100 border-emerald-400 scale-95'
                    : aberta
                    ? 'bg-white border-indigo-400 shadow-md'
                    : 'bg-indigo-600 hover:bg-indigo-700 border-indigo-700 text-white shadow-sm cursor-pointer'
                }`}
              >
                {aberta ? c.simbolo : '✨'}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}

// ============================================================================
// COMPONENTE PRINCIPAL
// ============================================================================
export default function RespiracaoGamificada({
  humorRegistradoHoje,
  avatarPersonalizado,
  visitouReflexao,
  avatarConfig = AVATAR_PADRAO,
  onSeloEquipadoChange,
}: RespiracaoGamificadaProps) {
  const [modoAtivo, setModoAtivo] = useState<'respiracao' | 'bolhas' | 'memoria'>('respiracao');

  const [ativa, setAtiva] = useState(false);
  const [faseIdx, setFaseIdx] = useState(0);
  const [segundos, setSegundos] = useState(FASES_BOX[0].duracao);
  const [progresso, setProgresso] = useState<ProgressoBemEstar>(carregarProgresso);

  const [musicaTocando, setMusicaTocando] = useState(false);
  const [somFases, setSomFases] = useState(true);
  const [volume, setVolume] = useState(0.25);
  const [recompensaMsg, setRecompensaMsg] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progresso));
    } catch {
      // ignore
    }
  }, [progresso]);

  useEffect(() => {
    return () => {
      ambientAudio.stop();
    };
  }, []);

  useEffect(() => {
    if (!ativa || modoAtivo !== 'respiracao') return;
    const timer = setInterval(() => {
      setSegundos((prev) => {
        if (prev > 1) return prev - 1;

        const proximoIdx = (faseIdx + 1) % FASES_BOX.length;
        setFaseIdx(proximoIdx);

        if (somFases) {
          ambientAudio.playChime(proximoIdx === 0 ? 528 : 432);
        }

        if (proximoIdx === 0) {
          const hoje = getHojeISO();
          const ontem = getOntemISO();
          setProgresso((p) => {
            let novoStreak = p.streakDias;
            if (p.ultimoDiaPratica !== hoje) {
              novoStreak = p.ultimoDiaPratica === ontem ? p.streakDias + 1 : 1;
            }
            return {
              ...p,
              dataHoje: hoje,
              ultimoDiaPratica: hoje,
              ciclosHoje: p.ciclosHoje + 1,
              totalCiclos: p.totalCiclos + 1,
              streakDias: novoStreak,
            };
          });
        }

        return FASES_BOX[proximoIdx].duracao;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [ativa, faseIdx, modoAtivo, somFases]);

  const toggleMusica = () => {
    if (musicaTocando) {
      ambientAudio.stop();
      setMusicaTocando(false);
    } else {
      const ok = ambientAudio.start();
      setMusicaTocando(ok);
    }
  };

  const faseAtual = FASES_BOX[faseIdx] || FASES_BOX[0];
  const metaDiaria = 3;
  const metaConcluida = progresso.ciclosHoje >= metaDiaria;
  const hojeISO = getHojeISO();
  const jaResgatouHoje = progresso.recompensaDiariaResgatada === hojeISO;

  const selos: SeloTitulo[] = [
    {
      id: 'iniciante',
      titulo: 'Iniciante da Calma',
      icone: '🌱',
      requisito: 'Conclua 1 ciclo de respiração',
      desbloqueado: progresso.totalCiclos >= 1,
    },
    {
      id: 'consciente',
      titulo: 'Respiração Consciente',
      icone: '🌬️',
      requisito: 'Conclua 5 ciclos no total',
      desbloqueado: progresso.totalCiclos >= 5,
    },
    {
      id: 'constancia',
      titulo: 'Constância de Ferro',
      icone: '🔥',
      requisito: 'Mantenha 3 dias seguidos de prática',
      desbloqueado: progresso.streakDias >= 3,
    },
    {
      id: 'guardiao',
      titulo: 'Guardião da Serenidade',
      icone: '🧘',
      requisito: 'Complete 15 ciclos ou 7 dias seguidos',
      desbloqueado: progresso.totalCiclos >= 15 || progresso.streakDias >= 7,
    },
    {
      id: 'bolhas',
      titulo: 'Caçador de Leveza',
      icone: '🫧',
      requisito: 'Estoure 15 bolhas no minigame',
      desbloqueado: (progresso.melhorBolhas || 0) >= 15,
    },
    {
      id: 'memoria',
      titulo: 'Mente Brilhante',
      icone: '🧠',
      requisito: 'Vença 1 partida de Memória Zen',
      desbloqueado: (progresso.memoriasVencidas || 0) >= 1,
    },
    {
      id: 'humor',
      titulo: 'Olhar Interior',
      icone: '☀️',
      requisito: 'Registre seu humor do dia',
      desbloqueado: humorRegistradoHoje,
    },
    {
      id: 'estilo',
      titulo: 'Identidade Única',
      icone: '🎨',
      requisito: 'Personalize seu Avatar',
      desbloqueado: avatarPersonalizado,
    },
    {
      id: 'explorador',
      titulo: 'Explorador da Mente',
      icone: '✨',
      requisito: 'Visite o Espaço de Reflexão',
      desbloqueado: visitouReflexao,
    },
  ];

  const equiparSelo = (titulo: string) => {
    const novo = progresso.seloEquipado === titulo ? null : titulo;
    setProgresso((p) => ({ ...p, seloEquipado: novo }));
    onSeloEquipadoChange?.(novo);
  };

  const resgatarRecompensaDiaria = () => {
    if (!metaConcluida || jaResgatouHoje) return;
    setProgresso((p) => ({
      ...p,
      recompensaDiariaResgatada: hojeISO,
      seloEquipado: 'Selo Especial: Mente Serena Hoje 🏅',
    }));
    onSeloEquipadoChange?.('Selo Especial: Mente Serena Hoje 🏅');
    setRecompensaMsg('Parabéns! Você desbloqueou e equipou o "Selo Especial: Mente Serena Hoje 🏅"!');
  };

  return (
    <section id="respiracao" className="max-w-5xl mx-auto px-6 pt-12 pb-6 space-y-6">
      <div className="bg-white p-6 md:p-10 rounded-3xl shadow-xl border border-slate-100 space-y-8">
        {/* Cabeçalho + Player de Sons da Natureza */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-6">
          <div className="space-y-1.5 text-left">
            <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
              <Wind className="w-4 h-4" /> Bem-Estar, Minigames & Recompensas
            </span>
            <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Respiração & Diversão Zen</h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Pratique respiração guiada ou relaxe com os minigames interativos para desbloquear selos especiais.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 bg-slate-50 border border-slate-200 px-4 py-2.5 rounded-2xl shrink-0">
            <button
              type="button"
              onClick={toggleMusica}
              className={`px-4 py-2 rounded-full text-xs font-semibold flex items-center gap-2 transition ${
                musicaTocando
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-white border border-slate-200 text-slate-700 hover:bg-slate-100'
              }`}
            >
              <Music className="w-3.5 h-3.5" />
              {musicaTocando ? 'Pausar Som da Natureza' : 'Sons da Natureza'}
            </button>
            {musicaTocando && (
              <input
                type="range"
                min={0.05}
                max={0.6}
                step={0.05}
                value={volume}
                onChange={(e) => {
                  const v = parseFloat(e.target.value);
                  setVolume(v);
                  ambientAudio.setVolume(v);
                }}
                title="Volume dos sons da natureza"
                className="w-20 accent-indigo-600 cursor-pointer"
              />
            )}
            <button
              type="button"
              onClick={() => setSomFases((s) => !s)}
              title={somFases ? 'Desativar efeitos sonoros' : 'Ativar efeitos sonoros'}
              className="p-2 rounded-full bg-white border border-slate-200 text-slate-600 hover:text-indigo-600"
            >
              {somFases ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Painel Superior */}
        <div className="grid lg:grid-cols-12 gap-8 items-center">
          {/* Esquerda: Abas (Respiração Quadrada + 2 Minigames Divertidos) */}
          <div className="lg:col-span-7 flex flex-col items-center text-center space-y-5">
            <div className="flex flex-wrap justify-center gap-2">
              <button
                type="button"
                onClick={() => setModoAtivo('respiracao')}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                  modoAtivo === 'respiracao'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Wind className="w-3.5 h-3.5" /> Quadrada (4-4-4-4)
              </button>
              <button
                type="button"
                onClick={() => { setAtiva(false); setModoAtivo('bolhas'); }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                  modoAtivo === 'bolhas'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Gamepad2 className="w-3.5 h-3.5" /> Bolhas da Calma
              </button>
              <button
                type="button"
                onClick={() => { setAtiva(false); setModoAtivo('memoria'); }}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition flex items-center gap-1.5 ${
                  modoAtivo === 'memoria'
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" /> Memória Zen
              </button>
            </div>

            {modoAtivo === 'respiracao' && (
              <>
                <p className="text-xs text-slate-500">Equilíbrio rápido para foco e controle da ansiedade.</p>
                <div className="h-48 flex items-center justify-center relative">
                  <div
                    className={`w-36 h-36 rounded-full border-4 flex flex-col items-center justify-center transition-all duration-1000 ease-in-out shadow-inner ${faseAtual.cor} ${
                      ativa ? faseAtual.escala : 'scale-100'
                    }`}
                  >
                    <span className="text-base font-bold text-slate-800">{faseAtual.nome}</span>
                    <span className="text-3xl font-extrabold text-slate-900">{segundos}s</span>
                  </div>
                </div>

                <p className="text-sm font-medium text-slate-700 max-w-md min-h-[2.5rem]">{faseAtual.instrucao}</p>

                <div className="flex flex-wrap justify-center gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      const proximo = !ativa;
                      setAtiva(proximo);
                      if (proximo && somFases) ambientAudio.playChime(528);
                    }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white px-6 py-2.5 rounded-full text-sm font-semibold transition flex items-center gap-2 shadow-sm"
                  >
                    {ativa ? <><Pause className="w-4 h-4" /> Pausar</> : <><Play className="w-4 h-4" /> Iniciar Sessão</>}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setAtiva(false);
                      setFaseIdx(0);
                      setSegundos(FASES_BOX[0].duracao);
                    }}
                    className="bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 px-5 py-2.5 rounded-full text-sm font-semibold transition flex items-center gap-2"
                  >
                    <RotateCcw className="w-4 h-4" /> Reiniciar
                  </button>
                </div>
              </>
            )}

            {modoAtivo === 'bolhas' && (
              <MinigameBolhas
                recorde={progresso.melhorBolhas || 0}
                onNovoRecorde={(pontos) =>
                  setProgresso((p) => ({ ...p, melhorBolhas: Math.max(p.melhorBolhas || 0, pontos) }))
                }
              />
            )}

            {modoAtivo === 'memoria' && (
              <MinigameMemoria
                vitorias={progresso.memoriasVencidas || 0}
                onVitoria={() =>
                  setProgresso((p) => ({ ...p, memoriasVencidas: (p.memoriasVencidas || 0) + 1 }))
                }
              />
            )}
          </div>

          {/* Direita: Ofensiva + Meta Diária + Recompensa do Dia */}
          <div className="lg:col-span-5 space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div className="bg-amber-50 border border-amber-200 p-4 rounded-2xl text-center">
                <div className="flex items-center justify-center gap-1.5 text-amber-600 font-bold text-xs uppercase">
                  <Flame className="w-4 h-4" /> Ofensiva
                </div>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">
                  {progresso.streakDias} {progresso.streakDias === 1 ? 'dia' : 'dias'}
                </p>
              </div>
              <div className="bg-indigo-50 border border-indigo-200 p-4 rounded-2xl text-center">
                <div className="flex items-center justify-center gap-1.5 text-indigo-600 font-bold text-xs uppercase">
                  <Sparkles className="w-4 h-4" /> Total
                </div>
                <p className="text-2xl font-extrabold text-slate-900 mt-1">{progresso.totalCiclos} ciclos</p>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 p-4 rounded-2xl space-y-3">
              <div className="flex items-center justify-between text-xs font-bold text-slate-700">
                <span>Meta Diária de Respiração</span>
                <span>
                  {Math.min(progresso.ciclosHoje, metaDiaria)} / {metaDiaria} ciclos
                </span>
              </div>
              <div className="w-full h-2.5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-emerald-500 transition-all duration-500 rounded-full"
                  style={{ width: `${Math.min(100, (progresso.ciclosHoje / metaDiaria) * 100)}%` }}
                />
              </div>

              <button
                type="button"
                disabled={!metaConcluida || jaResgatouHoje}
                onClick={resgatarRecompensaDiaria}
                className={`w-full py-2.5 px-4 rounded-full text-xs font-bold flex items-center justify-center gap-2 transition ${
                  jaResgatouHoje
                    ? 'bg-emerald-100 text-emerald-800 cursor-default'
                    : metaConcluida
                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-sm'
                    : 'bg-slate-200 text-slate-500 cursor-not-allowed'
                }`}
              >
                <Gift className="w-4 h-4" />
                {jaResgatouHoje
                  ? 'Recompensa Diária Resgatada!'
                  : metaConcluida
                  ? 'Resgatar Selo Especial do Dia'
                  : `Faltam ${metaDiaria - progresso.ciclosHoje} ciclo(s) para o Selo do Dia`}
              </button>

              {recompensaMsg && (
                <p className="text-[11px] text-emerald-700 font-medium text-center">{recompensaMsg}</p>
              )}
            </div>
          </div>
        </div>

        {/* Trilha de Evolução + Coleção de Selos de Título */}
        <div className="border-t border-slate-100 pt-6 space-y-6">
          {/* Trilha Visual com o Avatar Avançando */}
          {(() => {
            const totalSelos = selos.length;
            const desbloqueados = selos.filter((s) => s.desbloqueado).length;
            const pct = Math.round((desbloqueados / totalSelos) * 100);
            const marcos = [
              { label: 'Início', qtd: 0, icone: '🌱' },
              { label: 'Despertar', qtd: 2, icone: '🌬️' },
              { label: 'Equilíbrio', qtd: 4, icone: '☀️' },
              { label: 'Harmonia', qtd: 6, icone: '🧘' },
              { label: 'Mestre Zen', qtd: totalSelos, icone: '👑' },
            ];
            return (
              <div className="bg-gradient-to-r from-indigo-50/70 via-emerald-50/60 to-amber-50/70 border border-indigo-100 p-5 rounded-3xl space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      🗺️ Trilha do Bem-Estar
                    </h3>
                    <p className="text-[11px] text-slate-500">
                      Seu avatar avança pela trilha conforme você conclui tarefas e desbloqueia conquistas!
                    </p>
                  </div>
                  <span className="text-xs font-extrabold text-indigo-700 bg-white px-3 py-1 rounded-full border border-indigo-100">
                    {desbloqueados} / {totalSelos} conquistas ({pct}%)
                  </span>
                </div>

                {/* Barra da Trilha + Avatar Móvel */}
                <div className="relative pt-10 pb-2 px-3">
                  {/* Avatar posicionado no progresso atual */}
                  <div
                    className="absolute top-0 -translate-x-1/2 transition-all duration-700 ease-out z-10 flex flex-col items-center"
                    style={{ left: `${Math.max(6, Math.min(94, pct))}%` }}
                  >
                    <AvatarPreview config={avatarConfig} size={42} mode="head" className="ring-2 ring-white shadow-lg" />
                    <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-l-transparent border-r-transparent border-t-indigo-400 mt-0.5" />
                  </div>

                  {/* Linha de Progresso */}
                  <div className="w-full h-3 bg-white/90 rounded-full border border-indigo-100 overflow-hidden shadow-inner">
                    <div
                      className="h-full bg-gradient-to-r from-emerald-400 via-indigo-500 to-amber-400 transition-all duration-700 rounded-full"
                      style={{ width: `${pct}%` }}
                    />
                  </div>

                  {/* Marcos da Trilha */}
                  <div className="flex justify-between items-start mt-2.5">
                    {marcos.map((m) => {
                      const alcancado = desbloqueados >= m.qtd;
                      return (
                        <div key={m.label} className="flex flex-col items-center text-center w-14">
                          <span className={`text-base transition ${alcancado ? 'scale-110' : 'opacity-40 grayscale'}`}>
                            {m.icone}
                          </span>
                          <span className={`text-[10px] font-bold mt-0.5 ${alcancado ? 'text-slate-800' : 'text-slate-400'}`}>
                            {m.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })()}

          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <Award className="w-5 h-5 text-indigo-600" /> Selos de Título & Conquistas
            </h3>
            <span className="text-xs text-slate-500">
              Clique em um selo desbloqueado para exibi-lo no seu perfil
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {selos.map((selo) => {
              const equipado = progresso.seloEquipado === `${selo.icone} ${selo.titulo}`;
              return (
                <button
                  key={selo.id}
                  type="button"
                  disabled={!selo.desbloqueado}
                  onClick={() => selo.desbloqueado && equiparSelo(`${selo.icone} ${selo.titulo}`)}
                  className={`p-3.5 rounded-2xl border text-left transition flex items-start gap-3 ${
                    equipado
                      ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                      : selo.desbloqueado
                      ? 'bg-white border-slate-200 hover:border-indigo-400 shadow-sm cursor-pointer'
                      : 'bg-slate-50 border-slate-100 opacity-55 cursor-not-allowed'
                  }`}
                >
                  <span className="text-2xl leading-none">{selo.icone}</span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-1">
                      <p className="text-xs font-bold text-slate-800 truncate">{selo.titulo}</p>
                      {selo.desbloqueado && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />}
                    </div>
                    <p className="text-[11px] text-slate-500 mt-0.5">{selo.requisito}</p>
                    {equipado && (
                      <span className="inline-block mt-1 text-[10px] font-bold text-amber-700 uppercase">
                        Equipado
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
