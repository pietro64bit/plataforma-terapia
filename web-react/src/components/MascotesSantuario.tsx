import React, { useState, useEffect } from 'react';
import { Heart, Sparkles, Utensils, Gamepad2, Moon, Bath, Award, Check, Edit3 } from 'lucide-react';
import type { AvatarConfig } from './AvatarPersonalizador';
import { ambientAudio } from '../utils/ambientAudio';

export type MascoteId = Exclude<AvatarConfig['pet'], 'nenhum'>;
export type AcessorioMascote = 'nenhum' | 'laco' | 'coroa-flores' | 'cachecol' | 'oculos';

interface MascoteInfo {
  id: MascoteId;
  nomePadrao: string;
  especie: string;
  personalidade: string;
  corHalo: string;
  corDestaque: string;
  destaqueNovo?: boolean;
}

export const MASCOTES_CATALOGO: MascoteInfo[] = [
  {
    id: 'pinguim',
    nomePadrao: 'Pipoca',
    especie: 'Pinguim Fofinho',
    personalidade: 'Calmo, acolhedor e adora abraços quentinhos.',
    corHalo: '#E6F4FF',
    corDestaque: 'from-sky-500 to-indigo-500',
    destaqueNovo: true,
  },
  {
    id: 'raposa',
    nomePadrao: 'Amora',
    especie: 'Raposa Vermelha',
    personalidade: 'Curiosa, atenta e traz clareza para os pensamentos.',
    corHalo: '#FFF0E8',
    corDestaque: 'from-orange-500 to-rose-500',
    destaqueNovo: true,
  },
  {
    id: 'panda-vermelho',
    nomePadrao: 'Canela',
    especie: 'Panda Vermelho',
    personalidade: 'Sereno, equilibrado e fã de sonecas tranquilas.',
    corHalo: '#FFEFE9',
    corDestaque: 'from-amber-600 to-orange-500',
    destaqueNovo: true,
  },
  {
    id: 'morcego',
    nomePadrao: 'Nyx',
    especie: 'Morcego Doce',
    personalidade: 'Gentil, noturno e protetor dos seus momentos de paz.',
    corHalo: '#F3EAFF',
    corDestaque: 'from-purple-500 to-violet-600',
    destaqueNovo: true,
  },
  {
    id: 'gatinho',
    nomePadrao: 'Mochi',
    especie: 'Gatinho Pastel',
    personalidade: 'Carinhoso e especialista em ronronar na hora certa.',
    corHalo: '#FFF1F6',
    corDestaque: 'from-pink-500 to-rose-400',
  },
  {
    id: 'cachorrinho',
    nomePadrao: 'Bolinha',
    especie: 'Cachorrinho Leal',
    personalidade: 'Alegre e sempre pronto para celebrar suas vitórias.',
    corHalo: '#FFF7E6',
    corDestaque: 'from-amber-500 to-yellow-500',
  },
  {
    id: 'coelho',
    nomePadrao: 'Algodão',
    especie: 'Coelhinho Macio',
    personalidade: 'Sensível, doce e companheiro de respiração guiada.',
    corHalo: '#FDF2FA',
    corDestaque: 'from-fuchsia-400 to-pink-500',
  },
  {
    id: 'corujinha',
    nomePadrao: 'Lúmen',
    especie: 'Corujinha Sábia',
    personalidade: 'Observadora e ótima para reflexões no fim do dia.',
    corHalo: '#EEF2FF',
    corDestaque: 'from-indigo-500 to-blue-500',
  },
];

interface EstadoMascote {
  nomes: Record<string, string>;
  acessorios: Record<string, AcessorioMascote>;
  fome: number;
  afeto: number;
  energia: number;
  higiene: number;
  xp: number;
  diario: { id: string; texto: string; hora: string }[];
}

const ESTADO_INICIAL: EstadoMascote = {
  nomes: {},
  acessorios: {},
  fome: 82,
  afeto: 88,
  energia: 76,
  higiene: 85,
  xp: 45,
  diario: [
    { id: 'init-1', texto: 'Chegou ao Santuário pronto para cuidar do seu bem-estar!', hora: 'Hoje' },
  ],
};

const STORAGE_MASCOTE_KEY = 'terapia_santuario_mascotes_v1';

interface KawaiiMascoteSVGProps {
  especie: AvatarConfig['pet'];
  size?: number;
  acessorio?: AcessorioMascote;
  animacao?: 'idle' | 'eating' | 'loving' | 'playing' | 'grooming' | 'sleeping';
}

export function KawaiiMascoteSVG({
  especie,
  size = 240,
  acessorio = 'nenhum',
  animacao = 'idle',
}: KawaiiMascoteSVGProps) {
  if (especie === 'nenhum') return null;

  const info = MASCOTES_CATALOGO.find((m) => m.id === especie) || MASCOTES_CATALOGO[0];
  const stroke = '#4B3635';

  const animClass =
    animacao === 'playing'
      ? 'animate-bounce'
      : animacao === 'loving' || animacao === 'eating'
        ? 'scale-105'
        : '';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 220 220"
      className={`select-none transition-transform duration-300 ${animClass}`}
      aria-label={info.especie}
    >
      {/* Halo Circular Pastel */}
      <circle cx="110" cy="108" r="88" fill={info.corHalo} />
      <circle cx="110" cy="108" r="88" fill="none" stroke="#FFFFFF" strokeWidth="3" opacity="0.8" />

      {/* Corações flutuantes no estilo kawaii */}
      <path
        d="M174,56 C168,48 158,54 162,64 C165,70 174,76 174,76 C174,76 183,70 186,64 C190,54 180,48 174,56 Z"
        fill="#F6A599"
        opacity="0.85"
      />
      <path
        d="M42,74 C39,69 33,73 35,79 C37,83 42,87 42,87 C42,87 47,83 49,79 C51,73 45,69 42,74 Z"
        fill="#F6A599"
        opacity="0.7"
      />

      {/* Sombra suave no chão */}
      <ellipse cx="110" cy="186" rx="56" ry="9" fill="#4B3635" opacity="0.16" />

      {/* 1. PINGUIM FOFINHO */}
      {especie === 'pinguim' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Asinhas abertas */}
          <path d="M56,112 C34,104 28,116 38,128 C46,136 56,136 62,134 Z" fill="#C9C6CE" />
          <path d="M164,112 C186,104 192,116 182,128 C174,136 164,136 158,134 Z" fill="#C9C6CE" />
          {/* Corpo cinza fofinho */}
          <path
            d="M64,102 C54,126 54,166 72,178 C88,186 132,186 148,178 C166,166 166,126 156,102 Z"
            fill="#CECBD4"
          />
          {/* Tufinhos fofos na barriga */}
          <path d="M98,108 L104,114 L110,108 L116,114 L122,108" fill="none" stroke="#B2AEBA" strokeWidth="2" />
          {/* Cabeça escura */}
          <path
            d="M66,94 C64,56 84,38 110,38 C136,38 156,56 154,94 C152,110 136,116 110,116 C84,116 68,110 66,94 Z"
            fill="#56535C"
          />
          {/* Máscara branca em formato de coração */}
          <path
            d="M110,68 C100,56 76,62 76,86 C76,104 92,113 110,113 C128,113 144,104 144,86 C144,62 120,56 110,68 Z"
            fill="#FFF9F7"
            stroke={stroke}
            strokeWidth="2"
          />
          {/* Olhos brilhantes */}
          <circle cx="91" cy="86" r="6.5" fill="#352328" stroke="none" />
          <circle cx="89" cy="83.5" r="2.2" fill="#FFFFFF" stroke="none" />
          <circle cx="93" cy="88.5" r="1" fill="#FFFFFF" stroke="none" />
          <circle cx="129" cy="86" r="6.5" fill="#352328" stroke="none" />
          <circle cx="127" cy="83.5" r="2.2" fill="#FFFFFF" stroke="none" />
          <circle cx="131" cy="88.5" r="1" fill="#FFFFFF" stroke="none" />
          {/* Bochechas rosadas */}
          <ellipse cx="81" cy="95" rx="6" ry="3.5" fill="#F9A8A8" opacity="0.7" stroke="none" />
          <ellipse cx="139" cy="95" rx="6" ry="3.5" fill="#F9A8A8" opacity="0.7" stroke="none" />
          {/* Bico dourado */}
          <path d="M102,92 C102,86 118,86 118,92 C118,98 113,101 110,101 C107,101 102,98 102,92 Z" fill="#F7C36B" />
          {/* Patinhas douradas */}
          <path d="M74,174 C66,184 74,190 88,187 C94,185 95,176 89,170 Z" fill="#F5BC62" />
          <path d="M146,174 C154,184 146,190 132,187 C126,185 125,176 131,170 Z" fill="#F5BC62" />
        </g>
      )}

      {/* 2. RAPOSA VERMELHA */}
      {especie === 'raposa' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Cauda fofinha atrás */}
          <path
            d="M138,162 C164,162 186,144 182,114 C178,120 166,122 158,120 C154,104 142,102 134,122 Z"
            fill="#F38B59"
          />
          <path
            d="M164,132 C172,126 179,120 182,114 C185,134 176,148 162,154 C158,146 158,138 164,132 Z"
            fill="#FFF5ED"
            stroke="none"
          />
          {/* Corpo sentado */}
          <path d="M72,120 C58,142 58,176 80,182 C96,186 124,186 138,182 C154,176 150,142 138,120 Z" fill="#F38B59" />
          {/* Patas marrom escuro */}
          <path d="M84,148 C82,164 84,182 94,184 C102,185 104,170 102,152 Z" fill="#684947" />
          <path d="M126,148 C128,164 126,182 116,184 C108,185 106,170 108,152 Z" fill="#684947" />
          {/* Babador creme fofinho no peito */}
          <path
            d="M84,116 C82,134 94,154 108,156 C122,154 132,134 130,116 Z"
            fill="#FFF5ED"
          />
          {/* Orelhas altas pontudas */}
          <path d="M68,74 L58,34 L94,54 Z" fill="#F38B59" />
          <path d="M68,68 L63,43 L86,55 Z" fill="#FFF4EB" stroke="none" />
          <path d="M148,74 L158,34 L122,54 Z" fill="#F38B59" />
          <path d="M148,68 L153,43 L130,55 Z" fill="#FFF4EB" stroke="none" />
          {/* Cabeça */}
          <path
            d="M64,84 C62,58 84,46 108,46 C132,46 154,58 152,84 C150,104 134,116 108,116 C82,116 66,104 64,84 Z"
            fill="#F38B59"
          />
          {/* Bochechas creme */}
          <path d="M66,88 C78,86 94,94 108,114 C86,115 70,106 66,88 Z" fill="#FFF5ED" stroke="none" />
          <path d="M150,88 C138,86 122,94 108,114 C130,115 146,106 150,88 Z" fill="#FFF5ED" stroke="none" />
          {/* Olhos */}
          <circle cx="90" cy="84" r="6" fill="#352328" stroke="none" />
          <circle cx="88" cy="81.5" r="2" fill="#FFFFFF" stroke="none" />
          <circle cx="126" cy="84" r="6" fill="#352328" stroke="none" />
          <circle cx="124" cy="81.5" r="2" fill="#FFFFFF" stroke="none" />
          {/* Bochechas rosadas */}
          <ellipse cx="78" cy="94" rx="5.5" ry="3.2" fill="#F9A8A8" opacity="0.7" stroke="none" />
          <ellipse cx="138" cy="94" rx="5.5" ry="3.2" fill="#F9A8A8" opacity="0.7" stroke="none" />
          {/* Nariz e boquinha */}
          <ellipse cx="108" cy="94" rx="4.2" ry="3" fill="#4B3635" stroke="none" />
          <path d="M103,100 Q108,104 113,100" fill="none" strokeWidth="2" />
        </g>
      )}

      {/* 3. PANDA VERMELHO */}
      {especie === 'panda-vermelho' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Cauda listrada fofinha */}
          <path
            d="M78,168 C42,168 28,142 36,118 C44,104 62,106 68,124 C72,138 78,152 84,162 Z"
            fill="#EA6E43"
          />
          <path d="M40,130 Q54,126 66,136" fill="none" stroke="#B94827" strokeWidth="5" opacity="0.6" />
          <path d="M46,148 Q60,144 72,154" fill="none" stroke="#B94827" strokeWidth="5" opacity="0.6" />
          {/* Corpo marrom chocolate */}
          <path d="M74,116 C64,142 66,178 86,184 C102,188 124,188 140,184 C158,176 156,140 144,116 Z" fill="#63433E" />
          {/* Ombros laranja */}
          <path d="M76,114 C68,130 70,148 80,152 C88,144 90,126 88,116 Z" fill="#EA6E43" />
          <path d="M142,114 C150,130 148,148 138,152 C130,144 128,126 130,116 Z" fill="#EA6E43" />
          {/* Orelhas com tufos brancos */}
          <path d="M68,68 L58,36 L92,50 Z" fill="#EA6E43" />
          <path d="M69,63 L64,44 L86,52 Z" fill="#FFF8F3" stroke="none" />
          <path d="M150,68 L160,36 L126,50 Z" fill="#EA6E43" />
          <path d="M149,63 L154,44 L132,52 Z" fill="#FFF8F3" stroke="none" />
          {/* Cabeça */}
          <path
            d="M66,82 C64,56 84,44 109,44 C134,44 154,56 152,82 C150,104 134,114 109,114 C84,114 68,104 66,82 Z"
            fill="#EA6E43"
          />
          {/* Sobrancelhas brancas e focinho branco */}
          <ellipse cx="90" cy="68" rx="6" ry="3.5" fill="#FFF8F3" stroke="none" />
          <ellipse cx="128" cy="68" rx="6" ry="3.5" fill="#FFF8F3" stroke="none" />
          <ellipse cx="109" cy="96" rx="18" ry="13" fill="#FFF8F3" stroke="none" />
          {/* Olhos */}
          <circle cx="88" cy="82" r="6" fill="#352328" stroke="none" />
          <circle cx="86" cy="79.5" r="2" fill="#FFFFFF" stroke="none" />
          <circle cx="130" cy="82" r="6" fill="#352328" stroke="none" />
          <circle cx="128" cy="79.5" r="2" fill="#FFFFFF" stroke="none" />
          {/* Bochechas rosadas */}
          <ellipse cx="76" cy="92" rx="5.5" ry="3.2" fill="#F9A8A8" opacity="0.7" stroke="none" />
          <ellipse cx="142" cy="92" rx="5.5" ry="3.2" fill="#F9A8A8" opacity="0.7" stroke="none" />
          {/* Nariz e boquinha */}
          <ellipse cx="109" cy="91" rx="4.5" ry="3.2" fill="#4B3635" stroke="none" />
          <path d="M104,97 Q109,101 114,97" fill="none" strokeWidth="2" />
        </g>
      )}

      {/* 4. MORCEGO DOCE */}
      {especie === 'morcego' && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {/* Asas abertas recortadas */}
          <path
            d="M80,118 C58,92 32,96 22,114 C34,126 32,146 44,154 C54,146 66,148 78,154 Z"
            fill="#98878D"
          />
          <path
            d="M140,118 C162,92 188,96 198,114 C186,126 188,146 176,154 C166,146 154,148 142,154 Z"
            fill="#98878D"
          />
          {/* Patinhas pequenas */}
          <path d="M94,172 L90,184 M94,172 L96,184" strokeWidth="3" />
          <path d="M126,172 L124,184 M126,172 L130,184" strokeWidth="3" />
          {/* Peito super fofinho creme */}
          <path
            d="M80,122 C66,132 68,156 82,164 C88,174 104,178 110,174 C116,178 132,174 138,164 C152,156 154,132 140,122 Z"
            fill="#FFF7EE"
          />
          {/* Orelhas grandes com interior rosa pastel */}
          <path d="M78,80 L74,40 L100,66 Z" fill="#8F7E84" />
          <path d="M81,74 L78,49 L95,66 Z" fill="#E9B5C2" stroke="none" />
          <path d="M142,80 L146,40 L120,66 Z" fill="#8F7E84" />
          <path d="M139,74 L142,49 L125,66 Z" fill="#E9B5C2" stroke="none" />
          {/* Cabeça */}
          <ellipse cx="110" cy="94" rx="34" ry="28" fill="#8F7E84" />
          {/* Olhos */}
          <circle cx="94" cy="94" r="6" fill="#352328" stroke="none" />
          <circle cx="92" cy="91.5" r="2" fill="#FFFFFF" stroke="none" />
          <circle cx="126" cy="94" r="6" fill="#352328" stroke="none" />
          <circle cx="124" cy="91.5" r="2" fill="#FFFFFF" stroke="none" />
          {/* Narizinho rosa e dentinhos */}
          <ellipse cx="110" cy="98" rx="4" ry="2.6" fill="#F29EB1" stroke="none" />
          <path d="M104,104 Q110,108 116,104" fill="none" strokeWidth="1.8" />
          <polygon points="105,105 107,109 109,105" fill="#FFFFFF" stroke="none" />
          <polygon points="111,105 113,109 115,105" fill="#FFFFFF" stroke="none" />
        </g>
      )}

      {/* 5. GATINHO / CACHORRINHO / COELHO / CORUJINHA (Mesmo estilo kawaii pastel) */}
      {(especie === 'gatinho' || especie === 'cachorrinho' || especie === 'coelho' || especie === 'corujinha') && (
        <g stroke={stroke} strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
          {especie === 'coelho' ? (
            <>
              <ellipse cx="88" cy="52" rx="11" ry="28" fill="#FFF7F9" />
              <ellipse cx="88" cy="54" rx="5.5" ry="18" fill="#F8BBD0" stroke="none" />
              <ellipse cx="132" cy="52" rx="11" ry="28" fill="#FFF7F9" />
              <ellipse cx="132" cy="54" rx="5.5" ry="18" fill="#F8BBD0" stroke="none" />
            </>
          ) : especie === 'cachorrinho' ? (
            <>
              <ellipse cx="66" cy="92" rx="13" ry="24" transform="rotate(14 66 92)" fill="#D29564" />
              <ellipse cx="154" cy="92" rx="13" ry="24" transform="rotate(-14 154 92)" fill="#D29564" />
            </>
          ) : especie === 'gatinho' ? (
            <>
              <path d="M70,78 L64,42 L96,62 Z" fill="#FFF5F0" />
              <path d="M72,72 L68,50 L88,63 Z" fill="#F9B8C6" stroke="none" />
              <path d="M150,78 L156,42 L124,62 Z" fill="#FFF5F0" />
              <path d="M148,72 L152,50 L132,63 Z" fill="#F9B8C6" stroke="none" />
            </>
          ) : (
            <>
              <path d="M74,66 L68,46 L90,58 Z" fill="#8C7B9E" />
              <path d="M146,66 L152,46 L130,58 Z" fill="#8C7B9E" />
            </>
          )}

          {/* Corpo fofinho */}
          <path
            d="M72,118 C62,142 64,176 84,182 C98,186 122,186 136,182 C156,176 158,142 148,118 Z"
            fill={
              especie === 'cachorrinho'
                ? '#F4C698'
                : especie === 'corujinha'
                  ? '#9B8AB0'
                  : '#FFF8F4'
            }
          />
          <ellipse cx="110" cy="150" rx="22" ry="24" fill="#FFFFFF" opacity="0.7" stroke="none" />
          {/* Cabeça */}
          <ellipse
            cx="110"
            cy="92"
            rx="42"
            ry="34"
            fill={
              especie === 'cachorrinho'
                ? '#F4C698'
                : especie === 'corujinha'
                  ? '#9B8AB0'
                  : '#FFF8F4'
            }
          />
          {especie === 'corujinha' && (
            <>
              <circle cx="94" cy="90" r="13" fill="#FFF9F5" stroke="none" />
              <circle cx="126" cy="90" r="13" fill="#FFF9F5" stroke="none" />
            </>
          )}
          {/* Olhos brilhantes */}
          <circle cx="92" cy="90" r="6.2" fill="#352328" stroke="none" />
          <circle cx="90" cy="87.5" r="2.1" fill="#FFFFFF" stroke="none" />
          <circle cx="128" cy="90" r="6.2" fill="#352328" stroke="none" />
          <circle cx="126" cy="87.5" r="2.1" fill="#FFFFFF" stroke="none" />
          {/* Bochechas */}
          <ellipse cx="78" cy="100" rx="6" ry="3.4" fill="#F9A8A8" opacity="0.7" stroke="none" />
          <ellipse cx="142" cy="100" rx="6" ry="3.4" fill="#F9A8A8" opacity="0.7" stroke="none" />
          {/* Focinho */}
          {especie === 'corujinha' ? (
            <polygon points="105,94 115,94 110,102" fill="#F7C36B" />
          ) : (
            <>
              <ellipse cx="110" cy="98" rx="4.2" ry="3" fill={especie === 'coelho' ? '#F29EB1' : '#4B3635'} stroke="none" />
              <path d="M104,104 Q110,108 116,104" fill="none" strokeWidth="2" />
            </>
          )}
        </g>
      )}

      {/* Acessórios do Mascote */}
      {acessorio === 'laco' && (
        <g transform="translate(110, 118)" stroke={stroke} strokeWidth="2">
          <path d="M0,0 L-16,-9 L-16,9 Z" fill="#F472B6" />
          <path d="M0,0 L16,-9 L16,9 Z" fill="#F472B6" />
          <circle cx="0" cy="0" r="4.5" fill="#FBCFE8" />
        </g>
      )}
      {acessorio === 'cachecol' && (
        <g stroke={stroke} strokeWidth="2">
          <path d="M74,116 Q110,130 146,116 Q144,128 110,136 Q76,128 74,116 Z" fill="#FB7185" />
          <path d="M124,124 L134,152 L118,154 L112,126 Z" fill="#F43F5E" />
        </g>
      )}
      {acessorio === 'coroa-flores' && (
        <g transform="translate(110, 44)">
          <circle cx="-18" cy="4" r="6" fill="#FBCFE8" stroke={stroke} strokeWidth="1.6" />
          <circle cx="-18" cy="4" r="2" fill="#FBBF24" />
          <circle cx="0" cy="0" r="7" fill="#FDE68A" stroke={stroke} strokeWidth="1.6" />
          <circle cx="0" cy="0" r="2.2" fill="#F97316" />
          <circle cx="18" cy="4" r="6" fill="#C4B5FD" stroke={stroke} strokeWidth="1.6" />
          <circle cx="18" cy="4" r="2" fill="#FBBF24" />
        </g>
      )}
      {acessorio === 'oculos' && (
        <g stroke="#352328" strokeWidth="2.4" fill="rgba(255,255,255,0.25)">
          <circle cx="91" cy="87" r="11" />
          <circle cx="129" cy="87" r="11" />
          <line x1="102" y1="87" x2="118" y2="87" />
        </g>
      )}

      {/* Efeitos de reação ao cuidar */}
      {animacao === 'loving' && (
        <text x="102" y="30" fontSize="22">
          💖
        </text>
      )}
      {animacao === 'eating' && (
        <text x="102" y="30" fontSize="22">
          🍓
        </text>
      )}
      {animacao === 'grooming' && (
        <text x="102" y="30" fontSize="22">
          ✨
        </text>
      )}
      {animacao === 'sleeping' && (
        <text x="148" y="42" fontSize="20">
          💤
        </text>
      )}
    </svg>
  );
}

interface MascotesSantuarioProps {
  petAtual: AvatarConfig['pet'];
  onSelecionarPet: (pet: AvatarConfig['pet']) => void;
  onNotificar?: (titulo: string, mensagem: string) => void;
}

export default function MascotesSantuario({
  petAtual,
  onSelecionarPet,
  onNotificar,
}: MascotesSantuarioProps) {
  const [estado, setEstado] = useState<EstadoMascote>(() => {
    try {
      const salvo = localStorage.getItem(STORAGE_MASCOTE_KEY);
      if (salvo) return JSON.parse(salvo) as EstadoMascote;
    } catch {
      /* ignore */
    }
    return ESTADO_INICIAL;
  });

  const [animacao, setAnimacao] = useState<KawaiiMascoteSVGProps['animacao']>('idle');
  const [editandoNome, setEditandoNome] = useState(false);
  const [nomeTemp, setNomeTemp] = useState('');

  const especieAtiva: MascoteId = petAtual === 'nenhum' ? 'pinguim' : petAtual;
  const infoAtiva = MASCOTES_CATALOGO.find((m) => m.id === especieAtiva) || MASCOTES_CATALOGO[0];
  const nomeMascote = estado.nomes[especieAtiva] || infoAtiva.nomePadrao;
  const acessorioAtual = estado.acessorios[especieAtiva] || 'nenhum';

  const nivel = Math.floor(estado.xp / 100) + 1;
  const xpProgresso = estado.xp % 100;
  const mediaBemEstar = Math.round((estado.fome + estado.afeto + estado.energia + estado.higiene) / 4);
  const humorTexto =
    mediaBemEstar >= 80
      ? 'Radiante & Acolhido'
      : mediaBemEstar >= 55
        ? 'Tranquilo & Feliz'
        : 'Precisando de Carinho';

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_MASCOTE_KEY, JSON.stringify(estado));
    } catch {
      /* ignore */
    }
  }, [estado]);

  const executarAcao = (
    tipo: 'eating' | 'loving' | 'playing' | 'grooming' | 'sleeping',
    logTexto: string,
    deltas: { fome?: number; afeto?: number; energia?: number; higiene?: number; xp: number }
  ) => {
    ambientAudio.playSuccessChime();
    setAnimacao(tipo);
    setTimeout(() => setAnimacao('idle'), 1400);

    const hora = new Date().toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    setEstado((prev) => ({
      ...prev,
      fome: Math.min(100, Math.max(0, prev.fome + (deltas.fome ?? 0))),
      afeto: Math.min(100, Math.max(0, prev.afeto + (deltas.afeto ?? 0))),
      energia: Math.min(100, Math.max(0, prev.energia + (deltas.energia ?? 0))),
      higiene: Math.min(100, Math.max(0, prev.higiene + (deltas.higiene ?? 0))),
      xp: prev.xp + deltas.xp,
      diario: [{ id: String(Date.now()), texto: `${nomeMascote}: ${logTexto}`, hora }, ...prev.diario].slice(0, 6),
    }));

    onNotificar?.(`Cuidado com ${nomeMascote}`, `${logTexto} (+${deltas.xp} XP de vínculo)`);
  };

  const salvarNome = () => {
    const limpo = nomeTemp.trim();
    if (limpo) {
      setEstado((prev) => ({
        ...prev,
        nomes: { ...prev.nomes, [especieAtiva]: limpo },
      }));
    }
    setEditandoNome(false);
  };

  const barras = [
    { label: 'Saciedade', valor: estado.fome, cor: 'bg-amber-500' },
    { label: 'Afeto & Carinho', valor: estado.afeto, cor: 'bg-rose-500' },
    { label: 'Energia', valor: estado.energia, cor: 'bg-emerald-500' },
    { label: 'Higiene & Pelagem', valor: estado.higiene, cor: 'bg-sky-500' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-10 space-y-8">
      {/* Cabeçalho */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <span className="inline-flex items-center gap-1.5 bg-rose-50 text-rose-700 text-xs font-bold px-3 py-1 rounded-full border border-rose-200">
            <Heart className="w-3.5 h-3.5 fill-current" /> Santuário de Mascotes
          </span>
          <h1 className="text-2xl md:text-3xl font-extrabold text-slate-900 mt-2">
            Cuide do seu Companheiro Emocional
          </h1>
          <p className="text-sm text-slate-500">
            Área dedicada e separada do seu avatar para alimentar, dar carinho, escovar e fortalecer seu vínculo.
          </p>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl px-4 py-3 flex items-center gap-4 shadow-sm">
          <div className="bg-amber-100 text-amber-700 p-2.5 rounded-xl">
            <Award className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-slate-400 uppercase">Vínculo Nível {nivel}</p>
            <div className="w-36 h-2 bg-slate-100 rounded-full overflow-hidden mt-1">
              <div className="h-full bg-amber-500 rounded-full transition-all" style={{ width: `${xpProgresso}%` }} />
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">{xpProgresso}/100 XP para o próximo nível</p>
          </div>
        </div>
      </div>

      {/* Área Principal: Estúdio de Cuidados + Seleção */}
      <div className="grid lg:grid-cols-12 gap-8 items-start">
        {/* Painel Esquerdo: Palco Interativo do Mascote */}
        <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 shadow-lg p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              {editandoNome ? (
                <div className="flex items-center gap-1.5">
                  <input
                    type="text"
                    value={nomeTemp}
                    onChange={(e) => setNomeTemp(e.target.value)}
                    placeholder={infoAtiva.nomePadrao}
                    className="px-2.5 py-1 text-sm font-bold border border-indigo-300 rounded-lg focus:outline-none"
                    maxLength={18}
                  />
                  <button
                    type="button"
                    onClick={salvarNome}
                    className="p-1.5 bg-emerald-600 text-white rounded-lg"
                  >
                    <Check className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <h2 className="text-xl font-extrabold text-slate-900">{nomeMascote}</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setNomeTemp(nomeMascote);
                      setEditandoNome(true);
                    }}
                    className="text-slate-400 hover:text-indigo-600 transition"
                    title="Renomear mascote"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              <p className="text-xs text-slate-500">{infoAtiva.especie}</p>
            </div>
            <span className="text-xs font-bold px-3 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {humorTexto}
            </span>
          </div>

          <div className="flex flex-col items-center justify-center bg-gradient-to-b from-slate-50 to-white rounded-2xl py-4 border border-slate-100">
            <KawaiiMascoteSVG
              especie={especieAtiva}
              size={230}
              acessorio={acessorioAtual}
              animacao={animacao}
            />
            <p className="text-xs text-slate-500 text-center px-4 mt-1">{infoAtiva.personalidade}</p>
          </div>

          {/* Barras de Status */}
          <div className="space-y-3">
            {barras.map((b) => (
              <div key={b.label} className="space-y-1">
                <div className="flex justify-between text-xs font-semibold text-slate-700">
                  <span>{b.label}</span>
                  <span>{b.valor}%</span>
                </div>
                <div className="h-2.5 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${b.cor} rounded-full transition-all duration-500`}
                    style={{ width: `${b.valor}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Botões de Cuidado Profissional */}
          <div className="grid grid-cols-5 gap-2 pt-1">
            <button
              type="button"
              onClick={() => executarAcao('eating', 'Lanchinho saudável servido!', { fome: 18, energia: 5, xp: 15 })}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 transition text-[11px] font-bold"
            >
              <Utensils className="w-4 h-4" /> Alimentar
            </button>
            <button
              type="button"
              onClick={() => executarAcao('loving', 'Recebeu muito carinho!', { afeto: 20, xp: 15 })}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 transition text-[11px] font-bold"
            >
              <Heart className="w-4 h-4" /> Carinho
            </button>
            <button
              type="button"
              onClick={() => executarAcao('playing', 'Brincou alegremente!', { afeto: 12, energia: -8, fome: -6, xp: 20 })}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 transition text-[11px] font-bold"
            >
              <Gamepad2 className="w-4 h-4" /> Brincar
            </button>
            <button
              type="button"
              onClick={() => executarAcao('grooming', 'Pelagem escovada e macia!', { higiene: 20, afeto: 5, xp: 15 })}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 transition text-[11px] font-bold"
            >
              <Bath className="w-4 h-4" /> Escovar
            </button>
            <button
              type="button"
              onClick={() => executarAcao('sleeping', 'Tirou uma soneca revigorante!', { energia: 24, xp: 12 })}
              className="flex flex-col items-center gap-1 p-2.5 rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 transition text-[11px] font-bold"
            >
              <Moon className="w-4 h-4" /> Soneca
            </button>
          </div>
        </div>

        {/* Painel Direito: Catálogo de Mascotes, Acessórios & Diário */}
        <div className="lg:col-span-7 space-y-6">
          {/* Seleção de Espécie */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-rose-500" /> Escolha seu Mascote Companheiro
              </h3>
              <button
                type="button"
                onClick={() => onSelecionarPet('nenhum')}
                className={`text-xs font-semibold px-3 py-1 rounded-full border transition ${
                  petAtual === 'nenhum'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-500 border-slate-200 hover:bg-slate-100'
                }`}
              >
                Ocultar do Avatar
              </button>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {MASCOTES_CATALOGO.map((m) => {
                const selecionado = petAtual === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onSelecionarPet(m.id)}
                    className={`relative p-3 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                      selecionado
                        ? 'border-rose-500 bg-rose-50/60 ring-2 ring-rose-200 shadow-sm'
                        : 'border-slate-200 hover:border-rose-300 bg-white'
                    }`}
                  >
                    {m.destaqueNovo && (
                      <span className="absolute top-2 right-2 text-[9px] font-extrabold uppercase bg-indigo-600 text-white px-1.5 py-0.5 rounded-full">
                        Novo
                      </span>
                    )}
                    <KawaiiMascoteSVG especie={m.id} size={86} />
                    <div>
                      <p className="text-xs font-extrabold text-slate-900">{m.especie}</p>
                      <p className="text-[10px] text-slate-500">{estado.nomes[m.id] || m.nomePadrao}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Acessórios do Mascote */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Acessórios de {nomeMascote}</h3>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: 'nenhum', label: 'Sem Acessório' },
                  { id: 'laco', label: '🎀 Lacinho Rosa' },
                  { id: 'cachecol', label: '🧣 Cachecol Quentinho' },
                  { id: 'coroa-flores', label: '🌸 Coroa de Flores' },
                  { id: 'oculos', label: '👓 Óculos Redondo' },
                ] as { id: AcessorioMascote; label: string }[]
              ).map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() =>
                    setEstado((prev) => ({
                      ...prev,
                      acessorios: { ...prev.acessorios, [especieAtiva]: acc.id },
                    }))
                  }
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    acessorioAtual === acc.id
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {acc.label}
                </button>
              ))}
            </div>
          </div>

          {/* Diário de Cuidados */}
          <div className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Diário de Cuidados Recentes</h3>
            <div className="space-y-2">
              {estado.diario.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between text-xs bg-slate-50 border border-slate-100 px-3.5 py-2.5 rounded-xl"
                >
                  <span className="text-slate-700 font-medium">{item.texto}</span>
                  <span className="text-[11px] text-slate-400 shrink-0 ml-2">{item.hora}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
