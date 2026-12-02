import EspacoReflexao from './EspacoReflexao';
import RespiracaoGamificada from './components/RespiracaoGamificada';
import AvatarPersonalizador, { AvatarPreview, AVATAR_PADRAO, type AvatarConfig } from './components/AvatarPersonalizador';
import ModalCadastroProfissional from './components/ModalCadastroProfissional';
import TrilhaDuolingo from './components/TrilhaDuolingo';
import PerfilCompleto from './components/PerfilCompleto';
import ConfiguracoesTema, { TEMA_PADRAO, type SiteThemeConfig } from './components/ConfiguracoesTema';
import DecoracaoTema from './components/DecoracaoTema';
import MascotesSantuario from './components/MascotesSantuario';
import MuralConquistas from './components/MuralConquistas';
import React, { useState, useEffect, useCallback } from 'react';
import {
  HeartHandshake, Calendar, ShieldCheck, ArrowRight,
  User, Mail, FileText, CheckCircle2, LogIn, LogOut, Lock, X, Eye, EyeOff,
  Clock, Video, Trash2, Sparkles, Stethoscope, Palette, Bell, Map, Settings, PawPrint, Trophy
} from 'lucide-react';
import {
  useSession,
  signIn,
  signUp,
  signOut,
  requestPasswordReset,
  translateAuthError,
} from './lib/authClient';
import {
  listarProfissionais,
  listarAgendamentos,
  criarAgendamento,
  excluirAgendamento,
  ApiError,
  type AgendamentoDTO,
} from './lib/apiClient';

interface ProfissionalItem {
  id: string;
  nome: string;
  crpCrm: string;
  especialidades: string[];
  modalidade: string;
  bio?: string;
  fromApi?: boolean;
}

/**
 * Fallback list of default professionals shown when the backend has no records or is unavailable.
 */
const PROFISSIONAIS_BASE: ProfissionalItem[] = [
  {
    id: 'padrao-1',
    nome: 'Dra. Helena Vasconcelos',
    crpCrm: 'CRP 06/142890',
    especialidades: ['Ansiedade e Estresse', 'Autoconhecimento'],
    modalidade: 'Online',
    bio: 'Psicóloga clínica com foco em Terapia Cognitivo-Comportamental e regulação emocional.',
  },
  {
    id: 'padrao-2',
    nome: 'Dr. Tiago Mendonça',
    crpCrm: 'CRP 05/88312',
    especialidades: ['Produtividade e Foco nos Estudos', 'Apoio Emocional Geral'],
    modalidade: 'Híbrido',
    bio: 'Psicólogo e psicanalista focado em rotina saudável, carreira e equilíbrio mental.',
  },
  {
    id: 'padrao-3',
    nome: 'Dra. Beatriz Nogueira',
    crpCrm: 'CRM 194520-SP',
    especialidades: ['Ansiedade e Estresse', 'Apoio Emocional Geral'],
    modalidade: 'Online',
    bio: 'Atendimento humanizado integrativo para acolhimento de crises, sono e bem-estar.',
  },
];

/**
 * Merges professionals returned by the API with deduplicated fallback entries.
 */
function mergeProfissionaisComFallback(
  doBanco: Awaited<ReturnType<typeof listarProfissionais>>,
): { combinados: ProfissionalItem[]; primeiroDoBancoId: string | null } {
  const formatados: ProfissionalItem[] = doBanco.map((prof) => ({
    id: prof.id,
    nome: prof.nome || 'Especialista',
    crpCrm: prof.crpCrm || 'Registro Verificado',
    especialidades:
      Array.isArray(prof.especialidades) && prof.especialidades.length > 0
        ? prof.especialidades
        : ['Apoio Emocional Geral'],
    modalidade: prof.modalidade || 'Online',
    bio: prof.bio ?? '',
    fromApi: true,
  }));

  const idsExistentes = new Set(formatados.map((p) => p.id));
  const registrosExistentes = new Set(
    formatados.map((p) => p.crpCrm.trim().toUpperCase()),
  );
  const fallbackUnicos = PROFISSIONAIS_BASE.filter(
    (base) =>
      !idsExistentes.has(base.id) &&
      !registrosExistentes.has(base.crpCrm.trim().toUpperCase()),
  );

  return {
    combinados: [...formatados, ...fallbackUnicos],
    primeiroDoBancoId: formatados[0]?.id ?? null,
  };
}

export default function App() {
  const { data: sessionData } = useSession();
  const usuario = sessionData?.user ?? null;
  const [paginaAtual, setPaginaAtual] = useState<'home' | 'reflexao' | 'avatar' | 'mascotes' | 'trilha' | 'conquistas' | 'perfil' | 'config'>('home');
  const [modalProfissionalAberto, setModalProfissionalAberto] = useState(false);

  const [profissionais, setProfissionais] = useState<ProfissionalItem[]>(PROFISSIONAIS_BASE);
  const [profissionalSelecionadoId, setProfissionalSelecionadoId] = useState<string>('padrao-1');

  // Reload active professionals from the API on demand (e.g., after registering a new professional).
  const carregarProfissionais = useCallback(async () => {
    try {
      const doBanco = await listarProfissionais();
      const { combinados, primeiroDoBancoId } = mergeProfissionaisComFallback(doBanco);
      setProfissionais(combinados);
      if (primeiroDoBancoId) {
        setProfissionalSelecionadoId(primeiroDoBancoId);
      }
    } catch {
      // Silently fall back to base professionals so the landing page stays usable offline.
      setProfissionais(PROFISSIONAIS_BASE);
    }
  }, []);

  useEffect(() => {
    let active = true;
    listarProfissionais()
      .then((doBanco) => {
        if (!active) return;
        const { combinados, primeiroDoBancoId } = mergeProfissionaisComFallback(doBanco);
        setProfissionais(combinados);
        if (primeiroDoBancoId) {
          setProfissionalSelecionadoId(primeiroDoBancoId);
        }
      })
      .catch(() => {
        if (!active) return;
        setProfissionais(PROFISSIONAIS_BASE);
      });
    return () => {
      active = false;
    };
  }, []);

  // Tempo Online & Tema do Site
  const [tempoOnlineSegundos, setTempoOnlineSegundos] = useState<number>(() => {
    const salvo = Number(localStorage.getItem('mastermind_tempo_online_v1') || '0');
    return Number.isFinite(salvo) ? salvo : 0;
  });

  const [siteTheme, setSiteTheme] = useState<SiteThemeConfig>(() => {
    try {
      const saved = localStorage.getItem('mastermind_site_theme_v1');
      if (saved) return JSON.parse(saved) as SiteThemeConfig;
    } catch { /* ignore */ }
    return TEMA_PADRAO;
  });

  useEffect(() => {
    const id = setInterval(() => {
      setTempoOnlineSegundos((prev) => {
        const next = prev + 1;
        if (next % 5 === 0) localStorage.setItem('mastermind_tempo_online_v1', String(next));
        return next;
      });
    }, 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--mm-roxo', siteTheme.corPrimaria);
    root.style.setProperty('--mm-laranja', siteTheme.corDestaque);
    root.style.setProperty('--mm-fundo-pagina', siteTheme.fundoPagina);
    root.style.setProperty('--mm-texto', siteTheme.corTexto);
    root.style.filter = siteTheme.saturacao !== 100 ? `saturate(${siteTheme.saturacao}%)` : '';
    try {
      localStorage.setItem('mastermind_site_theme_v1', JSON.stringify(siteTheme));
    } catch { /* ignore */ }
  }, [siteTheme]);

  // Barra de Notificações
  type Notificacao = { id: number; titulo: string; mensagem: string; hora: string; lida: boolean };
  const [notifAberto, setNotifAberto] = useState(false);
  const [notificacoes, setNotificacoes] = useState<Notificacao[]>([
    {
      id: 1,
      titulo: 'Bem-vindo(a) ao Master Mind!',
      mensagem: 'Explore a nova Trilha de Autoconhecimento e personalize seu Avatar.',
      hora: 'Agora',
      lida: false,
    },
  ]);

  const adicionarNotificacao = (titulo: string, mensagem: string) => {
    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setNotificacoes((prev) => [{ id: Date.now(), titulo, mensagem, hora, lida: false }, ...prev.slice(0, 14)]);
  };

  const naoLidas = notificacoes.filter((n) => !n.lida).length;
  const [avatarReagindo, setAvatarReagindo] = useState(false);

  const reagirAvatar = () => {
    setAvatarReagindo(true);
    setTimeout(() => setAvatarReagindo(false), 2200);
  };

  // Eventos Especiais Aleatórios de Bônus na Trilha (a cada 10 minutos)
  type EventoBonus = { icone: string; titulo: string; mensagem: string; badge: string };
  const EVENTOS_BONUS_TRILHA: EventoBonus[] = [
    {
      icone: '🌟',
      titulo: 'Chuva de XP em Dobro!',
      mensagem: 'Complete qualquer etapa da Trilha agora e ganhe energia extra!',
      badge: 'Bônus 2x XP',
    },
    {
      icone: '💎',
      titulo: 'Baú Relâmpago na Trilha!',
      mensagem: 'Avance uma etapa hoje para ficar mais perto dos Acessórios Raros!',
      badge: 'Item Raro',
    },
    {
      icone: '🦋',
      titulo: 'Hora da Serenidade!',
      mensagem: 'Momento especial na Trilha: faça uma pausa de respiração e ganhe +25 XP!',
      badge: '+25 XP Bônus',
    },
    {
      icone: '🔥',
      titulo: 'Impulso de Ofensiva!',
      mensagem: 'Mantenha sua constância na Trilha e faça seu avatar comemorar!',
      badge: 'Evento Especial',
    },
    {
      icone: '🌈',
      titulo: 'Arco-Íris da Calma!',
      mensagem: 'Um evento raro apareceu na sua Trilha de Bem-Estar. Aproveite agora!',
      badge: 'Raro',
    },
  ];
  const [eventoBonusAtivo, setEventoBonusAtivo] = useState<EventoBonus | null>(null);

  useEffect(() => {
    const dispararEventoAleatorio = () => {
      const ev = EVENTOS_BONUS_TRILHA[Math.floor(Math.random() * EVENTOS_BONUS_TRILHA.length)];
      setEventoBonusAtivo(ev);
      adicionarNotificacao(`${ev.icone} ${ev.titulo}`, ev.mensagem);
      setTimeout(() => {
        setEventoBonusAtivo((atual) => (atual?.titulo === ev.titulo ? null : atual));
      }, 12000);
    };

    const primeiroTimer = setTimeout(dispararEventoAleatorio, 10000);
    const intervalo10Min = setInterval(dispararEventoAleatorio, 10 * 60 * 1000);
    return () => {
      clearTimeout(primeiroTimer);
      clearInterval(intervalo10Min);
    };
  }, []);

  const [avatarConfig, setAvatarConfig] = useState<AvatarConfig>(() => {
    try {
      const saved = localStorage.getItem('mastermind_avatar_config_v1');
      if (saved) return JSON.parse(saved) as AvatarConfig;
    } catch { /* ignore */ }
    return AVATAR_PADRAO;
  });
  const [avatarPersonalizado, setAvatarPersonalizado] = useState<boolean>(() => {
    return localStorage.getItem('mastermind_avatar_editado_v1') === 'true';
  });
  const [visitouReflexao, setVisitouReflexao] = useState(false);
  const [seloEquipado, setSeloEquipado] = useState<string | null>(() => {
    try {
      const saved = localStorage.getItem('mastermind_bemestar_progresso_v1');
      if (saved) return (JSON.parse(saved) as { seloEquipado?: string | null }).seloEquipado || null;
    } catch { /* ignore */ }
    return null;
  });

  const atualizarAvatar = (novo: AvatarConfig) => {
    setAvatarConfig(novo);
    setAvatarPersonalizado(true);
    try {
      localStorage.setItem('mastermind_avatar_config_v1', JSON.stringify(novo));
      localStorage.setItem('mastermind_avatar_editado_v1', 'true');
    } catch { /* ignore */ }
  };

  const [modalAberto, setModalAberto] = useState(false);
  const [modoCadastro, setModoCadastro] = useState(false);
  const [authNome, setAuthNome] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authSenha, setAuthSenha] = useState('');
  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [authErro, setAuthErro] = useState('');
  const [authAviso, setAuthAviso] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const [humor, setHumor] = useState<string | null>(null);
  const [modalidade, setModalidade] = useState<'Online (Videochamada)' | 'Presencial'>('Online (Videochamada)');
  const [turnoPreferencial, setTurnoPreferencial] = useState('Manhã (08h–12h)');
  const [dataPreferencial, setDataPreferencial] = useState('');
  const [experienciaTerapia, setExperienciaTerapia] = useState('Primeira vez na terapia');
  const [terapiaTipo, setTerapiaTipo] = useState('Ansiedade e Estresse');
  const [relato, setRelato] = useState('');
  const [loading, setLoading] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  // User appointments loaded from the REST API.
  const [agendamentos, setAgendamentos] = useState<AgendamentoDTO[]>([]);
  const [carregandoAgendamentos, setCarregandoAgendamentos] = useState(false);
  const [agendamentoErro, setAgendamentoErro] = useState('');

  const carregarAgendamentos = useCallback(async () => {
    setCarregandoAgendamentos(true);
    setAgendamentoErro('');
    try {
      const lista = await listarAgendamentos();
      const ordenada = [...lista].sort((a, b) =>
        (b.createdAt || '').localeCompare(a.createdAt || ''),
      );
      setAgendamentos(ordenada);
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Não foi possível carregar seus agendamentos agora.';
      setAgendamentoErro(message);
    } finally {
      setCarregandoAgendamentos(false);
    }
  }, []);

  useEffect(() => {
    const userId = usuario?.id;
    if (!userId) return;

    let active = true;
    listarAgendamentos()
      .then((lista) => {
        if (!active) return;
        const ordenada = [...lista].sort((a, b) =>
          (b.createdAt || '').localeCompare(a.createdAt || ''),
        );
        setAgendamentos(ordenada);
        setAgendamentoErro('');
      })
      .catch((error: unknown) => {
        if (!active) return;
        const message =
          error instanceof ApiError
            ? error.message
            : 'Não foi possível carregar seus agendamentos agora.';
        setAgendamentoErro(message);
      })
      .finally(() => {
        if (active) {
          setCarregandoAgendamentos(false);
        }
      });

    return () => {
      active = false;
    };
  }, [usuario?.id]);

  const handleAutenticacao = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthErro('');
    setAuthAviso('');

    const emailLimpo = authEmail.trim();

    if (modoCadastro) {
      if (!authNome.trim()) {
        setAuthErro('Por favor, informe seu nome.');
        return;
      }
      if (authSenha.length < 8) {
        setAuthErro('A senha deve ter pelo menos 8 caracteres.');
        return;
      }
    }

    setAuthLoading(true);
    try {
      if (modoCadastro) {
        const { error } = await signUp.email({
          name: authNome.trim(),
          email: emailLimpo,
          password: authSenha,
        });
        if (error) {
          setAuthErro(translateAuthError(error));
          return;
        }
      } else {
        const { error } = await signIn.email({
          email: emailLimpo,
          password: authSenha,
        });
        if (error) {
          setAuthErro(translateAuthError(error));
          return;
        }
      }

      setModalAberto(false);
      setAuthNome('');
      setAuthEmail('');
      setAuthSenha('');
    } catch {
      setAuthErro('Não foi possível concluir a autenticação. Tente novamente em instantes.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRecuperarSenha = async () => {
    setAuthErro('');
    setAuthAviso('');
    const emailLimpo = authEmail.trim();

    if (!emailLimpo) {
      setAuthErro('Digite seu e-mail no campo acima antes de clicar em "Esqueci minha senha".');
      return;
    }

    setAuthLoading(true);
    try {
      const { error } = await requestPasswordReset(emailLimpo);
      if (error) {
        setAuthErro(translateAuthError(error));
        return;
      }
      setAuthAviso(
        'Se existir uma conta associada a este e-mail, enviaremos um link de redefinição de senha.',
      );
    } catch {
      setAuthErro('Não foi possível enviar o e-mail de recuperação agora. Tente novamente.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
      setAgendamentos([]);
    } catch (error) {
      console.error('Failed to sign out:', error);
    }
  };

  const handleSubmitAgendamento = async (e: React.FormEvent) => {
    e.preventDefault();
    setAgendamentoErro('');

    if (!usuario) {
      setModoCadastro(false);
      setAuthErro('Entre na sua conta para confirmar seu agendamento.');
      setModalAberto(true);
      return;
    }
    if (!dataPreferencial) {
      setAgendamentoErro('Por favor, selecione uma data preferencial para sua sessão.');
      return;
    }

    const profEscolhido =
      profissionais.find((p) => p.id === profissionalSelecionadoId) || profissionais[0];

    setLoading(true);
    try {
      await criarAgendamento({
        nome: usuario.name || 'Paciente',
        email: usuario.email || '',
        terapiaTipo,
        relato: relato.trim() || null,
        humorDoDia: humor || 'Não informado',
        profissionalId: profEscolhido?.fromApi ? profEscolhido.id : null,
        profissionalNome: profEscolhido?.nome || 'A definir na triagem',
      });
      setSucesso(true);
      setRelato('');
      await carregarAgendamentos();
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Não foi possível salvar seu agendamento agora. Tente novamente.';
      setAgendamentoErro(message);
    } finally {
      setLoading(false);
    }
  };

  const handleCancelarAgendamento = async (id: string) => {
    setAgendamentoErro('');
    try {
      await excluirAgendamento(id);
      setAgendamentos((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      const message =
        error instanceof ApiError
          ? error.message
          : 'Não foi possível cancelar este agendamento agora.';
      setAgendamentoErro(message);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans relative">
      <DecoracaoTema temaId={siteTheme.temaId} />
      {/* Header / Navbar */}
      <header className="bg-white/80 backdrop-blur-md border-b border-emerald-100 sticky top-0 z-40">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <button
            onClick={() => setPaginaAtual('home')}
            className="flex items-center gap-2 text-left"
          >
            <div className="bg-emerald-100 p-2 rounded-xl text-emerald-700">
              <HeartHandshake className="w-6 h-6" />
            </div>
            <span className="text-xl font-bold text-emerald-900 tracking-tight">Equilíbrio & Mente</span>
          </button>

          <nav className="hidden lg:flex gap-5 text-sm font-medium text-slate-600">
            <button
              onClick={() => setPaginaAtual('home')}
              className={`transition ${paginaAtual === 'home' ? 'text-emerald-700 font-bold' : 'hover:text-emerald-700'}`}
            >
              Início & Agendamento
            </button>
            <button
              onClick={() => { setPaginaAtual('reflexao'); setVisitouReflexao(true); }}
              className={`transition ${paginaAtual === 'reflexao' ? 'text-emerald-700 font-bold' : 'hover:text-emerald-700'}`}
            >
              ✨ Reflexão
            </button>
            <button
              onClick={() => setPaginaAtual('avatar')}
              className={`transition flex items-center gap-1.5 ${paginaAtual === 'avatar' ? 'text-emerald-700 font-bold' : 'hover:text-emerald-700'}`}
            >
              <Palette className="w-4 h-4" /> Avatar
            </button>
            <button
              onClick={() => setPaginaAtual('mascotes')}
              className={`transition flex items-center gap-1.5 ${paginaAtual === 'mascotes' ? 'text-rose-600 font-bold' : 'hover:text-rose-600'}`}
            >
              <PawPrint className="w-4 h-4" /> Mascotes
            </button>
            <button
              onClick={() => setPaginaAtual('trilha')}
              className={`transition flex items-center gap-1.5 ${paginaAtual === 'trilha' ? 'text-emerald-700 font-bold' : 'hover:text-emerald-700'}`}
            >
              <Map className="w-4 h-4" /> Trilha
            </button>
            <button
              onClick={() => setPaginaAtual('conquistas')}
              className={`transition flex items-center gap-1.5 ${paginaAtual === 'conquistas' ? 'text-indigo-700 font-bold' : 'hover:text-indigo-700'}`}
            >
              <Trophy className="w-4 h-4" /> Conquistas
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            {/* Barra / Sino de Notificações */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setNotifAberto((v) => !v);
                  setNotificacoes((prev) => prev.map((n) => ({ ...n, lida: true })));
                }}
                title="Notificações"
                className="relative p-2 rounded-full bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700 transition"
              >
                <Bell className="w-4 h-4" />
                {naoLidas > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-rose-500 text-white text-[10px] font-bold flex items-center justify-center">
                    {naoLidas}
                  </span>
                )}
              </button>

              {notifAberto && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-200 z-50 overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-3 border-b border-slate-100 bg-slate-50">
                    <span className="text-xs font-bold text-slate-800">Notificações</span>
                    {notificacoes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setNotificacoes([])}
                        className="text-[11px] font-semibold text-indigo-600 hover:underline"
                      >
                        Limpar tudo
                      </button>
                    )}
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notificacoes.length === 0 ? (
                      <p className="text-xs text-slate-500 text-center py-6">Nenhuma notificação no momento.</p>
                    ) : (
                      notificacoes.map((n) => (
                        <div key={n.id} className="px-4 py-3 hover:bg-slate-50 transition text-left">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-slate-800">{n.titulo}</p>
                            <span className="text-[10px] text-slate-400">{n.hora}</span>
                          </div>
                          <p className="text-[11px] text-slate-600 mt-0.5">{n.mensagem}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setPaginaAtual('config')}
              title="Configurações, Cores & Temas"
              className={`p-2 rounded-full transition ${
                paginaAtual === 'config'
                  ? 'bg-indigo-100 text-indigo-700'
                  : 'bg-slate-100 hover:bg-indigo-50 text-slate-700 hover:text-indigo-700'
              }`}
            >
              <Settings className="w-4 h-4" />
            </button>
            {!usuario && (
              <button
                onClick={() => setModalProfissionalAberto(true)}
                className="hidden sm:inline-flex items-center gap-1.5 text-indigo-700 hover:bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-full text-xs font-semibold transition"
              >
                <Stethoscope className="w-3.5 h-3.5" /> Sou Profissional
              </button>
            )}
            {usuario ? (
              <div className="flex items-center gap-2.5 bg-emerald-50 border border-emerald-200 pl-2 pr-3.5 py-1 rounded-full">
                <button
                  type="button"
                  onClick={() => setPaginaAtual('perfil')}
                  title="Ver Perfil Completo"
                  className="hover:scale-105 transition flex items-center gap-2"
                >
                  <AvatarPreview config={avatarConfig} size={34} mode="head" celebrating={avatarReagindo} />
                  <div className="flex flex-col text-left leading-tight">
                    <span className="text-xs font-semibold text-emerald-900">
                      Olá, {usuario.name || 'Paciente'}
                    </span>
                    {seloEquipado && (
                      <span className="text-[10px] font-bold text-amber-700 truncate max-w-[140px]">
                        {seloEquipado}
                      </span>
                    )}
                  </div>
                </button>
                <button
                  onClick={handleLogout}
                  title="Sair da conta"
                  className="text-slate-500 hover:text-red-600 transition p-1"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <>
                <button
                  onClick={() => { setModoCadastro(false); setAuthErro(''); setAuthAviso(''); setModalAberto(true); }}
                  className="text-slate-700 hover:text-emerald-700 px-3 py-2 rounded-xl text-sm font-semibold transition flex items-center gap-1.5"
                >
                  <LogIn className="w-4 h-4" /> Entrar
                </button>
                <button
                  onClick={() => { setModoCadastro(true); setAuthErro(''); setAuthAviso(''); setModalAberto(true); }}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-sm shadow-emerald-200"
                >
                  Criar Conta
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      {paginaAtual === 'reflexao' ? (
        <EspacoReflexao />
      ) : paginaAtual === 'avatar' ? (
        <AvatarPersonalizador
          config={avatarConfig}
          seloAtivo={seloEquipado}
          onChange={atualizarAvatar}
        />
      ) : paginaAtual === 'mascotes' ? (
        <MascotesSantuario
          petAtual={avatarConfig.pet}
          onSelecionarPet={(novoPet) => atualizarAvatar({ ...avatarConfig, pet: novoPet })}
          onNotificar={adicionarNotificacao}
        />
      ) : paginaAtual === 'trilha' ? (
        <TrilhaDuolingo avatarConfig={avatarConfig} onNotificar={adicionarNotificacao} />
      ) : paginaAtual === 'conquistas' ? (
        <MuralConquistas
          nomeUsuario={usuario?.name || 'Visitante'}
          avatarConfig={avatarConfig}
          seloEquipado={seloEquipado || 'Explorador Zen'}
          onNotificar={adicionarNotificacao}
        />
      ) : paginaAtual === 'perfil' ? (
        <PerfilCompleto
          nomeUsuario={usuario?.name || 'Paciente'}
          emailUsuario={usuario?.email || ''}
          avatarConfig={avatarConfig}
          seloEquipado={seloEquipado}
          tempoOnlineSegundos={tempoOnlineSegundos}
          totalAgendamentos={agendamentos.length}
          onIrPara={(p) => setPaginaAtual(p)}
        />
      ) : paginaAtual === 'config' ? (
        <ConfiguracoesTema config={siteTheme} onChange={setSiteTheme} />
      ) : (
        <>
          {/* Hero Section */}
          <section id="inicio" className="max-w-6xl mx-auto px-6 py-16 md:py-24 grid md:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
                <ShieldCheck className="w-4 h-4" /> Ambiente Seguro, Sigiloso e Confidencial
              </span>
              <h1 className="text-4xl md:text-5xl font-extrabold text-slate-900 leading-tight">
                Cuidado emocional humanizado e <span className="text-emerald-600">no seu tempo</span>.
              </h1>
              <p className="text-lg text-slate-600">
                Acompanhe seu bem-estar diário, registre reflexões e agende suas sessões de terapia online em um espaço acolhedor e confidencial.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                {!usuario ? (
                  <button
                    onClick={() => { setModoCadastro(true); setAuthErro(''); setAuthAviso(''); setModalAberto(true); }}
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-3.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-200"
                  >
                    Começar Agora — Criar Conta <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <a
                    href="#cadastro"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-6 py-3.5 rounded-xl transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-200"
                  >
                    Agendar Minha Sessão <ArrowRight className="w-4 h-4" />
                  </a>
                )}
                <a
                  href="#humor"
                  className="bg-white hover:bg-slate-100 border border-slate-200 text-slate-700 font-medium px-6 py-3.5 rounded-xl transition flex items-center justify-center gap-2"
                >
                  Check-in de Humor
                </a>
              </div>
            </div>

            {/* Card Dinâmico */}
            <div className="bg-gradient-to-br from-emerald-100 to-teal-50 p-8 rounded-3xl border border-emerald-200/60 shadow-xl relative overflow-hidden">
              <div className="space-y-4">
                <div className="bg-white p-5 rounded-2xl shadow-sm flex items-center gap-4">
                  <button
                    type="button"
                    onClick={() => setPaginaAtual('avatar')}
                    title="Personalizar seu avatar"
                    className="shrink-0 hover:scale-105 transition"
                  >
                    <AvatarPreview config={avatarConfig} size={62} mode="head" celebrating={avatarReagindo} />
                  </button>
                  <div className="min-w-0">
                    <h3 className="font-bold text-slate-800">
                      {usuario?.name
                        ? `Como você está hoje, ${usuario.name}?`
                        : 'Como você está se sentindo hoje?'}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {usuario
                        ? 'Seu perfil está ativo. Registre seu humor ou personalize seu avatar.'
                        : 'Faça login ou clique no avatar para personalizar seu personagem.'}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Diário de Humor */}
          <section id="humor" className="bg-white py-16 border-y border-slate-100">
            <div className="max-w-4xl mx-auto px-6 text-center space-y-6">
              <h2 className="text-2xl md:text-3xl font-bold text-slate-900">Diário Rápido de Bem-Estar</h2>
              <div className="flex flex-wrap justify-center gap-4 pt-4">
                {[
                  { label: 'Tranquilo(a)', emoji: '🌿', color: 'bg-emerald-50 border-emerald-200 text-emerald-800' },
                  { label: 'Animado(a)', emoji: '☀️', color: 'bg-amber-50 border-amber-200 text-amber-800' },
                  { label: 'Pensativo(a)', emoji: '🌊', color: 'bg-blue-50 border-blue-200 text-blue-800' },
                  { label: 'Cansado(a)', emoji: '🌙', color: 'bg-purple-50 border-purple-200 text-purple-800' },
                ].map((item) => (
                  <button
                    key={item.label}
                    onClick={() => {
                      setHumor(item.label);
                      reagirAvatar();
                      adicionarNotificacao('Check-in de Humor!', `Você registrou que está se sentindo ${item.label}.`);
                    }}
                    className={`flex items-center gap-2 px-5 py-3 rounded-2xl border transition font-medium text-sm ${
                      humor === item.label
                        ? 'ring-2 ring-emerald-600 shadow-md ' + item.color
                        : 'bg-white border-slate-200 hover:bg-slate-50 text-slate-700'
                    }`}
                  >
                    <span className="text-xl">{item.emoji}</span> {item.label}
                  </button>
                ))}
              </div>
              {humor && (
                <div className="mt-4 p-4 bg-emerald-50 text-emerald-900 rounded-xl max-w-md mx-auto text-sm border border-emerald-200">
                  Humor registrado: <strong>{humor}</strong>. Ele será anexado caso você agende uma sessão abaixo!
                </div>
              )}
            </div>
          </section>

          {/* Guia Dinâmico de Respiração, Ofensiva, Selos & Música Calma */}
          <RespiracaoGamificada
            humorRegistradoHoje={Boolean(humor)}
            avatarPersonalizado={avatarPersonalizado}
            visitouReflexao={visitouReflexao}
            avatarConfig={avatarConfig}
            onSeloEquipadoChange={setSeloEquipado}
          />

          {/* Appointment scheduling section */}
          <section id="cadastro" className="max-w-3xl mx-auto px-6 py-20 space-y-8">
            <div className="bg-white p-8 md:p-12 rounded-3xl shadow-xl border border-slate-100 space-y-8">
              <div className="space-y-2 text-center">
                <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full uppercase tracking-wider">
                  Agendamento & Triagem
                </span>
                <h2 className="text-3xl font-bold text-slate-900">Solicitar Atendimento</h2>
                <p className="text-slate-500 text-sm">
                  Escolha sua preferência de modalidade, data e foco terapêutico para sua próxima sessão.
                </p>
              </div>

              {sucesso ? (
                <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-3">
                  <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto" />
                  <h3 className="text-lg font-bold text-emerald-900">Solicitação Enviada com Sucesso!</h3>
                  <p className="text-xs text-emerald-700">
                    Seu agendamento ({modalidade} • {turnoPreferencial}) foi registrado e já aparece em "Meus Agendamentos" abaixo.
                  </p>
                  <button
                    onClick={() => setSucesso(false)}
                    className="mt-4 bg-emerald-600 text-white px-5 py-2 rounded-xl text-xs font-medium hover:bg-emerald-700 transition"
                  >
                    Fazer Novo Agendamento
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmitAgendamento} className="space-y-6">
                  {agendamentoErro && (
                    <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200 text-center">
                      {agendamentoErro}
                    </div>
                  )}
                  {usuario ? (
                    <div className="flex items-center justify-between gap-3 bg-emerald-50 border border-emerald-200 px-4 py-3 rounded-xl text-xs text-emerald-900">
                      <span className="flex items-center gap-2 font-medium">
                        <User className="w-4 h-4 text-emerald-600" />
                        Agendando como <strong>{usuario.name || 'Paciente'}</strong> ({usuario.email})
                      </span>
                      <span className="text-[11px] font-semibold uppercase tracking-wide">Conta verificada</span>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-amber-50 border border-amber-200 px-4 py-3 rounded-xl text-xs text-amber-900">
                      <span>Entre na sua conta para vincular o agendamento ao seu perfil.</span>
                      <button
                        type="button"
                        onClick={() => { setModoCadastro(false); setAuthErro(''); setAuthAviso(''); setModalAberto(true); }}
                        className="bg-emerald-600 text-white px-4 py-1.5 rounded-full font-semibold whitespace-nowrap"
                      >
                        Entrar / Criar Conta
                      </button>
                    </div>
                  )}

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Video className="w-4 h-4 text-emerald-600" /> Modalidade de Atendimento
                      </label>
                      <select
                        value={modalidade}
                        onChange={(e) => setModalidade(e.target.value as 'Online (Videochamada)' | 'Presencial')}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                      >
                        <option value="Online (Videochamada)">Online (Videochamada)</option>
                        <option value="Presencial">Presencial</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-emerald-600" /> Data Preferencial
                      </label>
                      <input
                        type="date"
                        required
                        value={dataPreferencial}
                        onChange={(e) => setDataPreferencial(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                      />
                    </div>
                  </div>

                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Clock className="w-4 h-4 text-emerald-600" /> Turno Preferencial
                      </label>
                      <select
                        value={turnoPreferencial}
                        onChange={(e) => setTurnoPreferencial(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                      >
                        <option value="Manhã (08h–12h)">Manhã (08h–12h)</option>
                        <option value="Tarde (13h–17h)">Tarde (13h–17h)</option>
                        <option value="Noite (18h–21h)">Noite (18h–21h)</option>
                        <option value="Flexível">Horário Flexível</option>
                      </select>
                    </div>

                    <div className="space-y-2">
                      <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-600" /> Experiência com Terapia
                      </label>
                      <select
                        value={experienciaTerapia}
                        onChange={(e) => setExperienciaTerapia(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                      >
                        <option value="Primeira vez na terapia">Primeira vez na terapia</option>
                        <option value="Já fiz terapia antes">Já fiz terapia antes</option>
                        <option value="Em acompanhamento contínuo">Em acompanhamento contínuo</option>
                      </select>
                    </div>
                  </div>

                  {/* Escolha do Profissional */}
                  <div className="space-y-3">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <Stethoscope className="w-4 h-4 text-emerald-600" /> Escolha seu Profissional
                    </label>
                    <div className="grid sm:grid-cols-3 gap-3">
                      {profissionais.map((prof) => {
                        const selecionado = profissionalSelecionadoId === prof.id;
                        return (
                          <button
                            key={prof.id}
                            type="button"
                            onClick={() => setProfissionalSelecionadoId(prof.id)}
                            className={`text-left p-3.5 rounded-2xl border transition flex flex-col justify-between gap-2 ${
                              selecionado
                                ? 'border-emerald-600 bg-emerald-50/70 ring-2 ring-emerald-200 shadow-sm'
                                : 'border-slate-200 hover:border-emerald-300 bg-slate-50/40'
                            }`}
                          >
                            <div>
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-xs font-extrabold text-slate-900">{prof.nome}</span>
                                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                                  {prof.modalidade}
                                </span>
                              </div>
                              <p className="text-[10px] font-semibold text-emerald-700 mt-0.5">{prof.crpCrm}</p>
                              {prof.bio && (
                                <p className="text-[11px] text-slate-500 mt-1.5 line-clamp-2">{prof.bio}</p>
                              )}
                            </div>
                            <div className="flex flex-wrap gap-1 pt-1">
                              {prof.especialidades.slice(0, 2).map((esp) => (
                                <span key={esp} className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600">
                                  {esp}
                                </span>
                              ))}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-emerald-600" /> Foco do Atendimento
                    </label>
                    <select
                      value={terapiaTipo}
                      onChange={(e) => setTerapiaTipo(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm bg-white"
                    >
                      <option value="Ansiedade e Estresse">Ansiedade e Estresse</option>
                      <option value="Autoconhecimento">Autoconhecimento</option>
                      <option value="Produtividade e Foco nos Estudos">Produtividade e Foco nos Estudos</option>
                      <option value="Apoio Emocional Geral">Apoio Emocional Geral</option>
                    </select>
                  </div>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-slate-700 flex items-center gap-2">
                      <FileText className="w-4 h-4 text-emerald-600" /> Breve Relato ou Expectativa (Opcional)
                    </label>
                    <textarea
                      rows={4}
                      placeholder="Escreva um pouco sobre o que te traz aqui hoje..."
                      value={relato}
                      onChange={(e) => setRelato(e.target.value)}
                      className="w-full px-4 py-3 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                    ></textarea>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-bold py-3.5 rounded-xl transition shadow-lg shadow-emerald-200 flex items-center justify-center gap-2"
                  >
                    {loading ? 'Salvando...' : 'Confirmar Agendamento'}
                  </button>
                </form>
              )}
            </div>

            {/* Meus Agendamentos */}
            {usuario && (
              <div className="bg-white p-8 rounded-3xl shadow-lg border border-slate-100 space-y-5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xl font-bold text-slate-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-emerald-600" /> Meus Agendamentos
                  </h3>
                  <span className="text-xs text-slate-500 font-medium">
                    {agendamentos.length} {agendamentos.length === 1 ? 'solicitação' : 'solicitações'}
                  </span>
                </div>

                {carregandoAgendamentos ? (
                  <p className="text-sm text-slate-500 text-center py-4">Carregando seus agendamentos...</p>
                ) : agendamentos.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4 border border-dashed border-slate-200 rounded-2xl">
                    Você ainda não possui solicitações de agendamento registradas.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {agendamentos.map((item) => (
                      <div
                        key={item.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl border border-slate-200 bg-slate-50/50"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-slate-800">{item.terapiaTipo}</span>
                            {item.status && (
                              <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                                {item.status}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500">
                            {item.profissionalNome ? `Profissional: ${item.profissionalNome} • ` : ''}
                            {item.createdAt
                              ? `Solicitado em: ${new Date(item.createdAt).toLocaleDateString('pt-BR')}`
                              : 'Data a combinar'}
                            {item.humorDoDia && item.humorDoDia !== 'Não informado'
                              ? ` • Humor: ${item.humorDoDia}`
                              : ''}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCancelarAgendamento(item.id)}
                          className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:bg-red-50 px-3 py-1.5 rounded-full border border-red-200 transition self-start sm:self-center"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Cancelar
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </section>
        </>
      )}

      {/* Modal de Login / Cadastro */}
      {modalAberto && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 shadow-2xl relative space-y-6">
            <button
              onClick={() => { setModalAberto(false); setAuthErro(''); setAuthAviso(''); }}
              className="absolute right-5 top-5 text-slate-400 hover:text-slate-600"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="text-center space-y-1">
              <h3 className="text-2xl font-bold text-slate-900">
                {modoCadastro ? 'Criar Nova Conta' : 'Acessar Plataforma'}
              </h3>
              <p className="text-xs text-slate-500">
                {modoCadastro
                  ? 'Cadastre-se para personalizar seu acompanhamento'
                  : 'Entre com seu e-mail e senha cadastrados'}
              </p>
            </div>

            {authErro && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200 text-center">
                {authErro}
              </div>
            )}

            {authAviso && (
              <div className="bg-emerald-50 text-emerald-800 text-xs p-3 rounded-xl border border-emerald-200 text-center">
                {authAviso}
              </div>
            )}

            <form onSubmit={handleAutenticacao} className="space-y-4">
              {modoCadastro && (
                <div className="space-y-1">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-emerald-600" /> Nome Completo
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Como gostaria de ser chamado(a)?"
                    value={authNome}
                    onChange={(e) => setAuthNome(e.target.value)}
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                  />
                </div>
              )}

              <div className="space-y-1">
                <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-emerald-600" /> E-mail
                </label>
                <input
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-2.5 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                />
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center">
                  <label className="text-xs font-medium text-slate-700 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-emerald-600" /> Senha
                  </label>
                  {!modoCadastro && (
                    <button
                      type="button"
                      onClick={handleRecuperarSenha}
                      className="text-[11px] text-emerald-700 hover:underline font-medium"
                    >
                      Esqueci minha senha
                    </button>
                  )}
                </div>
                <div className="relative">
                  <input
                    type={mostrarSenha ? 'text' : 'password'}
                    required
                    placeholder="Mínimo 8 caracteres"
                    value={authSenha}
                    onChange={(e) => setAuthSenha(e.target.value)}
                    className="w-full px-4 py-2.5 pr-10 rounded-xl border border-slate-200 focus:ring-2 focus:ring-emerald-500 focus:outline-none text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => setMostrarSenha(!mostrarSenha)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                  >
                    {mostrarSenha ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-emerald-300 text-white font-bold py-3 rounded-xl transition shadow-md text-sm"
              >
                {authLoading ? 'Aguarde...' : modoCadastro ? 'Finalizar Cadastro' : 'Entrar'}
              </button>
            </form>

            <div className="text-center text-xs text-slate-500 pt-2 border-t border-slate-100">
              {modoCadastro ? (
                <>
                  Já tem uma conta?{' '}
                  <button
                    type="button"
                    onClick={() => { setModoCadastro(false); setAuthErro(''); setAuthAviso(''); }}
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Fazer Login
                  </button>
                </>
              ) : (
                <>
                  Ainda não tem conta?{' '}
                  <button
                    type="button"
                    onClick={() => { setModoCadastro(true); setAuthErro(''); setAuthAviso(''); }}
                    className="text-emerald-700 font-bold hover:underline"
                  >
                    Cadastre-se agora
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Toast Bonito de Evento Especial de Bônus na Trilha */}
      {eventoBonusAtivo && (
        <div className="fixed bottom-5 right-5 z-50 max-w-sm w-[calc(100%-2.5rem)] animate-fade-in">
          <div className="p-[2px] rounded-3xl bg-gradient-to-r from-amber-400 via-rose-500 to-indigo-600 shadow-2xl">
            <div className="bg-white rounded-[22px] p-4 flex items-start gap-3.5 relative">
              <button
                type="button"
                onClick={() => setEventoBonusAtivo(null)}
                className="absolute top-3 right-3 text-slate-400 hover:text-slate-600"
              >
                <X className="w-4 h-4" />
              </button>
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-100 to-rose-100 flex items-center justify-center text-2xl shrink-0 shadow-inner">
                {eventoBonusAtivo.icone}
              </div>
              <div className="flex-1 min-w-0 pr-4 space-y-1">
                <div className="flex items-center gap-1.5">
                  <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded-full uppercase tracking-wide">
                    {eventoBonusAtivo.badge}
                  </span>
                </div>
                <p className="text-sm font-extrabold text-slate-900 leading-tight">{eventoBonusAtivo.titulo}</p>
                <p className="text-xs text-slate-600 leading-snug">{eventoBonusAtivo.mensagem}</p>
                <button
                  type="button"
                  onClick={() => {
                    setPaginaAtual('trilha');
                    setEventoBonusAtivo(null);
                  }}
                  className="mt-2 inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-3.5 py-1.5 rounded-full transition"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Ir para a Trilha
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Professional registration modal */}
      <ModalCadastroProfissional
        aberto={modalProfissionalAberto}
        onFechar={() => setModalProfissionalAberto(false)}
        onSucesso={() => {
          void carregarProfissionais();
        }}
      />

      {/* Footer */}
      <footer className="bg-white border-t border-slate-200 py-8 px-6 text-center text-xs text-slate-500 space-y-1">
        <p className="font-medium text-slate-700">Plataforma de Terapia & Bem-Estar</p>
        <p>Em caso de crise ou urgência emocional, ligue gratuitamente para o CVV: <strong>188</strong> (atendimento 24h).</p>
      </footer>
    </div>
  );
}
