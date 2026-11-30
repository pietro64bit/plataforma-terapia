import React from 'react';
import { Palette, Sparkles, RotateCcw, Sun } from 'lucide-react';

export interface SiteThemeConfig {
  temaId: 'padrao' | 'natal' | 'halloween' | 'primavera' | 'verao' | 'inverno' | 'noturno';
  corPrimaria: string;
  corDestaque: string;
  fundoPagina: string;
  corTexto: string;
  saturacao: number;
}

export const TEMAS_SITE: {
  id: SiteThemeConfig['temaId'];
  nome: string;
  icone: string;
  descricao: string;
  corPrimaria: string;
  corDestaque: string;
  fundoPagina: string;
  corTexto: string;
}[] = [
  {
    id: 'padrao',
    nome: 'Master Mind Padrão',
    icone: '✨',
    descricao: 'Roxo acolhedor, coral e creme suave',
    corPrimaria: '#4F52B2',
    corDestaque: '#FF7849',
    fundoPagina: 'linear-gradient(135deg, #FFF9F5 0%, #FBF7FF 100%)',
    corTexto: '#52525B',
  },
  {
    id: 'natal',
    nome: 'Natal Aconchegante',
    icone: '🎄',
    descricao: 'Árvores, neve e moldura natalina em verde e vermelho vibrantes',
    corPrimaria: '#1B5E20',
    corDestaque: '#C62828',
    fundoPagina: 'linear-gradient(135deg, #D8F3DC 0%, #FFE5E5 50%, #FFF8DC 100%)',
    corTexto: '#1E2E22',
  },
  {
    id: 'halloween',
    nome: 'Halloween Místico',
    icone: '🎃',
    descricao: 'Abóboras, morcegos nas bordas e fundo roxo & laranja marcante',
    corPrimaria: '#5E35B1',
    corDestaque: '#FF6D00',
    fundoPagina: 'linear-gradient(135deg, #E1BEE7 0%, #FFE0B2 50%, #D1C4E9 100%)',
    corTexto: '#2D1B36',
  },
  {
    id: 'primavera',
    nome: 'Primavera Floral',
    icone: '🌸',
    descricao: 'Flores, borboletas nas bordas e tons vivos de cerejeira',
    corPrimaria: '#AD1457',
    corDestaque: '#EC407A',
    fundoPagina: 'linear-gradient(135deg, #F8BBD0 0%, #DCEDC8 100%)',
    corTexto: '#3E2030',
  },
  {
    id: 'verao',
    nome: 'Verão Tropical',
    icone: '☀️',
    descricao: 'Sol, palmeiras e ondas em azul turquesa e dourado vivo',
    corPrimaria: '#0277BD',
    corDestaque: '#FB8C00',
    fundoPagina: 'linear-gradient(135deg, #B3E5FC 0%, #FFF59D 100%)',
    corTexto: '#1A303D',
  },
  {
    id: 'inverno',
    nome: 'Inverno Glacial',
    icone: '❄️',
    descricao: 'Flocos de neve nas bordas e fundo azul gelo intenso',
    corPrimaria: '#283593',
    corDestaque: '#00ACC1',
    fundoPagina: 'linear-gradient(135deg, #C5CAE9 0%, #B2EBF2 100%)',
    corTexto: '#1C2838',
  },
  {
    id: 'noturno',
    nome: 'Noite Zen',
    icone: '🌙',
    descricao: 'Luas, estrelas e fundo índigo noturno profundo',
    corPrimaria: '#3949AB',
    corDestaque: '#FFB300',
    fundoPagina: 'linear-gradient(135deg, #C5CAE9 0%, #D1C4E9 100%)',
    corTexto: '#1E2240',
  },
];

export const TEMA_PADRAO: SiteThemeConfig = {
  temaId: 'padrao',
  corPrimaria: '#4F52B2',
  corDestaque: '#FF7849',
  fundoPagina: 'linear-gradient(135deg, #FFF9F5 0%, #FBF7FF 100%)',
  corTexto: '#52525B',
  saturacao: 100,
};

interface ConfiguracoesTemaProps {
  config: SiteThemeConfig;
  onChange: (novo: SiteThemeConfig) => void;
}

export default function ConfiguracoesTema({ config, onChange }: ConfiguracoesTemaProps) {
  const aplicarTemaPredefinido = (t: (typeof TEMAS_SITE)[number]) => {
    onChange({
      temaId: t.id,
      corPrimaria: t.corPrimaria,
      corDestaque: t.corDestaque,
      fundoPagina: t.fundoPagina,
      corTexto: t.corTexto,
      saturacao: config.saturacao,
    });
  };

  return (
    <div className="max-w-5xl mx-auto px-6 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
          <Sparkles className="w-4 h-4" /> Personalização Visual do Site
        </span>
        <h2 className="text-3xl font-bold text-slate-900">Configurações, Cores & Temas</h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Escolha temas sazonais (Natal, Halloween, Primavera, etc.), personalize as cores principais e ajuste a tonalidade do site.
        </p>
      </div>

      {/* Temas Sazonais e Especiais */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100 space-y-5">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
            <Palette className="w-5 h-5 text-indigo-600" /> Temas do Site
          </h3>
          <button
            type="button"
            onClick={() => onChange(TEMA_PADRAO)}
            className="text-xs font-semibold text-slate-500 hover:text-indigo-700 flex items-center gap-1"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restaurar Padrão
          </button>
        </div>

        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {TEMAS_SITE.map((t) => {
            const ativo = config.temaId === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => aplicarTemaPredefinido(t)}
                className={`p-4 rounded-2xl border text-left transition flex items-start gap-3 ${
                  ativo
                    ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                    : 'border-slate-200 hover:bg-slate-50'
                }`}
              >
                <span className="text-2xl">{t.icone}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-bold text-slate-800">{t.nome}</p>
                  <p className="text-[11px] text-slate-500 mt-0.5">{t.descricao}</p>
                  <div className="flex gap-1.5 mt-2">
                    <span style={{ backgroundColor: t.corPrimaria }} className="w-4 h-4 rounded-full border border-white shadow-sm" />
                    <span style={{ backgroundColor: t.corDestaque }} className="w-4 h-4 rounded-full border border-white shadow-sm" />
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Cores Livres & Tonalidade */}
      <div className="bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100 space-y-6">
        <h3 className="text-lg font-bold text-slate-900 flex items-center gap-2">
          <Sun className="w-5 h-5 text-amber-500" /> Cores & Tonalidade Personalizada
        </h3>

        <div className="grid sm:grid-cols-3 gap-6 items-center">
          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Cor Principal (Títulos & Bordas)</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={config.corPrimaria}
                onChange={(e) => onChange({ ...config, corPrimaria: e.target.value })}
                className="w-11 h-11 rounded-xl cursor-pointer border border-slate-200"
              />
              <span className="text-xs font-mono text-slate-600">{config.corPrimaria.toUpperCase()}</span>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-slate-700 uppercase">Cor de Destaque (Botões)</label>
            <div className="flex items-center gap-3">
              <input
                type="color"
                value={config.corDestaque}
                onChange={(e) => onChange({ ...config, corDestaque: e.target.value })}
                className="w-11 h-11 rounded-xl cursor-pointer border border-slate-200"
              />
              <span className="text-xs font-mono text-slate-600">{config.corDestaque.toUpperCase()}</span>
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs font-bold text-slate-700 uppercase">
              <span>Tonalidade / Intensidade</span>
              <span>{config.saturacao}%</span>
            </div>
            <input
              type="range"
              min={65}
              max={135}
              step={5}
              value={config.saturacao}
              onChange={(e) => onChange({ ...config, saturacao: Number(e.target.value) })}
              className="w-full accent-indigo-600 cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-400">
              <span>Suave</span>
              <span>Normal</span>
              <span>Vibrante</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
