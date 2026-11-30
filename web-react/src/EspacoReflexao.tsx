import { useState } from 'react';
import { Sparkles, Compass, CloudSun, Backpack, RotateCcw } from 'lucide-react';

type Carta = { pergunta: string; dica: string };

const todasAsCartas: Carta[] = [
  { pergunta: "O que você tem exigido de si mesmo hoje que jamais exigiria de um amigo querido?", dica: "Permita-se ser tão compassivo consigo mesmo quanto é com os outros." },
  { pergunta: "Qual pequeno gesto de descanso você pode se permitir nos próximos 15 minutos?", dica: "Pausas curtas ajudam a restaurar a clareza mental." },
  { pergunta: "Se o seu corpo pudesse falar agora, o que ele pediria?", dica: "Ouça os sinais físicos de tensão e solte os ombros e a mandíbula." },
  { pergunta: "Qual preocupação atual está realmente sob o seu controle neste exato momento?", dica: "Foque a energia apenas no que você pode transformar agora." },
  { pergunta: "Que emoção você tem evitado sentir esta semana?", dica: "Nomear a emoção já é o primeiro passo para acolhê-la." },
  { pergunta: "A quem você está tentando provar algo hoje?", dica: "Seu valor não depende da aprovação de ninguém." },
  { pergunta: "Qual foi o último momento em que você se sentiu realmente em paz?", dica: "Revisitar boas memórias acalma o sistema nervoso." },
  { pergunta: "O que você diria a si mesmo daqui a um ano sobre o que está vivendo agora?", dica: "Olhar de longe costuma trazer perspectiva e gentileza." },
  { pergunta: "Quais três coisas pequenas deram certo no seu dia?", dica: "Reconhecer conquistas mínimas fortalece a autoestima." },
  { pergunta: "O que você precisa soltar para respirar mais leve?", dica: "Nem tudo precisa ser resolvido hoje." },
  { pergunta: "Quando foi a última vez que você disse 'não' para proteger sua energia?", dica: "Dizer não para o outro às vezes é dizer sim para si." },
  { pergunta: "Que tipo de descanso o seu corpo pede: sono, silêncio ou companhia?", dica: "Descanso não é só dormir — é se permitir parar." },
];

function embaralhar<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const PEDRAS_INICIAIS = [
  'Cobrança com os estudos / TCC',
  'Medo de não dar conta',
  'Querer agradar a todos',
  'Cansaço acumulado da semana',
  'Excesso de comparações',
];

const climas = [
  { nome: 'Céu Nublado', emoji: '☁️', leitura: 'Dias nublados pedem introspecção e calma. Não force o sol a aparecer; acolha o ritmo mais lento de hoje.' },
  { nome: 'Tempestade', emoji: '⛈️', leitura: 'Quando há muitas emoções agitadas, o melhor abrigo é respirar fundo e lembrar que toda tempestade perde força.' },
  { nome: 'Sol entre Nuvens', emoji: '⛅', leitura: 'Mesmo com alguns desafios, existem pontos de clareza e esperança. Valorize essas pequenas brechas de luz.' },
  { nome: 'Brisa Calma', emoji: '🍃', leitura: 'Um estado de equilíbrio e presença. Aproveite essa serenidade para organizar seus pensamentos com leveza.' },
];

const temas = {
  cartas:  { ativo: 'bg-emerald-600 text-white shadow-md', barra: 'bg-emerald-500', grad: 'from-emerald-800 to-teal-900', suave: 'bg-emerald-50 border-emerald-500', texto: 'text-emerald-700' },
  clima:   { ativo: 'bg-sky-600 text-white shadow-md',     barra: 'bg-sky-500',     grad: 'from-sky-800 to-indigo-900',     suave: 'bg-sky-50 border-sky-500',         texto: 'text-sky-700' },
  mochila: { ativo: 'bg-amber-600 text-white shadow-md',   barra: 'bg-amber-500',   grad: 'from-amber-800 to-orange-900',   suave: 'bg-amber-50 border-amber-500',     texto: 'text-amber-700' },
} as const;

export default function EspacoReflexao() {
  const [subAba, setSubAba] = useState<'cartas' | 'clima' | 'mochila'>('cartas');

  // Cartas
  const [jogo, setJogo] = useState(() => {
    const deck = embaralhar(todasAsCartas);
    return { mao: deck.slice(0, 4), baralho: deck.slice(4) };
  });
  const [cartaVirada, setCartaVirada] = useState<number | null>(null);

  const distribuir = () => {
    setJogo((prev) => {
      let deck = prev.baralho;
      if (deck.length < 4) deck = embaralhar(todasAsCartas);
      return { mao: deck.slice(0, 4), baralho: deck.slice(4) };
    });
    setCartaVirada(null);
  };

  // Clima
  const [climaEscolhido, setClimaEscolhido] = useState<number | null>(null);

  // Mochila
  const [pedras, setPedras] = useState<string[]>(PEDRAS_INICIAIS);

  const tema = temas[subAba];

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 space-y-8 animate-fade-in">
      <div className="text-center space-y-2">
        <span className="bg-emerald-100 text-emerald-800 text-xs font-semibold px-3 py-1 rounded-full">
          Autoconhecimento & Reflexão
        </span>
        <h2 className="text-3xl font-bold text-slate-900">Espaço de Insights</h2>
        <p className="text-slate-600 text-sm max-w-lg mx-auto">
          Ferramentas visuais e reflexivas para ajudar a organizar o que você está sentindo com total leveza.
        </p>
      </div>

      {/* Navegação Interna */}
      <div className="flex justify-center gap-2">
        {([
          { id: 'cartas', label: 'Cartas Terapêuticas', Icon: Compass },
          { id: 'clima', label: 'Clima Interno', Icon: CloudSun },
          { id: 'mochila', label: 'Peso Mental', Icon: Backpack },
        ] as const).map(({ id, label, Icon }) => (
          <button
            key={id}
            onClick={() => setSubAba(id)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold transition ${
              subAba === id ? temas[id].ativo : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Icon className="w-4 h-4" /> {label}
          </button>
        ))}
      </div>

      {/* Conteúdo */}
      <div className="bg-white rounded-3xl shadow-xl border border-slate-100 min-h-[360px] overflow-hidden">
        <div className={`h-1.5 w-full ${tema.barra} transition-colors duration-300`} />
        <div className="p-8 flex flex-col items-center justify-center">

          {/* 1. CARTAS TERAPÊUTICAS */}
          {subAba === 'cartas' && (
            <div className="w-full max-w-2xl text-center space-y-6">
              <h3 className="text-xl font-bold text-slate-800">Oráculo da Reflexão</h3>
              <p className="text-xs text-slate-500">Escolha uma carta abaixo para revelar uma pergunta de acolhimento.</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {jogo.mao.map((carta, idx) => {
                  const virada = cartaVirada === idx;
                  return (
                    <button
                      key={`${carta.pergunta}-${idx}`}
                      onClick={() => setCartaVirada(idx)}
                      className={`h-48 rounded-2xl p-4 transition-all duration-300 flex flex-col items-center justify-center text-center shadow-md ${
                        virada
                          ? `${tema.suave} border-2 text-slate-900 text-xs font-medium space-y-2`
                          : `bg-gradient-to-br ${tema.grad} text-white hover:-translate-y-1`
                      }`}
                    >
                      {virada ? (
                        <>
                          <p className="font-bold">“{carta.pergunta}”</p>
                          <span className="text-[10px] text-slate-600 block pt-1">{carta.dica}</span>
                        </>
                      ) : (
                        <Sparkles className="w-8 h-8 opacity-80" />
                      )}
                    </button>
                  );
                })}
              </div>
              {cartaVirada !== null && (
                <button onClick={distribuir} className={`text-xs font-bold underline pt-2 ${tema.texto}`}>
                  Escolher outra carta
                </button>
              )}
            </div>
          )}

          {/* 2. CLIMA INTERNO */}
          {subAba === 'clima' && (
            <div className="w-full max-w-xl text-center space-y-6">
              <h3 className="text-xl font-bold text-slate-800">Como está o seu clima interno neste momento?</h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {climas.map((c, idx) => (
                  <button
                    key={c.nome}
                    onClick={() => setClimaEscolhido(idx)}
                    className={`p-4 rounded-2xl border transition flex flex-col items-center gap-2 ${
                      climaEscolhido === idx ? `${tema.suave} ring-2 ring-sky-200` : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-3xl">{c.emoji}</span>
                    <span className="text-xs font-bold text-slate-700">{c.nome}</span>
                  </button>
                ))}
              </div>
              {climaEscolhido !== null && (
                <div className={`p-5 ${tema.suave} border rounded-2xl text-sm text-slate-800 leading-relaxed animate-fade-in`}>
                  {climas[climaEscolhido].leitura}
                </div>
              )}
            </div>
          )}

          {/* 3. PESO MENTAL */}
          {subAba === 'mochila' && (
            <div className="w-full max-w-lg text-center space-y-6">
              <h3 className="text-xl font-bold text-slate-800">Organizador de Peso Mental</h3>
              <p className="text-xs text-slate-500">
                Clique nas pedras abaixo para deixá-las no chão e aliviar o peso que você está carregando hoje.
              </p>
              <div className="flex flex-wrap justify-center gap-3 min-h-[120px] items-center p-6 bg-slate-50 rounded-2xl border border-dashed border-slate-300">
                {pedras.length === 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm text-emerald-700 font-bold">
                      Sua mochila está leve agora. Respire fundo e aproveite esse momento de alívio! 🍃
                    </p>
                    <button
                      onClick={() => setPedras(PEDRAS_INICIAIS)}
                      className="inline-flex items-center gap-1.5 text-xs text-slate-600 bg-white border border-slate-200 px-3 py-1.5 rounded-xl hover:bg-slate-100 transition"
                    >
                      <RotateCcw className="w-3.5 h-3.5" /> Colocar pedras de volta
                    </button>
                  </div>
                ) : (
                  pedras.map((pedra) => (
                    <button
                      key={pedra}
                      onClick={() => setPedras(pedras.filter((p) => p !== pedra))}
                      className="bg-slate-700 hover:bg-slate-800 text-white text-xs font-medium px-4 py-2.5 rounded-xl transition"
                    >
                      {pedra}
                    </button>
                  ))
                )}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
