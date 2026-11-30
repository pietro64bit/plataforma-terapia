import React, { useState, useEffect } from 'react';
import { Sparkles, Trophy, Heart, Flame, Share2, CheckCircle2, FlaskConical, Filter } from 'lucide-react';
import { AvatarPreview, AVATAR_PADRAO, type AvatarConfig } from './AvatarPersonalizador';

export interface PostConquista {
  id: string;
  autorNome: string;
  titulo: string;
  descricao: string;
  categoria: 'Trilha' | 'Respiração' | 'Mascote' | 'Ofensiva';
  icone: string;
  dataTexto: string;
  avatar: AvatarConfig;
  reacoes: {
    aplausos: number;
    coracao: number;
    brilho: number;
  };
  minhasReacoes?: ('aplausos' | 'coracao' | 'brilho')[];
  proprio?: boolean;
}

interface MuralConquistasProps {
  nomeUsuario: string;
  avatarConfig: AvatarConfig;
  seloEquipado: string;
  onNotificar?: (titulo: string, mensagem: string) => void;
}

const POSTS_INICIAIS: PostConquista[] = [
  {
    id: 'seed-1',
    autorNome: 'Marina S.',
    titulo: 'Módulo 1 da Trilha Concluído!',
    descricao: 'Completei todas as etapas do Despertar & Calma Interior e desbloqueei a Coroa de Cristal.',
    categoria: 'Trilha',
    icone: '💎',
    dataTexto: 'Hoje, 14:20',
    avatar: { ...AVATAR_PADRAO, cabelo: 'longo', corCabelo: '#A86B3E', acessorio: 'raro-cristal', pet: 'raposa' },
    reacoes: { aplausos: 12, coracao: 19, brilho: 8 },
  },
  {
    id: 'seed-2',
    autorNome: 'Lucas M.',
    titulo: '7 Dias de Ofensiva Zen',
    descricao: 'Mantive minha pausa diária de respiração guiada durante uma semana inteira.',
    categoria: 'Ofensiva',
    icone: '🔥',
    dataTexto: 'Hoje, 11:05',
    avatar: { ...AVATAR_PADRAO, especie: 'humano-masc', cabelo: 'topete', corCabelo: '#2C2F36', roupa: 'moletom', corRoupa: '#5C6BC0', pet: 'pinguim' },
    reacoes: { aplausos: 15, coracao: 24, brilho: 11 },
  },
  {
    id: 'seed-3',
    autorNome: 'Camila R.',
    titulo: 'Vínculo Nível 5 com o Mascote!',
    descricao: 'Meu Panda Vermelho está radiante depois da rotina de cuidados no Santuário.',
    categoria: 'Mascote',
    icone: '🐾',
    dataTexto: 'Ontem, 19:40',
    avatar: { ...AVATAR_PADRAO, cabelo: 'coque-duplo', corCabelo: '#D96B43', expressao: 'apaixonado', pet: 'panda-vermelho' },
    reacoes: { aplausos: 9, coracao: 27, brilho: 14 },
  },
  {
    id: 'seed-4',
    autorNome: 'Rafael T.',
    titulo: 'Meta de Respiração 4-7-8',
    descricao: 'Finalizei 5 ciclos completos de respiração consciente antes de dormir.',
    categoria: 'Respiração',
    icone: '🌬️',
    dataTexto: 'Ontem, 22:15',
    avatar: { ...AVATAR_PADRAO, especie: 'humano-neutro', cabelo: 'cachos-curtos', corCabelo: '#4A342E', acessorio: 'oculos', pet: 'morcego' },
    reacoes: { aplausos: 11, coracao: 14, brilho: 6 },
  },
];

const MODELOS_CONQUISTA: {
  titulo: string;
  descricao: string;
  categoria: PostConquista['categoria'];
  icone: string;
}[] = [
  {
    titulo: 'Nova Etapa na Trilha de Bem-Estar!',
    descricao: 'Avancei na minha jornada de autocuidado e ganhei mais XP hoje.',
    categoria: 'Trilha',
    icone: '🗺️',
  },
  {
    titulo: 'Pausa de Respiração Concluída',
    descricao: 'Dediquei alguns minutos para desacelerar a mente e respirar fundo.',
    categoria: 'Respiração',
    icone: '🌿',
  },
  {
    titulo: 'Mascote Bem Cuidado no Santuário',
    descricao: 'Alimentei, brinquei e cuidei do meu companheiro hoje!',
    categoria: 'Mascote',
    icone: '🐾',
  },
  {
    titulo: 'Constância no Autocuidado',
    descricao: 'Mais um dia mantendo meu hábito emocional ativo na plataforma.',
    categoria: 'Ofensiva',
    icone: '✨',
  },
];

const STORAGE_KEY = 'terapia_mural_conquistas_v1';

export default function MuralConquistas({
  nomeUsuario,
  avatarConfig,
  seloEquipado,
  onNotificar,
}: MuralConquistasProps) {
  const [posts, setPosts] = useState<PostConquista[]>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_KEY);
      if (salvo) return JSON.parse(salvo) as PostConquista[];
    } catch {
      /* ignore */
    }
    return POSTS_INICIAIS;
  });

  const [filtro, setFiltro] = useState<'Todas' | PostConquista['categoria']>('Todas');
  const [modeloSelecionado, setModeloSelecionado] = useState(0);
  const [publicadoFeedback, setPublicadoFeedback] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
    } catch {
      /* ignore */
    }
  }, [posts]);

  const handlePublicar = () => {
    const modelo = MODELOS_CONQUISTA[modeloSelecionado];
    const agora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    const novoPost: PostConquista = {
      id: `user-${Date.now()}`,
      autorNome: nomeUsuario || 'Você',
      titulo: seloEquipado ? `${modelo.titulo} (${seloEquipado})` : modelo.titulo,
      descricao: modelo.descricao,
      categoria: modelo.categoria,
      icone: modelo.icone,
      dataTexto: `Agora, ${agora}`,
      avatar: avatarConfig,
      reacoes: { aplausos: 1, coracao: 0, brilho: 1 },
      minhasReacoes: [],
      proprio: true,
    };

    setPosts((prev) => [novoPost, ...prev]);
    setPublicadoFeedback(true);
    setTimeout(() => setPublicadoFeedback(false), 3000);
    onNotificar?.('Conquista Compartilhada!', 'Seu marco foi publicado no Mural da Comunidade.');
  };

  const toggleReacao = (postId: string, tipo: 'aplausos' | 'coracao' | 'brilho') => {
    setPosts((prev) =>
      prev.map((post) => {
        if (post.id !== postId) return post;
        const jaReagiu = post.minhasReacoes?.includes(tipo) ?? false;
        const novasReacoes = {
          ...post.reacoes,
          [tipo]: Math.max(0, post.reacoes[tipo] + (jaReagiu ? -1 : 1)),
        };
        const minhas = jaReagiu
          ? (post.minhasReacoes || []).filter((r) => r !== tipo)
          : [...(post.minhasReacoes || []), tipo];
        return { ...post, reacoes: novasReacoes, minhasReacoes: minhas };
      })
    );
  };

  const postsFiltrados = filtro === 'Todas' ? posts : posts.filter((p) => p.categoria === filtro);

  return (
    <div className="max-w-5xl mx-auto px-6 py-10 space-y-8">
      {/* Cabeçalho */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-500 rounded-3xl p-7 md:p-9 text-white shadow-xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 bg-white/20 backdrop-blur-sm text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
              <FlaskConical className="w-3.5 h-3.5" /> Área Experimental • Sem Comentários
            </span>
            <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight">
              Mural de Conquistas da Comunidade
            </h1>
            <p className="text-sm text-indigo-100 leading-relaxed">
              Compartilhe seus marcos de autocuidado com seu avatar e celebre as conquistas de outros participantes através de reações positivas — um espaço leve, seguro e sem comentários.
            </p>
          </div>
          <div className="shrink-0 bg-white/15 backdrop-blur-md rounded-2xl p-4 flex items-center gap-3 border border-white/20">
            <AvatarPreview config={avatarConfig} size={58} mode="head" />
            <div>
              <p className="text-xs text-indigo-100">Seu perfil no mural</p>
              <p className="text-sm font-bold text-white">{nomeUsuario || 'Visitante'}</p>
              <p className="text-[11px] text-amber-200 font-semibold">{seloEquipado || 'Explorador Zen'}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Painel de Compartilhamento Rápido */}
      <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <Share2 className="w-4 h-4 text-indigo-600" /> Compartilhar uma Conquista
          </h2>
          {publicadoFeedback && (
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
              <CheckCircle2 className="w-3.5 h-3.5" /> Publicado no mural!
            </span>
          )}
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {MODELOS_CONQUISTA.map((m, idx) => {
            const ativo = modeloSelecionado === idx;
            return (
              <button
                key={m.titulo}
                type="button"
                onClick={() => setModeloSelecionado(idx)}
                className={`text-left p-3.5 rounded-2xl border transition ${
                  ativo
                    ? 'border-indigo-600 bg-indigo-50/70 shadow-sm'
                    : 'border-slate-200 hover:border-indigo-300 bg-slate-50/50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xl">{m.icone}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-white text-slate-600 border border-slate-200">
                    {m.categoria}
                  </span>
                </div>
                <p className="text-xs font-bold text-slate-900 leading-snug">{m.titulo}</p>
                <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">{m.descricao}</p>
              </button>
            );
          })}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={handlePublicar}
            className="inline-flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold px-5 py-2.5 rounded-full shadow-md shadow-indigo-200 transition"
          >
            <Sparkles className="w-4 h-4" /> Publicar Conquista no Mural
          </button>
        </div>
      </div>

      {/* Filtros */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs font-bold text-slate-500 flex items-center gap-1 mr-1">
            <Filter className="w-3.5 h-3.5" /> Filtrar:
          </span>
          {(['Todas', 'Trilha', 'Respiração', 'Mascote', 'Ofensiva'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setFiltro(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition border ${
                filtro === cat
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
        <span className="text-xs text-slate-500 font-medium">
          {postsFiltrados.length} {postsFiltrados.length === 1 ? 'conquista' : 'conquistas'}
        </span>
      </div>

      {/* Feed de Cards (Sem comentários) */}
      <div className="grid md:grid-cols-2 gap-5">
        {postsFiltrados.map((post) => (
          <article
            key={post.id}
            className={`bg-white rounded-3xl border p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between gap-4 ${
              post.proprio ? 'border-indigo-200 ring-1 ring-indigo-100' : 'border-slate-200'
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="rounded-2xl overflow-hidden border border-slate-100 bg-slate-50 shrink-0">
                    <AvatarPreview config={post.avatar} size={54} mode="full" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-slate-900">{post.autorNome}</p>
                      {post.proprio && (
                        <span className="text-[10px] font-bold bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full">
                          Você
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-400">{post.dataTexto}</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  <Trophy className="w-3 h-3 text-amber-600" /> {post.categoria}
                </span>
              </div>

              <div className="bg-slate-50/80 rounded-2xl p-4 border border-slate-100 space-y-1">
                <h3 className="text-sm font-extrabold text-slate-900 flex items-center gap-2">
                  <span className="text-lg">{post.icone}</span>
                  <span>{post.titulo}</span>
                </h3>
                <p className="text-xs text-slate-600 leading-relaxed">{post.descricao}</p>
              </div>
            </div>

            {/* Reações Positivas (Única interação permitida) */}
            <div className="flex items-center justify-between pt-2 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleReacao(post.id, 'aplausos')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                    post.minhasReacoes?.includes('aplausos')
                      ? 'bg-amber-50 border-amber-300 text-amber-800 scale-105'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  👏 <span>{post.reacoes.aplausos}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleReacao(post.id, 'coracao')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                    post.minhasReacoes?.includes('coracao')
                      ? 'bg-rose-50 border-rose-300 text-rose-700 scale-105'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Heart className="w-3.5 h-3.5 fill-current text-rose-500" />
                  <span>{post.reacoes.coracao}</span>
                </button>
                <button
                  type="button"
                  onClick={() => toggleReacao(post.id, 'brilho')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold border transition ${
                    post.minhasReacoes?.includes('brilho')
                      ? 'bg-indigo-50 border-indigo-300 text-indigo-700 scale-105'
                      : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  <Flame className="w-3.5 h-3.5 text-indigo-500" />
                  <span>{post.reacoes.brilho}</span>
                </button>
              </div>
              <span className="text-[10px] text-slate-400 font-medium">Apoio silencioso</span>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
