import React from 'react';
import { Clock, Trophy, Calendar, Wind, Flame, Gem, Palette, Map, Settings, ShieldCheck } from 'lucide-react';
import { AvatarPreview, ITENS_RAROS_TRILHA, type AvatarConfig } from './AvatarPersonalizador';

interface PerfilCompletoProps {
  nomeUsuario: string;
  emailUsuario: string;
  avatarConfig: AvatarConfig;
  seloEquipado: string | null;
  tempoOnlineSegundos: number;
  totalAgendamentos: number;
  onIrPara: (pagina: 'avatar' | 'trilha' | 'config') => void;
}

function formatarTempo(totalSegundos: number): string {
  const h = Math.floor(totalSegundos / 3600);
  const m = Math.floor((totalSegundos % 3600) / 60);
  const s = totalSegundos % 60;
  if (h > 0) return `${h}h ${m}m ${s}s`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

export default function PerfilCompleto({
  nomeUsuario,
  emailUsuario,
  avatarConfig,
  seloEquipado,
  tempoOnlineSegundos,
  totalAgendamentos,
  onIrPara,
}: PerfilCompletoProps) {
  const etapasConcluidas: number[] = (() => {
    try {
      const raw = localStorage.getItem('mastermind_trilha_duolingo_v2');
      if (raw) return JSON.parse(raw) as number[];
    } catch { /* ignore */ }
    return [];
  })();

  const bemEstar = (() => {
    try {
      const raw = localStorage.getItem('mastermind_bemestar_progresso_v1');
      if (raw) return JSON.parse(raw) as { streakDias?: number; totalCiclos?: number };
    } catch { /* ignore */ }
    return {};
  })();

  const rarosDesbloqueados = ITENS_RAROS_TRILHA.filter((i) =>
    etapasConcluidas.includes(i.etapaNecessaria)
  ).length;
  const nivel = Math.max(1, Math.floor(etapasConcluidas.length / 3) + 1);

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-8 animate-fade-in">
      <div className="bg-white p-8 md:p-10 rounded-3xl shadow-xl border border-slate-100 flex flex-col md:flex-row items-center gap-8">
        <AvatarPreview config={avatarConfig} size={170} mode="full" />

        <div className="flex-1 text-center md:text-left space-y-3">
          <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
            <span className="bg-indigo-50 text-indigo-700 text-xs font-bold px-3 py-1 rounded-full border border-indigo-200">
              Nível {nivel} • Bem-Estar
            </span>
            {seloEquipado && (
              <span className="bg-amber-50 text-amber-800 text-xs font-bold px-3 py-1 rounded-full border border-amber-200">
                {seloEquipado}
              </span>
            )}
          </div>

          <h2 className="text-3xl font-bold text-slate-900">{nomeUsuario}</h2>
          <p className="text-sm text-slate-500 flex items-center justify-center md:justify-start gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-600" /> {emailUsuario || 'Visitante'}
          </p>

          <div className="flex flex-wrap justify-center md:justify-start gap-2.5 pt-2">
            <button
              type="button"
              onClick={() => onIrPara('avatar')}
              className="bg-emerald-600 text-white px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5"
            >
              <Palette className="w-3.5 h-3.5" /> Editar Avatar
            </button>
            <button
              type="button"
              onClick={() => onIrPara('trilha')}
              className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50"
            >
              <Map className="w-3.5 h-3.5" /> Continuar Trilha
            </button>
            <button
              type="button"
              onClick={() => onIrPara('config')}
              className="bg-white border border-slate-200 text-slate-700 px-4 py-2 rounded-full text-xs font-bold flex items-center gap-1.5 hover:bg-slate-50"
            >
              <Settings className="w-3.5 h-3.5" /> Temas & Cores
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas Completas */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-indigo-600 flex items-center gap-1.5 uppercase">
            <Clock className="w-4 h-4" /> Tempo Online
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{formatarTempo(tempoOnlineSegundos)}</p>
          <p className="text-[11px] text-slate-500">Tempo dedicado ao seu bem-estar</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-emerald-600 flex items-center gap-1.5 uppercase">
            <Trophy className="w-4 h-4" /> Trilha de Bem-Estar
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{etapasConcluidas.length} / 18</p>
          <p className="text-[11px] text-slate-500">Etapas concluídas na jornada</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-amber-600 flex items-center gap-1.5 uppercase">
            <Flame className="w-4 h-4" /> Ofensiva Diária
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{bemEstar.streakDias || 0} dias</p>
          <p className="text-[11px] text-slate-500">Sequência contínua de prática</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-sky-600 flex items-center gap-1.5 uppercase">
            <Wind className="w-4 h-4" /> Ciclos Respiração
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{bemEstar.totalCiclos || 0}</p>
          <p className="text-[11px] text-slate-500">Sessões guiadas concluídas</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-purple-600 flex items-center gap-1.5 uppercase">
            <Gem className="w-4 h-4" /> Itens Raros
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{rarosDesbloqueados} / {ITENS_RAROS_TRILHA.length}</p>
          <p className="text-[11px] text-slate-500">Acessórios especiais da Trilha</p>
        </div>

        <div className="bg-white p-6 rounded-3xl shadow-md border border-slate-100 space-y-1">
          <span className="text-xs font-bold text-rose-600 flex items-center gap-1.5 uppercase">
            <Calendar className="w-4 h-4" /> Agendamentos
          </span>
          <p className="text-2xl font-extrabold text-slate-900">{totalAgendamentos}</p>
          <p className="text-[11px] text-slate-500">Solicitações registradas</p>
        </div>
      </div>
    </div>
  );
}
