import React from 'react';
import { type SiteThemeConfig } from './ConfiguracoesTema';

interface DecoracaoTemaProps {
  temaId: SiteThemeConfig['temaId'];
}

const DECORACOES: Record<
  SiteThemeConfig['temaId'],
  {
    bordas: string[];
    fundoItens: { emoji: string; top: string; left: string; size: string; delay: string; opacity: string }[];
    bordaTopo?: string;
  }
> = {
  padrao: {
    bordas: [],
    fundoItens: [],
  },
  halloween: {
    bordaTopo: 'linear-gradient(90deg, #4A148C, #FF6D00, #1A1A2E, #FF6D00, #4A148C)',
    bordas: ['🎃', '🦇', '🕸️', '👻', '🎃', '🕯️', '🦇', '🎃'],
    fundoItens: [
      { emoji: '🎃', top: '12%', left: '3%', size: '2.4rem', delay: '0s', opacity: '0.45' },
      { emoji: '🦇', top: '22%', left: '93%', size: '2rem', delay: '0.6s', opacity: '0.45' },
      { emoji: '🕸️', top: '8%', left: '91%', size: '2.6rem', delay: '0.2s', opacity: '0.4' },
      { emoji: '🎃', top: '48%', left: '94%', size: '2.6rem', delay: '1.1s', opacity: '0.45' },
      { emoji: '🦇', top: '62%', left: '2%', size: '2.1rem', delay: '1.5s', opacity: '0.45' },
      { emoji: '👻', top: '35%', left: '4%', size: '2rem', delay: '0.9s', opacity: '0.4' },
      { emoji: '🎃', top: '80%', left: '4%', size: '2.5rem', delay: '0.4s', opacity: '0.45' },
      { emoji: '🕯️', top: '82%', left: '92%', size: '2.2rem', delay: '1.2s', opacity: '0.45' },
    ],
  },
  natal: {
    bordaTopo: 'linear-gradient(90deg, #1B5E20, #C62828, #FFD54F, #1B5E20, #C62828)',
    bordas: ['🎄', '❄️', '🎁', '⭐', '🎅', '🔔', '❄️', '🎄'],
    fundoItens: [
      { emoji: '🎄', top: '14%', left: '2%', size: '2.6rem', delay: '0s', opacity: '0.45' },
      { emoji: '❄️', top: '10%', left: '92%', size: '2.2rem', delay: '0.5s', opacity: '0.55' },
      { emoji: '🎁', top: '36%', left: '93%', size: '2.2rem', delay: '1s', opacity: '0.45' },
      { emoji: '🔔', top: '46%', left: '3%', size: '2.2rem', delay: '1.3s', opacity: '0.45' },
      { emoji: '❄️', top: '64%', left: '94%', size: '2.4rem', delay: '0.7s', opacity: '0.55' },
      { emoji: '⭐', top: '76%', left: '3%', size: '2.2rem', delay: '0.3s', opacity: '0.5' },
      { emoji: '🎄', top: '84%', left: '91%', size: '2.6rem', delay: '1.6s', opacity: '0.45' },
    ],
  },
  primavera: {
    bordaTopo: 'linear-gradient(90deg, #EC407A, #AB47BC, #66BB6A, #F48FB1)',
    bordas: ['🌸', '🌺', '🦋', '🌿', '🌷', '🌼', '🦋', '🌸'],
    fundoItens: [
      { emoji: '🌸', top: '14%', left: '3%', size: '2.3rem', delay: '0s', opacity: '0.5' },
      { emoji: '🦋', top: '20%', left: '93%', size: '2.2rem', delay: '0.6s', opacity: '0.5' },
      { emoji: '🌺', top: '46%', left: '94%', size: '2.3rem', delay: '1.1s', opacity: '0.45' },
      { emoji: '🌷', top: '60%', left: '3%', size: '2.2rem', delay: '0.4s', opacity: '0.5' },
      { emoji: '🌸', top: '82%', left: '92%', size: '2.4rem', delay: '1.4s', opacity: '0.5' },
    ],
  },
  verao: {
    bordaTopo: 'linear-gradient(90deg, #0288D1, #26C6DA, #FFB300, #FF7043)',
    bordas: ['☀️', '🌴', '🌊', '🐚', '🍍', '🍹', '🌴', '☀️'],
    fundoItens: [
      { emoji: '☀️', top: '12%', left: '92%', size: '2.6rem', delay: '0s', opacity: '0.55' },
      { emoji: '🌴', top: '18%', left: '2%', size: '2.5rem', delay: '0.5s', opacity: '0.45' },
      { emoji: '🌊', top: '52%', left: '93%', size: '2.3rem', delay: '1s', opacity: '0.45' },
      { emoji: '🐚', top: '72%', left: '3%', size: '2.1rem', delay: '0.8s', opacity: '0.45' },
      { emoji: '🌴', top: '84%', left: '92%', size: '2.5rem', delay: '1.3s', opacity: '0.45' },
    ],
  },
  inverno: {
    bordaTopo: 'linear-gradient(90deg, #1E88E5, #80DEEA, #E1F5FE, #3949AB)',
    bordas: ['❄️', '☃️', '💎', '🧣', '❄️', '🧊', '☃️', '❄️'],
    fundoItens: [
      { emoji: '❄️', top: '14%', left: '3%', size: '2.4rem', delay: '0s', opacity: '0.55' },
      { emoji: '☃️', top: '24%', left: '92%', size: '2.4rem', delay: '0.7s', opacity: '0.5' },
      { emoji: '❄️', top: '50%', left: '94%', size: '2.5rem', delay: '1.2s', opacity: '0.55' },
      { emoji: '💎', top: '68%', left: '3%', size: '2rem', delay: '0.4s', opacity: '0.45' },
      { emoji: '❄️', top: '84%', left: '91%', size: '2.4rem', delay: '1.5s', opacity: '0.55' },
    ],
  },
  noturno: {
    bordaTopo: 'linear-gradient(90deg, #1A237E, #4527A0, #FFD54F, #1A237E)',
    bordas: ['🌙', '✨', '⭐', '🌌', '🦉', '⭐', '✨', '🌙'],
    fundoItens: [
      { emoji: '🌙', top: '12%', left: '92%', size: '2.5rem', delay: '0s', opacity: '0.6' },
      { emoji: '✨', top: '20%', left: '3%', size: '2.1rem', delay: '0.5s', opacity: '0.55' },
      { emoji: '⭐', top: '48%', left: '94%', size: '2rem', delay: '1s', opacity: '0.55' },
      { emoji: '✨', top: '68%', left: '3%', size: '2.2rem', delay: '1.4s', opacity: '0.55' },
      { emoji: '⭐', top: '84%', left: '92%', size: '2.1rem', delay: '0.8s', opacity: '0.55' },
    ],
  },
};

export default function DecoracaoTema({ temaId }: DecoracaoTemaProps) {
  const deco = DECORACOES[temaId];
  if (!deco || temaId === 'padrao') return null;

  return (
    <>
      {/* Faixa decorativa no topo + moldura nas bordas */}
      <div
        className="fixed top-0 left-0 right-0 h-1.5 z-50 pointer-events-none"
        style={{ background: deco.bordaTopo }}
      />

      {/* Elementos flutuantes nas laterais / fundo do site */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-10 select-none">
        {deco.fundoItens.map((item, idx) => (
          <span
            key={idx}
            style={{
              top: item.top,
              left: item.left,
              fontSize: item.size,
              opacity: item.opacity,
              animationDelay: item.delay,
            }}
            className="absolute pet-bounce"
          >
            {item.emoji}
          </span>
        ))}
      </div>

      {/* Faixa inferior decorativa nas bordas */}
      <div className="fixed bottom-1.5 left-4 right-4 flex justify-between items-center pointer-events-none z-30 opacity-80 select-none text-xl">
        {deco.bordas.map((emoji, idx) => (
          <span key={idx} className="drop-shadow-sm">
            {emoji}
          </span>
        ))}
      </div>
    </>
  );
}
