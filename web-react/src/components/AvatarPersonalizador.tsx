import React, { useState } from 'react';
import { Sparkles, Check, Shuffle, Crown, Heart, PartyPopper, Lock, Gem } from 'lucide-react';
import { ambientAudio } from '../utils/ambientAudio';

export interface AvatarConfig {
  especie: 'humano-fem' | 'humano-masc' | 'humano-neutro';
  pele: string;
  orelha?: 'normal' | 'elfo';
  marcaRosto?: 'nenhuma' | 'sardas' | 'listras-navi' | 'estrelinhas' | 'coracao';
  corOlho?: string;
  cabelo:
    | 'ondulado'
    | 'longo'
    | 'curto'
    | 'franja-reta'
    | 'cacheado'
    | 'rabo-alto'
    | 'rabo-lateral'
    | 'tranca-lateral'
    | 'maria-chiquinha'
    | 'coque'
    | 'coque-duplo'
    | 'coque-baguncado'
    | 'cortininha'
    | 'wolf-cut'
    | 'box-braids'
    | 'topete'
    | 'moicano'
    | 'curto-social'
    | 'degrade'
    | 'undercut'
    | 'sidecut'
    | 'cachos-curtos'
    | 'afro-curto'
    | 'baguncado'
    | 'careca';
  corCabelo: string;
  expressao: 'empolgado' | 'sorridente' | 'doce' | 'piscando' | 'sereno' | 'apaixonado' | 'estrela' | 'bobo';
  roupa:
    | 'gola-alta'
    | 'moletom'
    | 'camiseta'
    | 'jardineira'
    | 'blazer'
    | 'sueter'
    | 'jaqueta'
    | 'kimono'
    | 'capa-heroi'
    | 'frio-cachecol'
    | 'frio-sobretudo'
    | 'frio-trico'
    | 'frio-parka'
    | 'fantasia-gato'
    | 'fantasia-panda'
    | 'fantasia-raposa'
    | 'fantasia-sapo'
    | 'fantasia-dino'
    | 'fantasia-coelho';
  corRoupa: string;
  acessorio:
    | 'nenhum'
    | 'brincos'
    | 'argolas'
    | 'oculos'
    | 'oculos-sol'
    | 'fones'
    | 'flor'
    | 'tiara'
    | 'coroa'
    | 'laco-gigante'
    | 'chapeu-festa'
    | 'aureola'
    | 'chupeta'
    | 'bigode'
    | 'nariz-palhaco'
    | 'pirulito'
    | 'mascara-dormir'
    | 'bandaid'
    | 'raro-cristal'
    | 'raro-borboleta'
    | 'raro-oculos-estrela'
    | 'raro-aura-fenix';
  costas?:
    | 'nenhum'
    | 'asas-anjo'
    | 'asas-borboleta'
    | 'mochila-fofa'
    | 'capa-estrelas'
    | 'asas-dragao'
    | 'casco-tartaruga';
  pose?: 'normal' | 'inclinado' | 'acenando' | 'pensativo' | 'dancando';
  pet:
    | 'nenhum'
    | 'pinguim'
    | 'raposa'
    | 'panda-vermelho'
    | 'morcego'
    | 'gatinho'
    | 'cachorrinho'
    | 'passarinho'
    | 'coelho'
    | 'tartaruga'
    | 'pintinho'
    | 'raposinha'
    | 'pandinha'
    | 'corujinha'
    | 'unicornio'
    | 'dragaozinho'
    | 'hamster';
  fundo: string;
  fundoAnimado?: 'nenhum' | 'aurora' | 'estrelas' | 'coracoes' | 'bolhas';
}

export const AVATAR_PADRAO: AvatarConfig = {
  especie: 'humano-fem',
  pele: '#FDE2D2',
  orelha: 'normal',
  marcaRosto: 'nenhuma',
  corOlho: '#2F6F95',
  cabelo: 'ondulado',
  corCabelo: '#8B7268',
  expressao: 'empolgado',
  roupa: 'gola-alta',
  corRoupa: '#3C3E42',
  acessorio: 'brincos',
  costas: 'nenhum',
  pose: 'normal',
  pet: 'gatinho',
  fundo: 'linear-gradient(135deg, #FCE4EC 0%, #E8EAF6 100%)',
  fundoAnimado: 'nenhum',
};

export const ITENS_RAROS_TRILHA = [
  {
    id: 'raro-cristal' as const,
    nome: '💎 Coroa de Cristal',
    etapaNecessaria: 6,
    dica: 'Desbloqueia na Etapa 6 (Baú do Despertar)',
  },
  {
    id: 'raro-borboleta' as const,
    nome: '🦋 Presilha Borboleta Mágica',
    etapaNecessaria: 12,
    dica: 'Desbloqueia na Etapa 12 (Baú da Clareza)',
  },
  {
    id: 'raro-oculos-estrela' as const,
    nome: '🌟 Óculos Estrela Dourada',
    etapaNecessaria: 15,
    dica: 'Desbloqueia na Etapa 15 (Ciclo da Natureza)',
  },
  {
    id: 'raro-aura-fenix' as const,
    nome: '🔥 Asas & Aura Fênix',
    etapaNecessaria: 18,
    dica: 'Desbloqueia na Etapa 18 (Coroa Mestre Zen)',
  },
];

const TONS_PELE = [
  { nome: 'Claro Pêssego', hex: '#FDE2D2' },
  { nome: 'Claro Quente', hex: '#F5CBA7' },
  { nome: 'Dourado', hex: '#DDA97E' },
  { nome: 'Bronzeado', hex: '#B97C50' },
  { nome: 'Retinto Suave', hex: '#8D5534' },
  { nome: 'Retinto Profundo', hex: '#5A3422' },
  { nome: 'Azul Fantasia', hex: '#79B8F3' },
  { nome: 'Lavanda Fantasia', hex: '#C5B4E3' },
  { nome: 'Menta Fantasia', hex: '#A8E6CF' },
];

const CORES_OLHO = [
  { nome: 'Azul Petróleo', hex: '#2F6F95' },
  { nome: 'Castanho', hex: '#5D4037' },
  { nome: 'Âmbar Mel', hex: '#D49A2A' },
  { nome: 'Verde Esmeralda', hex: '#2E7D32' },
  { nome: 'Violeta', hex: '#7E57C2' },
  { nome: 'Rosa Quartzo', hex: '#D81B60' },
  { nome: 'Azul Gelo', hex: '#4FC3F7' },
];

const CORES_CABELO = [
  { nome: 'Castanho Acinzentado', hex: '#8B7268' },
  { nome: 'Castanho Escuro', hex: '#4A342E' },
  { nome: 'Preto Suave', hex: '#2C2F36' },
  { nome: 'Caramelo', hex: '#A86B3E' },
  { nome: 'Loiro Mel', hex: '#E6BA67' },
  { nome: 'Loiro Platinado', hex: '#F3E5AB' },
  { nome: 'Ruivo Pêssego', hex: '#D96B43' },
  { nome: 'Vinho Borgonha', hex: '#7B243B' },
  { nome: 'Lavanda Pastel', hex: '#9D8CD6' },
  { nome: 'Roxo Místico', hex: '#6A1B9A' },
  { nome: 'Rosa Algodão', hex: '#F07DA5' },
  { nome: 'Azul Royal', hex: '#2962FF' },
  { nome: 'Azul Menta', hex: '#4EA8DE' },
  { nome: 'Verde Esmeralda', hex: '#26A69A' },
  { nome: 'Branco Neve', hex: '#E2E6EE' },
];

const CORES_ROUPA = [
  { nome: 'Grafite Moderno', hex: '#3C3E42' },
  { nome: 'Índigo Master', hex: '#5C6BC0' },
  { nome: 'Coral Acolhedor', hex: '#FF7849' },
  { nome: 'Verde Duo', hex: '#58CC02' },
  { nome: 'Lavanda Pastel', hex: '#9575CD' },
  { nome: 'Azul Céu', hex: '#29B6F6' },
  { nome: 'Rosa Vibrante', hex: '#EC407A' },
  { nome: 'Amarelo Sol', hex: '#FFB300' },
  { nome: 'Vinho Inverno', hex: '#880E4F' },
  { nome: 'Verde Pinheiro', hex: '#1B5E20' },
];

const FUNDOS_AVATAR: {
  nome: string;
  css: string;
  animado: NonNullable<AvatarConfig['fundoAnimado']>;
}[] = [
  { nome: 'Algodão Doce', css: 'linear-gradient(135deg, #FCE4EC 0%, #E8EAF6 100%)', animado: 'nenhum' },
  { nome: 'Brisa Sálvia', css: 'linear-gradient(135deg, #E8F5E9 0%, #E0F7FA 100%)', animado: 'nenhum' },
  { nome: 'Aurora Animada', css: 'linear-gradient(120deg, #A1C4FD 0%, #C2E9FB 35%, #E0C3FC 70%, #FBC2EB 100%)', animado: 'aurora' },
  { nome: 'Noite Estrelada', css: 'linear-gradient(135deg, #1E295E 0%, #4A2B8C 100%)', animado: 'estrelas' },
  { nome: 'Amor & Acolhimento', css: 'linear-gradient(135deg, #FFE4EC 0%, #FFF0E5 100%)', animado: 'coracoes' },
  { nome: 'Bolhas Zen', css: 'linear-gradient(135deg, #D4FC79 0%, #96E6A1 100%)', animado: 'bolhas' },
  { nome: 'Escuro Moderno', css: 'linear-gradient(135deg, #3D3F43 0%, #2C2E32 100%)', animado: 'nenhum' },
];

function PetMascote({ pet }: { pet: AvatarConfig['pet'] }) {
  if (pet === 'nenhum') return null;

  return (
    <g className="pet-bounce" transform="translate(150, 146)">
      {pet === 'gatinho' && (
        <g>
          <path d="M32,36 Q44,20 38,14" fill="none" stroke="#FF9800" strokeWidth="4.5" strokeLinecap="round" />
          <ellipse cx="20" cy="30" rx="13" ry="14" fill="#FFB74D" />
          <polygon points="8,16 12,3 19,13" fill="#FFB74D" />
          <polygon points="32,16 28,3 21,13" fill="#FFB74D" />
          <circle cx="20" cy="19" r="12.5" fill="#FFB74D" />
          <circle cx="15" cy="18" r="3" fill="#FFFFFF" />
          <circle cx="15" cy="18" r="1.8" fill="#1E293B" />
          <circle cx="25" cy="18" r="3" fill="#FFFFFF" />
          <circle cx="25" cy="18" r="1.8" fill="#1E293B" />
          <polygon points="18.5,22 21.5,22 20,24" fill="#FF7043" />
        </g>
      )}
      {pet === 'cachorrinho' && (
        <g>
          <ellipse cx="20" cy="30" rx="13" ry="13" fill="#D7CCC8" />
          <ellipse cx="7" cy="20" rx="4.5" ry="9.5" fill="#8D6E63" />
          <ellipse cx="33" cy="20" rx="4.5" ry="9.5" fill="#8D6E63" />
          <circle cx="20" cy="18" r="12.5" fill="#EFEBE9" />
          <circle cx="15" cy="16.5" r="2.2" fill="#1E293B" />
          <circle cx="25" cy="16.5" r="2.2" fill="#1E293B" />
          <ellipse cx="20" cy="21" rx="3.5" ry="2.2" fill="#4E342E" />
        </g>
      )}
      {pet === 'passarinho' && (
        <g>
          <ellipse cx="20" cy="28" rx="12" ry="14" fill="#4FC3F7" />
          <ellipse cx="20" cy="31" rx="7.5" ry="9" fill="#E1F5FE" />
          <circle cx="15.5" cy="22" r="2.5" fill="#1E293B" />
          <circle cx="24.5" cy="22" r="2.5" fill="#1E293B" />
          <polygon points="17.5,25 22.5,25 20,29" fill="#FFB300" />
        </g>
      )}
      {pet === 'coelho' && (
        <g>
          <ellipse cx="14" cy="4" rx="4" ry="11" fill="#FFFFFF" />
          <ellipse cx="26" cy="4" rx="4" ry="11" fill="#FFFFFF" />
          <ellipse cx="14" cy="5" rx="1.8" ry="6.5" fill="#F8BBD0" />
          <ellipse cx="26" cy="5" rx="1.8" ry="6.5" fill="#F8BBD0" />
          <circle cx="20" cy="22" r="12.5" fill="#FFFFFF" />
          <circle cx="15.5" cy="20" r="2" fill="#1E293B" />
          <circle cx="24.5" cy="20" r="2" fill="#1E293B" />
          <circle cx="20" cy="23.5" r="1.8" fill="#F48FB1" />
        </g>
      )}
      {pet === 'tartaruga' && (
        <g>
          <path d="M5,38 C5,18 35,18 35,38 Z" fill="#66BB6A" />
          <circle cx="36" cy="33" r="7.5" fill="#A5D6A7" />
          <circle cx="38" cy="31" r="1.8" fill="#1E293B" />
        </g>
      )}
      {pet === 'pintinho' && (
        <g>
          <ellipse cx="20" cy="29" rx="12.5" ry="13.5" fill="#FFEE58" />
          <circle cx="15.5" cy="25" r="2.2" fill="#1E293B" />
          <circle cx="24.5" cy="25" r="2.2" fill="#1E293B" />
          <polygon points="17.5,28.5 22.5,28.5 20,32" fill="#FF7043" />
        </g>
      )}
      {pet === 'raposinha' && (
        <g>
          <ellipse cx="20" cy="31" rx="13" ry="13" fill="#FF7043" />
          <polygon points="8,16 11,3 19,13" fill="#FF7043" />
          <polygon points="32,16 29,3 21,13" fill="#FF7043" />
          <circle cx="20" cy="20" r="12" fill="#FF7043" />
          <path d="M9,22 Q20,31 31,22 Q28,31 20,32 Q12,31 9,22 Z" fill="#FFF3E0" />
          <circle cx="15.5" cy="19" r="2.2" fill="#1E293B" />
          <circle cx="24.5" cy="19" r="2.2" fill="#1E293B" />
          <circle cx="20" cy="23" r="2" fill="#1E293B" />
        </g>
      )}
      {pet === 'pandinha' && (
        <g>
          <circle cx="10" cy="11" r="5" fill="#263238" />
          <circle cx="30" cy="11" r="5" fill="#263238" />
          <circle cx="20" cy="22" r="13" fill="#FFFFFF" />
          <ellipse cx="15" cy="21" rx="3.8" ry="4.5" fill="#263238" />
          <ellipse cx="25" cy="21" rx="3.8" ry="4.5" fill="#263238" />
          <circle cx="15" cy="21" r="1.3" fill="#FFFFFF" />
          <circle cx="25" cy="21" r="1.3" fill="#FFFFFF" />
          <circle cx="20" cy="25" r="2" fill="#263238" />
        </g>
      )}
      {pet === 'corujinha' && (
        <g>
          <ellipse cx="20" cy="27" rx="13" ry="15" fill="#7E57C2" />
          <circle cx="15" cy="21" r="4.5" fill="#FFFFFF" />
          <circle cx="25" cy="21" r="4.5" fill="#FFFFFF" />
          <circle cx="15" cy="21" r="2" fill="#1E293B" />
          <circle cx="25" cy="21" r="2" fill="#1E293B" />
          <polygon points="18,24 22,24 20,28" fill="#FFB300" />
        </g>
      )}
      {pet === 'unicornio' && (
        <g>
          <polygon points="18,12 20,0 22,12" fill="#FFD54F" />
          <circle cx="20" cy="23" r="13" fill="#FFFFFF" />
          <path d="M10,14 Q16,8 22,13" fill="none" stroke="#EC407A" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="15.5" cy="22" r="2.2" fill="#1E293B" />
          <circle cx="24.5" cy="22" r="2.2" fill="#1E293B" />
          <ellipse cx="20" cy="27" rx="5" ry="3.5" fill="#F8BBD0" />
        </g>
      )}
      {pet === 'dragaozinho' && (
        <g>
          <polygon points="8,24 2,16 12,20" fill="#80CBC4" />
          <polygon points="32,24 38,16 28,20" fill="#80CBC4" />
          <circle cx="20" cy="24" r="13" fill="#26A69A" />
          <circle cx="15.5" cy="22" r="2.2" fill="#FFF59D" />
          <circle cx="24.5" cy="22" r="2.2" fill="#FFF59D" />
          <circle cx="15.5" cy="22" r="1.1" fill="#1E293B" />
          <circle cx="24.5" cy="22" r="1.1" fill="#1E293B" />
        </g>
      )}
      {pet === 'pinguim' && (
        <g stroke="#4B3635" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="20" cy="29" rx="13" ry="13" fill="#CECBD4" />
          <ellipse cx="20" cy="17" rx="11.5" ry="10.5" fill="#56535C" />
          <path d="M20,13 C16,10 11,12 11,18 C11,23 15,25 20,25 C25,25 29,23 29,18 C29,12 24,10 20,13 Z" fill="#FFF9F7" />
          <circle cx="15.5" cy="18" r="2" fill="#352328" stroke="none" />
          <circle cx="24.5" cy="18" r="2" fill="#352328" stroke="none" />
          <ellipse cx="20" cy="21" rx="2.6" ry="1.8" fill="#F7C36B" />
          <ellipse cx="14" cy="40" rx="3.5" ry="2" fill="#F5BC62" />
          <ellipse cx="26" cy="40" rx="3.5" ry="2" fill="#F5BC62" />
        </g>
      )}
      {pet === 'raposa' && (
        <g stroke="#4B3635" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M28,36 C36,36 41,28 38,20 C35,23 32,24 28,24 Z" fill="#F38B59" />
          <ellipse cx="20" cy="31" rx="11" ry="11" fill="#F38B59" />
          <path d="M13,26 Q20,37 27,26 Z" fill="#FFF5ED" />
          <polygon points="9,16 7,4 16,12" fill="#F38B59" />
          <polygon points="31,16 33,4 24,12" fill="#F38B59" />
          <circle cx="20" cy="18" r="11" fill="#F38B59" />
          <circle cx="16" cy="17.5" r="1.9" fill="#352328" stroke="none" />
          <circle cx="24" cy="17.5" r="1.9" fill="#352328" stroke="none" />
          <circle cx="20" cy="21" r="1.6" fill="#4B3635" stroke="none" />
        </g>
      )}
      {pet === 'panda-vermelho' && (
        <g stroke="#4B3635" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11,36 C3,35 1,26 5,20 C9,22 11,26 12,32 Z" fill="#EA6E43" />
          <ellipse cx="20" cy="31" rx="11" ry="11" fill="#63433E" />
          <polygon points="9,16 7,5 16,12" fill="#EA6E43" />
          <polygon points="31,16 33,5 24,12" fill="#EA6E43" />
          <circle cx="20" cy="18" r="11" fill="#EA6E43" />
          <ellipse cx="20" cy="22" rx="5.5" ry="4" fill="#FFF8F3" stroke="none" />
          <circle cx="15.5" cy="18" r="1.9" fill="#352328" stroke="none" />
          <circle cx="24.5" cy="18" r="1.9" fill="#352328" stroke="none" />
          <circle cx="20" cy="21" r="1.6" fill="#4B3635" stroke="none" />
        </g>
      )}
      {pet === 'morcego' && (
        <g stroke="#4B3635" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
          <path d="M11,22 C5,16 1,18 0,24 C4,28 5,32 10,32 Z" fill="#98878D" />
          <path d="M29,22 C35,16 39,18 40,24 C36,28 35,32 30,32 Z" fill="#98878D" />
          <ellipse cx="20" cy="30" rx="10" ry="9" fill="#FFF7EE" />
          <polygon points="12,17 11,6 17,14" fill="#8F7E84" />
          <polygon points="28,17 29,6 23,14" fill="#8F7E84" />
          <ellipse cx="20" cy="20" rx="10" ry="8" fill="#8F7E84" />
          <circle cx="16" cy="20" r="1.8" fill="#352328" stroke="none" />
          <circle cx="24" cy="20" r="1.8" fill="#352328" stroke="none" />
          <circle cx="20" cy="22" r="1.4" fill="#F29EB1" stroke="none" />
        </g>
      )}
      {pet === 'hamster' && (
        <g>
          <circle cx="10" cy="14" r="4" fill="#FFCC80" />
          <circle cx="30" cy="14" r="4" fill="#FFCC80" />
          <circle cx="20" cy="25" r="13.5" fill="#FFE0B2" />
          <circle cx="12" cy="27" r="3.5" fill="#FFAB91" opacity="0.65" />
          <circle cx="28" cy="27" r="3.5" fill="#FFAB91" opacity="0.65" />
          <circle cx="15.5" cy="22" r="2" fill="#1E293B" />
          <circle cx="24.5" cy="22" r="2" fill="#1E293B" />
        </g>
      )}
    </g>
  );
}

export function AvatarPreview({
  config,
  size = 160,
  mode = 'full',
  celebrating = false,
  className = '',
}: {
  config: AvatarConfig;
  size?: number;
  mode?: 'head' | 'full' | 'full-body';
  celebrating?: boolean;
  className?: string;
}) {
  const {
    especie = 'humano-fem',
    pele = '#FDE2D2',
    orelha = 'normal',
    marcaRosto = 'nenhuma',
    corOlho = '#2F6F95',
    cabelo = 'ondulado',
    corCabelo = '#8B7268',
    expressao = 'empolgado',
    roupa = 'gola-alta',
    corRoupa = '#3C3E42',
    acessorio = 'brincos',
    costas = 'nenhum',
    pose = 'normal',
    pet = 'nenhum',
    fundo = 'linear-gradient(135deg, #FCE4EC 0%, #E8EAF6 100%)',
    fundoAnimado = 'nenhum',
  } = config;

  const ajustarCor = (hex: string, amount: number) => {
    const clean = hex.startsWith('#') ? hex.replace('#', '') : 'FDE2D2';
    const num = parseInt(clean, 16);
    const r = Math.min(255, Math.max(0, (num >> 16) + amount));
    const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00ff) + amount));
    const b = Math.min(255, Math.max(0, (num & 0x0000ff) + amount));
    return `rgb(${r},${g},${b})`;
  };

  const corSombraPele = ajustarCor(pele, -22);
  const corNariz = pele === '#FDE2D2' ? '#F3A98E' : ajustarCor(pele, -32);
  const corSombraRoupa = ajustarCor(corRoupa, -22);

  const ehFantasia = roupa.startsWith('fantasia-');
  const corCapuz =
    roupa === 'fantasia-gato'
      ? '#FFB74D'
      : roupa === 'fantasia-panda'
      ? '#FFFFFF'
      : roupa === 'fantasia-raposa'
      ? '#FF7043'
      : roupa === 'fantasia-sapo'
      ? '#66BB6A'
      : roupa === 'fantasia-dino'
      ? '#4DB6AC'
      : roupa === 'fantasia-coelho'
      ? '#F8BBD0'
      : corRoupa;

  const viewBox =
    mode === 'head'
      ? '22 10 156 146'
      : mode === 'full-body'
      ? '0 0 200 280'
      : '0 0 200 200';
  const expressaoEfetiva = celebrating ? 'estrela' : expressao;

  return (
    <div
      style={{ width: size, height: size, background: fundo }}
      className={`${mode === 'head' ? 'rounded-full' : 'rounded-3xl'} ${
        fundoAnimado === 'aurora' ? 'avatar-bg-aurora' : ''
      } overflow-hidden flex items-center justify-center border-2 border-indigo-200/70 shadow-md shrink-0 relative ${className}`}
    >
      <svg viewBox={viewBox} className="w-full h-full">
        <defs>
          <clipPath id="duo-face-clip">
            <rect
              x="46"
              y="48"
              width="108"
              height="98"
              rx={especie === 'humano-masc' ? 22 : especie === 'humano-neutro' ? 28 : 34}
            />
          </clipPath>
        </defs>

        {/* FUNDOS ANIMADOS EM SVG */}
        {fundoAnimado === 'estrelas' && (
          <g fill="#FFF59D">
            <circle cx="24" cy="30" r="2.2" className="star-twinkle" />
            <circle cx="172" cy="28" r="2.5" className="star-twinkle" style={{ animationDelay: '0.6s' }} />
            <circle cx="20" cy="110" r="2" className="star-twinkle" style={{ animationDelay: '1.1s' }} />
            <circle cx="180" cy="95" r="2.4" className="star-twinkle" style={{ animationDelay: '1.5s' }} />
            <circle cx="150" cy="20" r="1.8" className="star-twinkle" style={{ animationDelay: '0.3s' }} />
          </g>
        )}
        {fundoAnimado === 'coracoes' && (
          <g fill="#F48FB1" opacity="0.65">
            <path d="M26,38 C20,32 24,25 28,29 C32,25 36,32 30,38 L28,40 Z" className="pet-bounce" />
            <path d="M170,46 C164,40 168,33 172,37 C176,33 180,40 174,46 L172,48 Z" className="pet-bounce" style={{ animationDelay: '0.8s' }} />
          </g>
        )}
        {fundoAnimado === 'bolhas' && (
          <g fill="rgba(255,255,255,0.45)">
            <circle cx="26" cy="44" r="9" className="pet-bounce" />
            <circle cx="174" cy="36" r="11" className="pet-bounce" style={{ animationDelay: '0.7s' }} />
            <circle cx="22" cy="134" r="7" className="pet-bounce" style={{ animationDelay: '1.2s' }} />
          </g>
        )}

        {celebrating && (
          <g>
            <circle cx="24" cy="36" r="4.5" fill="#FF7849" />
            <circle cx="176" cy="40" r="4.5" fill="#58CC02" />
            <polygon points="28,84 33,74 38,84" fill="#FFB300" />
            <polygon points="164,86 169,76 174,86" fill="#5C6BC0" />
            <circle cx="100" cy="14" r="4" fill="#EC407A" />
          </g>
        )}

        <g
          className={
            celebrating || pose === 'dancando'
              ? 'avatar-celebrate'
              : 'avatar-idle'
          }
          transform={
            pose === 'inclinado'
              ? 'rotate(-6 100 130)'
              : pose === 'pensativo'
              ? 'rotate(4 100 130)'
              : undefined
          }
        >
          {/* ACESSÓRIOS PARA COSTAS (atrás do personagem) */}
          {costas === 'asas-anjo' && (
            <g fill="#FFFFFF" opacity="0.95">
              <path d="M56,158 C16,118 14,68 48,88 C32,116 44,142 64,166 Z" />
              <path d="M144,158 C184,118 186,68 152,88 C168,116 156,142 136,166 Z" />
            </g>
          )}
          {costas === 'asas-borboleta' && (
            <g opacity="0.9">
              <ellipse cx="38" cy="126" rx="26" ry="34" fill="#B39DDB" transform="rotate(-24 38 126)" />
              <ellipse cx="162" cy="126" rx="26" ry="34" fill="#B39DDB" transform="rotate(24 162 126)" />
              <circle cx="32" cy="118" r="7" fill="#FFF59D" />
              <circle cx="168" cy="118" r="7" fill="#FFF59D" />
            </g>
          )}
          {costas === 'asas-dragao' && (
            <g fill="#26A69A">
              <polygon points="56,162 14,96 42,118 24,148 56,174" />
              <polygon points="144,162 186,96 158,118 176,148 144,174" />
            </g>
          )}
          {costas === 'mochila-fofa' && (
            <g>
              <rect x="34" y="152" width="132" height="46" rx="16" fill="#FF8A65" />
              <circle cx="48" cy="166" r="5" fill="#FFD54F" />
              <circle cx="152" cy="166" r="5" fill="#FFD54F" />
            </g>
          )}
          {costas === 'capa-estrelas' && (
            <g>
              <path d="M52,160 L22,202 L178,202 L148,160 Z" fill="#3949AB" />
              <circle cx="42" cy="188" r="3" fill="#FFD54F" />
              <circle cx="158" cy="186" r="3" fill="#FFD54F" />
            </g>
          )}
          {costas === 'casco-tartaruga' && (
            <ellipse cx="100" cy="176" rx="64" ry="32" fill="#43A047" />
          )}

          {/* Aura Fênix Rara atrás do personagem */}
          {acessorio === 'raro-aura-fenix' && (
            <g opacity="0.85">
              <path d="M46,168 C16,120 26,64 56,80 C44,116 52,146 66,170 Z" fill="#FF7043" />
              <path d="M154,168 C184,120 174,64 144,80 C156,116 148,146 134,170 Z" fill="#FF7043" />
              <path d="M52,158 C30,122 36,80 56,92" fill="none" stroke="#FFD54F" strokeWidth="4" strokeLinecap="round" />
              <path d="M148,158 C170,122 164,80 144,92" fill="none" stroke="#FFD54F" strokeWidth="4" strokeLinecap="round" />
            </g>
          )}

          {/* 1. CABELO DE TRÁS OU CAPUZ DA FANTASIA */}
          {ehFantasia ? (
            <g>
              <rect x="38" y="38" width="124" height="114" rx="44" fill={corCapuz} />
              {roupa === 'fantasia-gato' && (
                <g>
                  <polygon points="46,56 42,20 76,42" fill={corCapuz} />
                  <polygon points="154,56 158,20 124,42" fill={corCapuz} />
                  <polygon points="52,50 49,28 70,43" fill="#FFCCBC" />
                  <polygon points="148,50 151,28 130,43" fill="#FFCCBC" />
                </g>
              )}
              {roupa === 'fantasia-raposa' && (
                <g>
                  <polygon points="44,58 38,16 78,42" fill={corCapuz} />
                  <polygon points="156,58 162,16 122,42" fill={corCapuz} />
                  <polygon points="50,52 46,26 70,42" fill="#FFF3E0" />
                  <polygon points="150,52 154,26 130,42" fill="#FFF3E0" />
                </g>
              )}
              {roupa === 'fantasia-panda' && (
                <g fill="#263238">
                  <circle cx="52" cy="42" r="15" />
                  <circle cx="148" cy="42" r="15" />
                </g>
              )}
              {roupa === 'fantasia-sapo' && (
                <g>
                  <circle cx="66" cy="36" r="14" fill={corCapuz} />
                  <circle cx="134" cy="36" r="14" fill={corCapuz} />
                  <circle cx="66" cy="35" r="7" fill="#FFFFFF" />
                  <circle cx="134" cy="35" r="7" fill="#FFFFFF" />
                  <circle cx="66" cy="35" r="3.5" fill="#1E293B" />
                  <circle cx="134" cy="35" r="3.5" fill="#1E293B" />
                </g>
              )}
              {roupa === 'fantasia-dino' && (
                <g fill="#FF7043">
                  <polygon points="88,40 100,18 112,40" />
                  <polygon points="64,46 72,26 84,42" />
                  <polygon points="116,42 128,26 136,46" />
                </g>
              )}
              {roupa === 'fantasia-coelho' && (
                <g>
                  <ellipse cx="74" cy="24" rx="10" ry="22" fill={corCapuz} />
                  <ellipse cx="126" cy="24" rx="10" ry="22" fill={corCapuz} />
                  <ellipse cx="74" cy="25" rx="5" ry="14" fill="#FFFFFF" />
                  <ellipse cx="126" cy="25" rx="5" ry="14" fill="#FFFFFF" />
                </g>
              )}
            </g>
          ) : (
            <>
              {cabelo === 'ondulado' && (
                <path
                  d="M100,32 C84,20 54,26 42,48 C30,72 34,94 24,116 C16,134 26,154 22,174 C18,188 20,200 20,200 L180,200 C180,200 182,188 178,174 C174,154 184,134 176,116 C166,94 170,72 158,48 C146,26 116,20 100,32 Z"
                  fill={corCabelo}
                />
              )}
              {(cabelo === 'longo' || cabelo === 'cortininha' || cabelo === 'wolf-cut') && (
                <path
                  d="M100,32 C72,28 42,44 38,76 L32,200 L168,200 L162,76 C158,44 128,28 100,32 Z"
                  fill={corCabelo}
                />
              )}
              {cabelo === 'box-braids' && (
                <g fill={corCabelo}>
                  <rect x="34" y="64" width="12" height="136" rx="6" />
                  <rect x="46" y="56" width="12" height="144" rx="6" />
                  <rect x="142" y="56" width="12" height="144" rx="6" />
                  <rect x="154" y="64" width="12" height="136" rx="6" />
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" />
                </g>
              )}
              {cabelo === 'curto' && (
                <path
                  d="M100,32 C66,30 42,48 40,84 C40,108 44,128 50,136 L150,136 C156,128 160,108 160,84 C158,48 134,30 100,32 Z"
                  fill={corCabelo}
                />
              )}
              {cabelo === 'franja-reta' && (
                <path
                  d="M100,32 C66,30 40,48 38,84 L36,144 L164,144 L162,84 C160,48 134,30 100,32 Z"
                  fill={corCabelo}
                />
              )}
              {cabelo === 'cacheado' && (
                <g fill={corCabelo}>
                  <circle cx="52" cy="60" r="20" />
                  <circle cx="148" cy="60" r="20" />
                  <circle cx="40" cy="94" r="20" />
                  <circle cx="160" cy="94" r="20" />
                  <circle cx="42" cy="130" r="20" />
                  <circle cx="158" cy="130" r="20" />
                  <circle cx="48" cy="166" r="20" />
                  <circle cx="152" cy="166" r="20" />
                  <circle cx="100" cy="42" r="24" />
                </g>
              )}
              {(cabelo === 'rabo-alto' || cabelo === 'rabo-lateral') && (
                <g>
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" fill={corCabelo} />
                  <path
                    d={
                      cabelo === 'rabo-alto'
                        ? 'M144,46 C172,44 178,94 166,136 C158,148 144,144 146,124 C148,96 144,70 138,54 Z'
                        : 'M146,96 C172,98 178,136 164,154 C152,162 140,148 142,130 Z'
                    }
                    fill={corCabelo}
                  />
                  <circle cx={148} cy={cabelo === 'rabo-alto' ? 50 : 98} r="5.5" fill="#FF7849" />
                </g>
              )}
              {cabelo === 'tranca-lateral' && (
                <g fill={corCabelo}>
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" />
                  <circle cx="152" cy="116" r="9.5" />
                  <circle cx="150" cy="133" r="9" />
                  <circle cx="147" cy="148" r="8" />
                  <circle cx="145" cy="161" r="7" />
                  <circle cx="145" cy="164" r="4" fill="#FF7849" />
                </g>
              )}
              {cabelo === 'maria-chiquinha' && (
                <g fill={corCabelo}>
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" />
                  <ellipse cx="36" cy="116" rx="12" ry="24" transform="rotate(14 36 116)" />
                  <ellipse cx="164" cy="116" rx="12" ry="24" transform="rotate(-14 164 116)" />
                  <circle cx="44" cy="94" r="5" fill="#EC407A" />
                  <circle cx="156" cy="94" r="5" fill="#EC407A" />
                </g>
              )}
              {(cabelo === 'coque' || cabelo === 'coque-baguncado') && (
                <g fill={corCabelo}>
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" />
                  <circle cx="100" cy="26" r={cabelo === 'coque-baguncado' ? 20 : 17} />
                </g>
              )}
              {cabelo === 'coque-duplo' && (
                <g fill={corCabelo}>
                  <path d="M100,32 C68,30 44,48 42,84 L158,84 C156,48 132,30 100,32 Z" />
                  <circle cx="60" cy="34" r="14" />
                  <circle cx="140" cy="34" r="14" />
                </g>
              )}
              {cabelo === 'moicano' && <path d="M90,48 L95,18 L100,26 L105,16 L110,48 Z" fill={corCabelo} />}
              {(cabelo === 'topete' || cabelo === 'curto-social' || cabelo === 'degrade' || cabelo === 'undercut' || cabelo === 'sidecut') && (
                <path d="M100,32 C68,30 44,48 42,82 L158,82 C156,48 132,30 100,32 Z" fill={corCabelo} />
              )}
              {cabelo === 'cachos-curtos' && (
                <g fill={corCabelo}>
                  <circle cx="64" cy="48" r="14" />
                  <circle cx="88" cy="40" r="16" />
                  <circle cx="112" cy="40" r="16" />
                  <circle cx="136" cy="48" r="14" />
                </g>
              )}
              {cabelo === 'afro-curto' && <path d="M44,82 C40,30 160,30 156,82 Z" fill={corCabelo} />}
              {cabelo === 'baguncado' && <path d="M44,80 C44,40 72,28 100,34 C128,28 156,40 156,80 Z" fill={corCabelo} />}
            </>
          )}

          {/* 2. BUSTO & ROUPAS (inclui Roupas de Frio!) */}
          {roupa === 'capa-heroi' && <path d="M54,162 L32,202 L168,202 L146,162 Z" fill="#E53935" />}

          <path
            d="M82,142 L118,142 L120,162 C136,166 150,180 156,202 L44,202 C50,180 64,166 80,162 Z"
            fill={ehFantasia ? corCapuz : corRoupa}
          />

          {ehFantasia && <ellipse cx="100" cy="194" rx="26" ry="20" fill="#FFF8F0" />}

          {roupa === 'camiseta' && (
            <g>
              <rect x="82" y="142" width="36" height="22" fill={pele} />
              <path d="M78,162 Q100,178 122,162 L156,202 L44,202 Z" fill={corRoupa} />
            </g>
          )}
          {roupa === 'moletom' && (
            <g>
              <path d="M76,158 Q100,174 124,158 L130,170 Q100,184 70,170 Z" fill={corSombraRoupa} />
              <line x1="88" y1="174" x2="88" y2="194" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
              <line x1="112" y1="174" x2="112" y2="194" stroke="#FFFFFF" strokeWidth="3" strokeLinecap="round" />
            </g>
          )}
          {roupa === 'jardineira' && (
            <g>
              <rect x="82" y="142" width="36" height="22" fill={pele} />
              <path d="M78,162 Q100,176 122,162 L156,202 L44,202 Z" fill="#FFF8F0" />
              <rect x="68" y="178" width="64" height="24" fill={corRoupa} />
              <rect x="74" y="162" width="10" height="24" fill={corRoupa} />
              <rect x="116" y="162" width="10" height="24" fill={corRoupa} />
              <circle cx="79" cy="182" r="2.5" fill="#FFD54F" />
              <circle cx="121" cy="182" r="2.5" fill="#FFD54F" />
            </g>
          )}
          {roupa === 'blazer' && (
            <g>
              <rect x="82" y="142" width="36" height="22" fill={pele} />
              <polygon points="84,162 100,198 116,162" fill="#FFFFFF" />
              <polygon points="97,168 103,168 100,188" fill="#FF7849" />
            </g>
          )}
          {roupa === 'sueter' && (
            <g>
              <path d="M80,154 Q100,166 120,154" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" />
              <path d="M62,184 Q100,196 138,184" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="6 6" strokeLinecap="round" />
            </g>
          )}
          {roupa === 'jaqueta' && (
            <g>
              <rect x="82" y="142" width="36" height="22" fill={pele} />
              <polygon points="86,162 114,162 110,202 90,202" fill="#FFFFFF" />
              <rect x="74" y="162" width="8" height="40" fill={corSombraRoupa} />
              <rect x="118" y="162" width="8" height="40" fill={corSombraRoupa} />
            </g>
          )}
          {roupa === 'kimono' && (
            <g>
              <path d="M80,158 L116,200 M120,158 L84,200" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
              <rect x="64" y="186" width="72" height="10" fill="#FFB300" />
            </g>
          )}
          {roupa === 'capa-heroi' && (
            <polygon points="100,170 104,179 114,179 106,185 109,194 100,188 91,194 94,185 86,179 96,179" fill="#FFD54F" />
          )}
          {/* ROUPAS DE FRIO */}
          {roupa === 'frio-cachecol' && (
            <g>
              <rect x="70" y="152" width="60" height="18" rx="9" fill="#E53935" />
              <rect x="108" y="160" width="16" height="40" rx="6" fill="#C62828" />
              <line x1="112" y1="196" x2="112" y2="202" stroke="#FFCDD2" strokeWidth="2.5" />
              <line x1="120" y1="196" x2="120" y2="202" stroke="#FFCDD2" strokeWidth="2.5" />
            </g>
          )}
          {roupa === 'frio-sobretudo' && (
            <g>
              <polygon points="82,158 100,202 118,158" fill="#FFF8F0" />
              <polygon points="74,158 92,190 80,194" fill={corSombraRoupa} />
              <polygon points="126,158 108,190 120,194" fill={corSombraRoupa} />
              <circle cx="94" cy="184" r="3" fill="#FFB300" />
              <circle cx="106" cy="184" r="3" fill="#FFB300" />
            </g>
          )}
          {roupa === 'frio-trico' && (
            <g>
              <rect x="78" y="144" width="44" height="20" rx="8" fill={corSombraRoupa} />
              <path d="M56,178 Q100,190 144,178" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="3 5" strokeLinecap="round" />
              <path d="M50,194 Q100,204 150,194" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="3 5" strokeLinecap="round" />
            </g>
          )}
          {roupa === 'frio-parka' && (
            <g>
              <path d="M68,156 Q100,178 132,156" fill="none" stroke="#EFEBE9" strokeWidth="12" strokeLinecap="round" />
              <line x1="100" y1="166" x2="100" y2="202" stroke={corSombraRoupa} strokeWidth="3.5" />
            </g>
          )}

          {/* 3. ORELHAS INTEGRADAS */}
          {!ehFantasia && (
            orelha === 'elfo' ? (
              <g>
                <path d="M48,84 L22,74 L46,102 Z" fill={pele} />
                <path d="M152,84 L178,74 L154,102 Z" fill={pele} />
              </g>
            ) : (
              <g>
                <path d="M48,80 C32,76 30,98 46,102 Z" fill={pele} />
                <path d="M152,80 C168,76 170,98 154,102 Z" fill={pele} />
                {acessorio === 'brincos' && (
                  <g fill="#CFD8DC">
                    <circle cx="40" cy="93" r="3" />
                    <circle cx="160" cy="93" r="3" />
                  </g>
                )}
                {acessorio === 'argolas' && (
                  <g fill="none" stroke="#FFB300" strokeWidth="2.5">
                    <circle cx="38" cy="98" r="5" />
                    <circle cx="162" cy="98" r="5" />
                  </g>
                )}
              </g>
            )
          )}

          {/* 4. CABEÇA SQUIRCLE FLAT DUOLINGO */}
          <rect
            x="46"
            y="48"
            width="108"
            height="98"
            rx={especie === 'humano-masc' ? 22 : especie === 'humano-neutro' ? 28 : 34}
            fill={pele}
          />

          <g clipPath="url(#duo-face-clip)">
            {/* 5. OLHOS GRANDES DUOLINGO */}
            {(() => {
              const eyeY = 82;
              const leftX = 77;
              const rightX = 123;

              if (expressaoEfetiva === 'sereno') {
                return (
                  <g stroke="#2C2F36" strokeWidth="3.8" fill="none" strokeLinecap="round">
                    <path d={`M${leftX - 13},${eyeY + 2} Q${leftX},${eyeY + 10} ${leftX + 13},${eyeY + 2}`} />
                    <path d={`M${rightX - 13},${eyeY + 2} Q${rightX},${eyeY + 10} ${rightX + 13},${eyeY + 2}`} />
                  </g>
                );
              }
              if (expressaoEfetiva === 'apaixonado') {
                return (
                  <g fill="#EC407A">
                    <path d={`M${leftX},${eyeY + 10} C${leftX - 16},${eyeY - 4} ${leftX - 4},${eyeY - 16} ${leftX},${eyeY - 4} C${leftX + 4},${eyeY - 16} ${leftX + 16},${eyeY - 4} ${leftX},${eyeY + 10} Z`} />
                    <path d={`M${rightX},${eyeY + 10} C${rightX - 16},${eyeY - 4} ${rightX - 4},${eyeY - 16} ${rightX},${eyeY - 4} C${rightX + 4},${eyeY - 16} ${rightX + 16},${eyeY - 4} ${rightX},${eyeY + 10} Z`} />
                  </g>
                );
              }
              if (expressaoEfetiva === 'estrela') {
                return (
                  <g fill="#FFB300">
                    <polygon points={`${leftX},${eyeY - 14} ${leftX + 4},${eyeY - 4} ${leftX + 14},${eyeY - 2} ${leftX + 6},${eyeY + 4} ${leftX + 9},${eyeY + 14} ${leftX},${eyeY + 8} ${leftX - 9},${eyeY + 14} ${leftX - 6},${eyeY + 4} ${leftX - 14},${eyeY - 2} ${leftX - 4},${eyeY - 4}`} />
                    <polygon points={`${rightX},${eyeY - 14} ${rightX + 4},${eyeY - 4} ${rightX + 14},${eyeY - 2} ${rightX + 6},${eyeY + 4} ${rightX + 9},${eyeY + 14} ${rightX},${eyeY + 8} ${rightX - 9},${eyeY + 14} ${rightX - 6},${eyeY + 4} ${rightX - 14},${eyeY - 2} ${rightX - 4},${eyeY - 4}`} />
                  </g>
                );
              }

              const renderDuoEye = (cx: number, isLeft: boolean) => (
                <g>
                  <ellipse cx={cx} cy={eyeY} rx="24" ry="26" fill="#FFFFFF" />
                  {especie === 'humano-fem' && (
                    <line
                      x1={isLeft ? cx - 22 : cx + 22}
                      y1={eyeY - 8}
                      x2={isLeft ? cx - 27 : cx + 27}
                      y2={eyeY - 13}
                      stroke="#2C2F36"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                  )}
                  <circle cx={cx} cy={eyeY + 2} r="15.5" fill="#2C2F36" />
                  <path
                    d={`M${cx - 12},${eyeY + 10} A15,15 0 0,0 ${cx + 12},${eyeY + 10} Q${cx},${eyeY + 4} ${cx - 12},${eyeY + 10} Z`}
                    fill={corOlho}
                  />
                  <path
                    d={`M${cx + 5},${eyeY - 8} Q${cx + 5},${eyeY - 1} ${cx + 12},${eyeY - 1} Q${cx + 5},${eyeY - 1} ${cx + 5},${eyeY + 6} Q${cx + 5},${eyeY - 1} ${cx - 2},${eyeY - 1} Q${cx + 5},${eyeY - 1} ${cx + 5},${eyeY - 8} Z`}
                    fill="#FFFFFF"
                  />
                  <circle cx={cx - 7} cy={eyeY - 5} r="3.2" fill="#FFFFFF" />
                </g>
              );

              return (
                <g>
                  {renderDuoEye(leftX, true)}
                  {expressaoEfetiva === 'piscando' ? (
                    <path d={`M${rightX - 14},${eyeY + 2} Q${rightX},${eyeY - 10} ${rightX + 14},${eyeY + 2}`} stroke="#2C2F36" strokeWidth="4" fill="none" strokeLinecap="round" />
                  ) : (
                    renderDuoEye(rightX, false)
                  )}
                  <path d="M46,102 Q77,92 100,104 Q123,92 154,102 L154,124 L46,124 Z" fill={pele} />
                </g>
              );
            })()}

            {especie !== 'humano-fem' && (
              <g stroke={corCabelo} strokeWidth={especie === 'humano-masc' ? 4.2 : 3} fill="none" strokeLinecap="round">
                <path d="M62,56 Q77,51 90,56" />
                <path d="M110,56 Q123,51 138,56" />
              </g>
            )}

            <g opacity={especie === 'humano-masc' ? 0.16 : 0.32} fill="#FF8A80">
              <ellipse cx="64" cy="110" rx="9" ry="5" />
              <ellipse cx="136" cy="110" rx="9" ry="5" />
            </g>

            {marcaRosto === 'sardas' && (
              <g fill={corNariz} opacity="0.95">
                <circle cx="60" cy="107" r="1.8" />
                <circle cx="66" cy="111" r="1.8" />
                <circle cx="72" cy="106" r="1.8" />
                <circle cx="140" cy="107" r="1.8" />
                <circle cx="134" cy="111" r="1.8" />
                <circle cx="128" cy="106" r="1.8" />
              </g>
            )}
            {marcaRosto === 'listras-navi' && (
              <g stroke={corSombraPele} strokeWidth="2.8" fill="none" strokeLinecap="round" opacity="0.75">
                <path d="M54,104 L68,108" />
                <path d="M56,112 L69,115" />
                <path d="M146,104 L132,108" />
                <path d="M144,112 L131,115" />
              </g>
            )}
            {marcaRosto === 'estrelinhas' && (
              <g fill="#FFB300">
                <polygon points="64,106 66,110 70,110 67,113 68,117 64,114 60,117 61,113 58,110 62,110" />
                <polygon points="136,106 138,110 142,110 139,113 140,117 136,114 132,117 133,113 130,110 134,110" />
              </g>
            )}
            {marcaRosto === 'coracao' && (
              <path d="M134,112 C130,108 133,104 136,107 C139,104 142,108 138,112 L136,114 Z" fill="#EC407A" />
            )}

            {/* 6. NARIZ EM GOTA */}
            <path d="M100,90 C97,94 94,101 95,105 C96,108 104,108 105,105 C106,101 103,94 100,90 Z" fill={corNariz} />

            {/* 7. BOCA DUOLINGO */}
            {expressaoEfetiva === 'empolgado' ? (
              <g transform="rotate(-6 96 124)">
                <path d="M81,118 C85,114 108,114 112,122 C114,132 104,138 92,136 C81,134 78,124 81,118 Z" fill="#8C2626" />
                <path d="M82,118 C86,115 104,115 109,121 Q96,123 82,118 Z" fill="#FFFFFF" />
                <path d="M84,129 Q94,123 104,133 Q94,138 84,129 Z" fill="#D94848" />
              </g>
            ) : expressaoEfetiva === 'bobo' ? (
              <g>
                <path d="M86,122 Q100,128 114,122" fill="none" stroke="#2C2F36" strokeWidth="3.5" strokeLinecap="round" />
                <path d="M94,124 Q100,138 106,124 Z" fill="#FF7043" />
              </g>
            ) : expressaoEfetiva === 'doce' ? (
              <path d="M90,122 Q100,129 110,122" fill="none" stroke="#8C4A4A" strokeWidth="3.5" strokeLinecap="round" />
            ) : (
              <path d="M84,119 Q100,136 116,119 Z" fill="#FFFFFF" />
            )}

            {/* 8. FRANJA CONTIDA DENTRO DA CABEÇA (CORRIGIDA SEM LINHA/GAP NO TOPO!) */}
            {cabelo !== 'careca' && (
              <g fill={corCabelo}>
                {cabelo === 'franja-reta' ? (
                  <rect x="44" y="34" width="112" height="34" />
                ) : cabelo === 'cortininha' ? (
                  <path d="M44,34 L156,34 L156,74 C132,68 116,54 100,48 C84,54 68,68 44,74 Z" />
                ) : cabelo === 'topete' || cabelo === 'undercut' ? (
                  <path d="M44,34 L156,34 L156,74 C132,54 78,56 44,74 Z" />
                ) : cabelo === 'curto-social' || cabelo === 'degrade' || cabelo === 'sidecut' ? (
                  <path d="M44,34 L156,34 L156,64 C132,50 86,52 44,68 Z" />
                ) : cabelo === 'cachos-curtos' || cabelo === 'afro-curto' ? (
                  <path d="M44,34 L156,34 L156,64 Q138,54 120,62 Q100,52 80,62 Q62,54 44,64 Z" />
                ) : cabelo === 'baguncado' || cabelo === 'wolf-cut' ? (
                  <path d="M44,34 L156,34 L156,68 L138,56 L124,72 L106,52 L90,72 L72,56 L44,68 Z" />
                ) : (
                  <path d="M44,34 L156,34 L156,74 C142,60 124,62 110,48 C100,62 72,60 44,74 Z" />
                )}
              </g>
            )}
          </g>

          {/* Tampa superior contínua para eliminar qualquer linha de divisão entre cabelo de trás e franja */}
          {!ehFantasia &&
            cabelo !== 'careca' &&
            cabelo !== 'moicano' &&
            cabelo !== 'cachos-curtos' &&
            cabelo !== 'afro-curto' && (
              <path
                d="M46,66 C48,38 152,38 154,66 C136,52 120,54 100,48 C80,54 64,52 46,66 Z"
                fill={corCabelo}
              />
            )}

          {/* 9. ACESSÓRIOS NORMAIS & RAROS */}
          {acessorio === 'tiara' && (
            <path d="M48,58 Q100,26 152,58" fill="none" stroke={corRoupa} strokeWidth="6" strokeLinecap="round" />
          )}
          {acessorio === 'oculos' && (
            <g stroke="#2C2F36" strokeWidth="3.5" fill="rgba(255,255,255,0.18)">
              <circle cx="77" cy="82" r="22" />
              <circle cx="123" cy="82" r="22" />
              <line x1="99" y1="82" x2="101" y2="82" />
            </g>
          )}
          {acessorio === 'oculos-sol' && (
            <g fill="#2C2F36">
              <rect x="54" y="68" width="42" height="26" rx="10" />
              <rect x="104" y="68" width="42" height="26" rx="10" />
              <rect x="94" y="76" width="12" height="4" />
            </g>
          )}
          {acessorio === 'raro-oculos-estrela' && (
            <g fill="#FFB300" stroke="#E65100" strokeWidth="1.5">
              <polygon points="77,64 82,75 94,76 85,84 87,96 77,90 67,96 69,84 60,76 72,75" />
              <polygon points="123,64 128,75 140,76 131,84 133,96 123,90 113,96 115,84 106,76 118,75" />
              <line x1="92" y1="78" x2="108" y2="78" stroke="#E65100" strokeWidth="3" />
            </g>
          )}
          {acessorio === 'fones' && (
            <g>
              <path d="M40,90 C40,22 160,22 160,90" fill="none" stroke="#4F52B2" strokeWidth="7" strokeLinecap="round" />
              <rect x="33" y="74" width="14" height="32" rx="7" fill="#FF7849" />
              <rect x="153" y="74" width="14" height="32" rx="7" fill="#FF7849" />
            </g>
          )}
          {acessorio === 'flor' && (
            <g transform="translate(144, 48)">
              <circle cx="0" cy="-7" r="6" fill="#FF8A80" />
              <circle cx="7" cy="-1" r="6" fill="#FF8A80" />
              <circle cx="5" cy="6" r="6" fill="#FF8A80" />
              <circle cx="-5" cy="6" r="6" fill="#FF8A80" />
              <circle cx="-7" cy="-1" r="6" fill="#FF8A80" />
              <circle cx="0" cy="0" r="4" fill="#FFD54F" />
            </g>
          )}
          {acessorio === 'raro-borboleta' && (
            <g transform="translate(146, 44)">
              <ellipse cx="-7" cy="-4" rx="7" ry="5" fill="#7E57C2" transform="rotate(-25 -7 -4)" />
              <ellipse cx="7" cy="-4" rx="7" ry="5" fill="#4FC3F7" transform="rotate(25 7 -4)" />
              <ellipse cx="-5" cy="4" rx="5" ry="4" fill="#B39DDB" />
              <ellipse cx="5" cy="4" rx="5" ry="4" fill="#81D4FA" />
              <rect x="-1.5" y="-6" width="3" height="14" rx="1.5" fill="#2C2F36" />
            </g>
          )}
          {acessorio === 'coroa' && <polygon points="78,38 84,18 94,28 100,14 106,28 116,18 122,38" fill="#FFD54F" />}
          {acessorio === 'raro-cristal' && (
            <g>
              <polygon points="74,40 82,16 92,30 100,10 108,30 118,16 126,40" fill="#4FC3F7" />
              <polygon points="88,40 100,14 112,40" fill="#E1F5FE" opacity="0.7" />
            </g>
          )}
          {acessorio === 'laco-gigante' && (
            <g transform="translate(100, 34)">
              <polygon points="0,0 -22,-12 -22,12" fill="#EC407A" />
              <polygon points="0,0 22,-12 22,12" fill="#EC407A" />
              <circle cx="0" cy="0" r="6" fill="#F48FB1" />
            </g>
          )}
          {acessorio === 'chapeu-festa' && (
            <g>
              <polygon points="84,38 100,10 116,38" fill="#EC407A" />
              <circle cx="100" cy="10" r="5" fill="#FFD54F" />
            </g>
          )}
          {acessorio === 'aureola' && (
            <g>
              <ellipse cx="100" cy="18" rx="34" ry="8" fill="none" stroke="#FFE082" strokeWidth="7" opacity="0.45" />
              <ellipse cx="100" cy="18" rx="34" ry="8" fill="none" stroke="#FFD54F" strokeWidth="4" />
            </g>
          )}
          {/* ACESSÓRIOS ENGRAÇADOS */}
          {acessorio === 'chupeta' && (
            <g transform="translate(100, 124)">
              <circle cx="0" cy="0" r="10" fill="#4FC3F7" />
              <circle cx="0" cy="0" r="5.5" fill="#FFF59D" />
              <circle cx="0" cy="7" r="5" fill="none" stroke="#29B6F6" strokeWidth="2.5" />
            </g>
          )}
          {acessorio === 'bigode' && (
            <path d="M76,114 Q88,104 100,111 Q112,104 124,114 Q112,120 100,114 Q88,120 76,114 Z" fill="#3B2820" />
          )}
          {acessorio === 'nariz-palhaco' && <circle cx="100" cy="100" r="9.5" fill="#E53935" />}
          {acessorio === 'pirulito' && (
            <g transform="translate(122, 124)">
              <line x1="0" y1="6" x2="10" y2="26" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="9" fill="#EC407A" />
              <path d="M-4,-2 Q0,-6 4,-2 Q6,3 0,4" fill="none" stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" />
            </g>
          )}
          {acessorio === 'mascara-dormir' && (
            <g transform="translate(100, 56)">
              <rect x="-36" y="-9" width="72" height="18" rx="9" fill="#7E57C2" />
              <path d="M-20,0 Q-14,4 -8,0 M8,0 Q14,4 20,0" fill="none" stroke="#FFFFFF" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
          {acessorio === 'bandaid' && (
            <g transform="translate(134, 108) rotate(-18)">
              <rect x="-10" y="-4.5" width="20" height="9" rx="3" fill="#FFCCBC" />
              <rect x="-3.5" y="-4.5" width="7" height="9" fill="#FFF3E0" />
            </g>
          )}

          {/* MÃOZINHA DA POSE ACENANDO OU PENSATIVA */}
          {(pose === 'acenando' || celebrating) && (
            <g className="avatar-wave" transform="translate(154, 152)">
              <circle cx="0" cy="0" r="11" fill={pele} />
              <circle cx="-5" cy="-10" r="3" fill={pele} />
              <circle cx="0" cy="-12" r="3" fill={pele} />
              <circle cx="5" cy="-10" r="3" fill={pele} />
            </g>
          )}
          {pose === 'pensativo' && (
            <g transform="translate(88, 142)">
              <circle cx="0" cy="0" r="10" fill={pele} />
              <rect x="-3" y="-12" width="6" height="12" rx="3" fill={pele} />
            </g>
          )}
        </g>

        {(mode === 'full' || mode === 'full-body') && <PetMascote pet={pet} />}
      </svg>
    </div>
  );
}

interface AvatarPersonalizadorProps {
  config: AvatarConfig;
  seloAtivo?: string | null;
  onChange: (novo: AvatarConfig) => void;
}

export default function AvatarPersonalizador({ config, seloAtivo, onChange }: AvatarPersonalizadorProps) {
  const [abaEditor, setAbaEditor] = useState<'personagem' | 'cabelo' | 'roupa' | 'extras' | 'raro'>('personagem');
  const [celebrating, setCelebrating] = useState(false);

  const etapasConcluidas: number[] = (() => {
    try {
      const raw = localStorage.getItem('mastermind_trilha_duolingo_v2');
      if (raw) return JSON.parse(raw) as number[];
    } catch { /* ignore */ }
    return [];
  })();

  const atualizar = <K extends keyof AvatarConfig>(campo: K, valor: AvatarConfig[K]) => {
    onChange({ ...config, [campo]: valor });
  };

  const finalizarPersonalizacao = () => {
    ambientAudio.playHappyVoice('Uhuu!');
    setCelebrating(true);
    setTimeout(() => setCelebrating(false), 2200);
  };

  const aleatorizar = () => {
    const pick = <T,>(arr: readonly T[]): T => arr[Math.floor(Math.random() * arr.length)];
    const fundoEscolhido = pick(FUNDOS_AVATAR);
    onChange({
      especie: pick(['humano-fem', 'humano-masc', 'humano-neutro'] as const),
      pele: pick(TONS_PELE).hex,
      orelha: pick(['normal', 'elfo'] as const),
      marcaRosto: pick(['nenhuma', 'sardas', 'listras-navi', 'estrelinhas', 'coracao'] as const),
      corOlho: pick(CORES_OLHO).hex,
      cabelo: pick([
        'ondulado', 'longo', 'curto', 'franja-reta', 'cortininha', 'wolf-cut', 'cacheado',
        'rabo-alto', 'rabo-lateral', 'tranca-lateral', 'maria-chiquinha', 'coque', 'coque-duplo',
        'coque-baguncado', 'box-braids', 'topete', 'moicano', 'curto-social', 'degrade', 'undercut',
      ] as const),
      corCabelo: pick(CORES_CABELO).hex,
      expressao: pick(['empolgado', 'sorridente', 'doce', 'piscando', 'sereno', 'apaixonado', 'estrela', 'bobo'] as const),
      roupa: pick([
        'gola-alta', 'moletom', 'camiseta', 'jardineira', 'blazer', 'sueter', 'jaqueta', 'kimono', 'capa-heroi',
        'frio-cachecol', 'frio-sobretudo', 'frio-trico', 'frio-parka',
        'fantasia-gato', 'fantasia-panda', 'fantasia-raposa', 'fantasia-sapo', 'fantasia-dino', 'fantasia-coelho',
      ] as const),
      corRoupa: pick(CORES_ROUPA).hex,
      acessorio: pick(['nenhum', 'brincos', 'argolas', 'tiara', 'oculos', 'oculos-sol', 'fones', 'flor', 'coroa', 'laco-gigante', 'chapeu-festa', 'aureola'] as const),
      pet: config.pet,
      fundo: fundoEscolhido.css,
      fundoAnimado: fundoEscolhido.animado,
    });
    finalizarPersonalizacao();
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="inline-flex items-center gap-1.5 bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
          <Sparkles className="w-4 h-4" /> Estúdio Flat Cartoon (Estilo Duolingo)
        </span>
        <h2 className="text-3xl font-bold text-slate-900">Personalize Seu Avatar</h2>
        <p className="text-sm text-slate-600 max-w-xl mx-auto">
          Mais cabelos, cores livres, roupas de frio e inventário de acessórios raros da Trilha! (Seus mascotes agora ficam no Santuário de Mascotes)
        </p>
      </div>

      <div className="grid md:grid-cols-12 gap-8 items-start">
        <div className="md:col-span-5 bg-white p-7 rounded-3xl shadow-xl border border-slate-100 flex flex-col items-center text-center space-y-4">
          <AvatarPreview config={config} size={270} mode="full" celebrating={celebrating} />

          {seloAtivo && (
            <span className="inline-flex items-center gap-1.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold px-3.5 py-1.5 rounded-full">
              <Crown className="w-3.5 h-3.5 text-amber-500" /> {seloAtivo}
            </span>
          )}

          <div className="w-full pt-2 flex flex-col gap-2.5">
            <button
              type="button"
              onClick={finalizarPersonalizacao}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white py-3 px-4 rounded-full text-sm font-bold flex items-center justify-center gap-2 transition shadow-md"
            >
              <PartyPopper className="w-4 h-4" /> Finalizar & Salvar Avatar
            </button>
            <button
              type="button"
              onClick={aleatorizar}
              className="w-full bg-white hover:bg-slate-50 border border-slate-200 text-slate-700 py-2.5 px-4 rounded-full text-sm font-semibold flex items-center justify-center gap-2 transition"
            >
              <Shuffle className="w-4 h-4" /> Surpreender (Aleatório)
            </button>
            {celebrating ? (
              <p className="text-xs text-amber-600 font-bold flex items-center justify-center gap-1 animate-bounce">
                <Heart className="w-3.5 h-3.5 fill-amber-500" /> Avatar salvo! Ele adorou o novo visual!
              </p>
            ) : (
              <p className="text-xs text-emerald-700 flex items-center justify-center gap-1 font-medium">
                <Check className="w-3.5 h-3.5" /> Atualizado automaticamente no seu perfil
              </p>
            )}
          </div>
        </div>

        <div className="md:col-span-7 bg-white p-6 md:p-8 rounded-3xl shadow-xl border border-slate-100 space-y-6">
          <div className="flex flex-wrap gap-2 border-b border-slate-100 pb-4">
            {([
              { id: 'personagem', label: 'Rosto & Olhos' },
              { id: 'cabelo', label: 'Cabelo' },
              { id: 'roupa', label: 'Roupas & Frio' },
              { id: 'extras', label: 'Acessórios & Fundos' },
              { id: 'raro', label: '💎 Inventário Raro' },
            ] as const).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setAbaEditor(tab.id)}
                className={`px-3 py-2 rounded-full text-xs font-semibold transition ${
                  abaEditor === tab.id
                    ? 'bg-emerald-600 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {abaEditor === 'personagem' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Estilo Base</label>
                <div className="grid grid-cols-3 gap-2">
                  {([
                    { id: 'humano-fem', label: '👩 Feminino' },
                    { id: 'humano-masc', label: '👨 Masculino' },
                    { id: 'humano-neutro', label: '🧑 Neutro' },
                  ] as const).map((esp) => (
                    <button
                      key={esp.id}
                      type="button"
                      onClick={() => atualizar('especie', esp.id)}
                      className={`py-2.5 px-2.5 rounded-xl text-xs font-semibold border transition ${
                        config.especie === esp.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {esp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Orelhas</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => atualizar('orelha', 'normal')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                        (config.orelha || 'normal') === 'normal' ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      Arredondadas
                    </button>
                    <button
                      type="button"
                      onClick={() => atualizar('orelha', 'elfo')}
                      className={`py-2 px-3 rounded-xl text-xs font-semibold border transition ${
                        config.orelha === 'elfo' ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      🧝 Pontudas
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Cor da Íris</label>
                  <div className="flex flex-wrap items-center gap-2">
                    {CORES_OLHO.map((olho) => (
                      <button
                        key={olho.hex}
                        type="button"
                        title={olho.nome}
                        onClick={() => atualizar('corOlho', olho.hex)}
                        style={{ backgroundColor: olho.hex }}
                        className={`w-7 h-7 rounded-full border-2 transition ${
                          (config.corOlho || '#2F6F95') === olho.hex ? 'ring-2 ring-offset-2 ring-indigo-600 border-white scale-110' : 'border-slate-200'
                        }`}
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Detalhes no Rosto</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {([
                    { id: 'nenhuma', label: 'Limpo' },
                    { id: 'sardas', label: 'Sardas' },
                    { id: 'listras-navi', label: '🌊 Listras' },
                    { id: 'estrelinhas', label: '⭐ Estrelas' },
                    { id: 'coracao', label: '💗 Coração' },
                  ] as const).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => atualizar('marcaRosto', m.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        (config.marcaRosto || 'nenhuma') === m.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Tom de Pele (ou cor livre)</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {TONS_PELE.map((tom) => (
                    <button
                      key={tom.hex}
                      type="button"
                      title={tom.nome}
                      onClick={() => atualizar('pele', tom.hex)}
                      style={{ backgroundColor: tom.hex }}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        config.pele === tom.hex ? 'ring-2 ring-offset-2 ring-indigo-600 border-white scale-110' : 'border-slate-200'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.pele}
                    onChange={(e) => atualizar('pele', e.target.value)}
                    title="Escolher qualquer cor de pele"
                    className="w-8 h-8 rounded-full cursor-pointer border border-slate-300"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Expressão</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'empolgado', label: '😁 Empolgado' },
                    { id: 'sorridente', label: '😄 Sorridente' },
                    { id: 'doce', label: '🙂 Doce' },
                    { id: 'piscando', label: '😉 Piscando' },
                    { id: 'sereno', label: '😌 Sereno' },
                    { id: 'apaixonado', label: '😍 Apaixonado' },
                    { id: 'estrela', label: '🤩 Estrela' },
                    { id: 'bobo', label: '😜 Língua Fora' },
                  ] as const).map((exp) => (
                    <button
                      key={exp.id}
                      type="button"
                      onClick={() => atualizar('expressao', exp.id)}
                      className={`py-2 px-2.5 rounded-xl text-xs font-semibold border transition ${
                        config.expressao === exp.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {exp.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Pose do Personagem</label>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                  {([
                    { id: 'normal', label: '🧍 Normal' },
                    { id: 'acenando', label: '👋 Acenando' },
                    { id: 'inclinado', label: '💫 Inclinado' },
                    { id: 'pensativo', label: '🤔 Pensativo' },
                    { id: 'dancando', label: '🕺 Dançando' },
                  ] as const).map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => atualizar('pose', p.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        (config.pose || 'normal') === p.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {abaEditor === 'cabelo' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Estilos de Cabelo (25 opções)</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-60 overflow-y-auto pr-1">
                  {([
                    { id: 'ondulado', label: 'Ondulado Duo' },
                    { id: 'longo', label: 'Longo Liso' },
                    { id: 'cortininha', label: 'Franja Cortininha' },
                    { id: 'wolf-cut', label: 'Wolf Cut' },
                    { id: 'curto', label: 'Curto Bob' },
                    { id: 'franja-reta', label: 'Chanel Franja' },
                    { id: 'cacheado', label: 'Cacheado' },
                    { id: 'box-braids', label: 'Box Braids' },
                    { id: 'rabo-alto', label: 'Rabo Alto' },
                    { id: 'rabo-lateral', label: 'Rabo Lateral' },
                    { id: 'tranca-lateral', label: 'Trança Lateral' },
                    { id: 'maria-chiquinha', label: 'Maria-Chiquinha' },
                    { id: 'coque', label: 'Coque Alto' },
                    { id: 'coque-duplo', label: 'Coque Duplo' },
                    { id: 'coque-baguncado', label: 'Coque Bagunçado' },
                    { id: 'curto-social', label: '👨 Curto Social' },
                    { id: 'degrade', label: '👨 Degradê' },
                    { id: 'undercut', label: '👨 Undercut' },
                    { id: 'sidecut', label: '👨 Sidecut' },
                    { id: 'cachos-curtos', label: '👨 Cachos Curtos' },
                    { id: 'afro-curto', label: '👨 Afro Curto' },
                    { id: 'baguncado', label: '👨 Bagunçado' },
                    { id: 'topete', label: 'Topete' },
                    { id: 'moicano', label: 'Moicano' },
                    { id: 'careca', label: 'Careca / Sem Cabelo' },
                  ] as const).map((cab) => (
                    <button
                      key={cab.id}
                      type="button"
                      onClick={() => atualizar('cabelo', cab.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        config.cabelo === cab.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {cab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Cor do Cabelo (15 cores + cor livre)</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {CORES_CABELO.map((cor) => (
                    <button
                      key={cor.hex}
                      type="button"
                      title={cor.nome}
                      onClick={() => atualizar('corCabelo', cor.hex)}
                      style={{ backgroundColor: cor.hex }}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        config.corCabelo === cor.hex ? 'ring-2 ring-offset-2 ring-indigo-600 border-white scale-110' : 'border-slate-200'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.corCabelo}
                    onChange={(e) => atualizar('corCabelo', e.target.value)}
                    title="Escolher qualquer cor de cabelo"
                    className="w-8 h-8 rounded-full cursor-pointer border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {abaEditor === 'roupa' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Roupas Casuais</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {([
                    { id: 'gola-alta', label: '🖤 Gola Alta' },
                    { id: 'moletom', label: '🧥 Moletom' },
                    { id: 'camiseta', label: '👕 Camiseta' },
                    { id: 'jardineira', label: '🌸 Jardineira' },
                    { id: 'blazer', label: '👔 Blazer' },
                    { id: 'sueter', label: '🧶 Suéter' },
                    { id: 'jaqueta', label: '🧥 Jaqueta' },
                    { id: 'kimono', label: '👘 Kimono Zen' },
                    { id: 'capa-heroi', label: '🦸 Super-Herói' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => atualizar('roupa', r.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        config.roupa === r.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">❄️ Roupas de Frio</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'frio-cachecol', label: '🧣 Cachecol' },
                    { id: 'frio-sobretudo', label: '🧥 Sobretudo' },
                    { id: 'frio-trico', label: '🧶 Tricô Gola' },
                    { id: 'frio-parka', label: '❄️ Parka Capuz' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => atualizar('roupa', r.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        config.roupa === r.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Fantasias Fofas</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {([
                    { id: 'fantasia-gato', label: '🐱 Gatinho' },
                    { id: 'fantasia-panda', label: '🐼 Panda' },
                    { id: 'fantasia-raposa', label: '🦊 Raposa' },
                    { id: 'fantasia-sapo', label: '🐸 Sapinho' },
                    { id: 'fantasia-dino', label: '🦖 Dinossauro' },
                    { id: 'fantasia-coelho', label: '🐰 Coelhinho' },
                  ] as const).map((r) => (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => atualizar('roupa', r.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        config.roupa === r.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Cor da Roupa (ou cor livre)</label>
                <div className="flex flex-wrap items-center gap-2.5">
                  {CORES_ROUPA.map((cor) => (
                    <button
                      key={cor.hex}
                      type="button"
                      title={cor.nome}
                      onClick={() => atualizar('corRoupa', cor.hex)}
                      style={{ backgroundColor: cor.hex }}
                      className={`w-8 h-8 rounded-full border-2 transition ${
                        config.corRoupa === cor.hex ? 'ring-2 ring-offset-2 ring-indigo-600 border-white scale-110' : 'border-slate-200'
                      }`}
                    />
                  ))}
                  <input
                    type="color"
                    value={config.corRoupa}
                    onChange={(e) => atualizar('corRoupa', e.target.value)}
                    title="Escolher qualquer cor de roupa"
                    className="w-8 h-8 rounded-full cursor-pointer border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {abaEditor === 'extras' && (
            <div className="space-y-5">
              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Acessórios & Itens Engraçados</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-48 overflow-y-auto pr-1">
                  {([
                    { id: 'nenhum', label: 'Nenhum' },
                    { id: 'brincos', label: '💎 Brincos' },
                    { id: 'argolas', label: '⭕ Argolas' },
                    { id: 'tiara', label: '🎀 Tiara' },
                    { id: 'oculos', label: '👓 Óculos' },
                    { id: 'oculos-sol', label: '🕶️ Escuros' },
                    { id: 'fones', label: '🎧 Fones' },
                    { id: 'flor', label: '🌸 Flor' },
                    { id: 'coroa', label: '👑 Coroa' },
                    { id: 'laco-gigante', label: '🎀 Laço' },
                    { id: 'chapeu-festa', label: '🥳 Festa' },
                    { id: 'aureola', label: '😇 Auréola' },
                    { id: 'chupeta', label: '🍼 Chupeta' },
                    { id: 'bigode', label: '🥸 Bigode' },
                    { id: 'nariz-palhaco', label: '🤡 Palhaço' },
                    { id: 'pirulito', label: '🍭 Pirulito' },
                    { id: 'mascara-dormir', label: '😴 Dormir' },
                    { id: 'bandaid', label: '🩹 Curativo' },
                  ] as const).map((ac) => (
                    <button
                      key={ac.id}
                      type="button"
                      onClick={() => atualizar('acessorio', ac.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        config.acessorio === ac.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {ac.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Acessórios para Costas</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {([
                    { id: 'nenhum', label: 'Nenhum' },
                    { id: 'asas-anjo', label: '👼 Asas Anjo' },
                    { id: 'asas-borboleta', label: '🦋 Borboleta' },
                    { id: 'asas-dragao', label: '🐉 Dragão' },
                    { id: 'mochila-fofa', label: '🎒 Mochila' },
                    { id: 'capa-estrelas', label: '🌌 Capa' },
                    { id: 'casco-tartaruga', label: '🐢 Casco' },
                  ] as const).map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => atualizar('costas', c.id)}
                      className={`py-2 px-2 rounded-xl text-xs font-semibold border transition ${
                        (config.costas || 'nenhum') === c.id ? 'border-emerald-600 bg-emerald-50 text-emerald-900' : 'border-slate-200 text-slate-600'
                      }`}
                    >
                      {c.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide">Fundos (Estáticos & Animados ✨)</label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {FUNDOS_AVATAR.map((f) => {
                    const selecionado = config.fundo === f.css && (config.fundoAnimado || 'nenhum') === f.animado;
                    return (
                      <button
                        key={f.nome}
                        type="button"
                        onClick={() => onChange({ ...config, fundo: f.css, fundoAnimado: f.animado })}
                        className={`p-2 rounded-2xl border text-left transition flex items-center gap-2 ${
                          selecionado ? 'border-emerald-600 bg-emerald-50 ring-1 ring-emerald-500' : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          style={{ background: f.css }}
                          className={`w-7 h-7 rounded-xl shrink-0 border border-slate-200 ${f.animado === 'aurora' ? 'avatar-bg-aurora' : ''}`}
                        />
                        <span className="text-[11px] font-semibold text-slate-700 leading-tight">{f.nome}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {abaEditor === 'raro' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-slate-700 uppercase tracking-wide flex items-center gap-1.5">
                  <Gem className="w-4 h-4 text-indigo-600" /> Inventário de Acessórios Raros
                </label>
                <span className="text-[11px] font-semibold text-indigo-600">
                  {ITENS_RAROS_TRILHA.filter((i) => etapasConcluidas.includes(i.etapaNecessaria)).length} / {ITENS_RAROS_TRILHA.length} desbloqueados
                </span>
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                {ITENS_RAROS_TRILHA.map((item) => {
                  const desbloqueado = etapasConcluidas.includes(item.etapaNecessaria);
                  const equipado = config.acessorio === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!desbloqueado}
                      onClick={() => desbloqueado && atualizar('acessorio', equipado ? 'nenhum' : item.id)}
                      className={`p-4 rounded-2xl border text-left transition flex items-start gap-3 ${
                        equipado
                          ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-200'
                          : desbloqueado
                          ? 'bg-white border-indigo-200 hover:border-indigo-400 shadow-sm'
                          : 'bg-slate-50 border-slate-200 opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <div className="w-12 h-12 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center shrink-0 relative">
                        <svg viewBox="0 0 60 60" className="w-10 h-10">
                          {item.id === 'raro-cristal' && (
                            <g>
                              <polygon points="8,44 16,18 24,32 30,12 36,32 44,18 52,44" fill="#4FC3F7" />
                              <polygon points="20,44 30,16 40,44" fill="#E1F5FE" opacity="0.75" />
                            </g>
                          )}
                          {item.id === 'raro-borboleta' && (
                            <g transform="translate(30, 30)">
                              <ellipse cx="-10" cy="-6" rx="10" ry="7" fill="#7E57C2" transform="rotate(-25 -10 -6)" />
                              <ellipse cx="10" cy="-6" rx="10" ry="7" fill="#4FC3F7" transform="rotate(25 10 -6)" />
                              <ellipse cx="-7" cy="6" rx="7" ry="5" fill="#B39DDB" />
                              <ellipse cx="7" cy="6" rx="7" ry="5" fill="#81D4FA" />
                              <rect x="-2" y="-9" width="4" height="20" rx="2" fill="#2C2F36" />
                            </g>
                          )}
                          {item.id === 'raro-oculos-estrela' && (
                            <g fill="#FFB300" stroke="#E65100" strokeWidth="1.5">
                              <polygon points="16,18 19,26 27,27 21,32 23,40 16,36 9,40 11,32 5,27 13,26" />
                              <polygon points="44,18 47,26 55,27 49,32 51,40 44,36 37,40 39,32 33,27 41,26" />
                              <line x1="25" y1="28" x2="35" y2="28" stroke="#E65100" strokeWidth="2.5" />
                            </g>
                          )}
                          {item.id === 'raro-aura-fenix' && (
                            <g>
                              <path d="M26,48 C8,34 10,12 26,18 C20,30 22,40 28,48 Z" fill="#FF7043" />
                              <path d="M34,48 C52,34 50,12 34,18 C40,30 38,40 32,48 Z" fill="#FF7043" />
                              <circle cx="30" cy="24" r="6" fill="#FFD54F" />
                            </g>
                          )}
                        </svg>
                        {!desbloqueado && (
                          <span className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5 shadow">
                            <Lock className="w-3.5 h-3.5 text-slate-400" />
                          </span>
                        )}
                      </div>
                      <div className="flex-1">
                        <p className="text-xs font-bold text-slate-800">{item.nome}</p>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                          {desbloqueado ? (equipado ? 'Equipado! Clique para remover.' : 'Desbloqueado! Clique para equipar.') : item.dica}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
