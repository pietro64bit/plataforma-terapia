import React, { useState, useEffect } from 'react';
import { X, Stethoscope, User, Mail, Lock, BadgeCheck, Phone, Sparkles, ArrowLeft } from 'lucide-react';
import { createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { collection, addDoc } from 'firebase/firestore';
import { auth, db } from '../firebase';

interface ModalCadastroProfissionalProps {
  aberto: boolean;
  onFechar: () => void;
  onSucesso?: (nomeProfissional: string) => void;
}

const ESPECIALIDADES_OPCOES = [
  'Ansiedade e Estresse',
  'Autoconhecimento',
  'Produtividade e Foco nos Estudos',
  'Apoio Emocional Geral',
];

export default function ModalCadastroProfissional({
  aberto,
  onFechar,
  onSucesso,
}: ModalCadastroProfissionalProps) {
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [crpCrm, setCrpCrm] = useState('');
  const [modalidade, setModalidade] = useState<'Online' | 'Presencial' | 'Híbrido'>('Online');
  const [whatsapp, setWhatsapp] = useState('');
  const [especialidades, setEspecialidades] = useState<string[]>(['Ansiedade e Estresse']);
  const [bio, setBio] = useState('');
  const [erro, setErro] = useState('');
  const [sucesso, setSucesso] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!aberto) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onFechar();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  const toggleEspecialidade = (esp: string) => {
    setEspecialidades((prev) =>
      prev.includes(esp) ? (prev.length > 1 ? prev.filter((e) => e !== esp) : prev) : [...prev, esp]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErro('');

    if (!crpCrm.trim() || crpCrm.trim().length < 4) {
      setErro('Informe um registro profissional válido (CRP ou CRM).');
      return;
    }

    setLoading(true);
    try {
      const credencial = await createUserWithEmailAndPassword(auth, email.trim(), senha);
      await updateProfile(credencial.user, { displayName: nome.trim() });

      await addDoc(collection(db, 'profissionais'), {
        uid: credencial.user.uid,
        nome: nome.trim(),
        email: email.trim(),
        crpCrm: crpCrm.trim().toUpperCase(),
        especialidades,
        modalidade,
        whatsapp: whatsapp.replace(/\D/g, ''),
        bio: bio.trim(),
        ativo: true,
        tipo: 'profissional',
        dataCadastro: new Date().toISOString(),
      });

      setSucesso(true);
      onSucesso?.(nome.trim());
    } catch (err: unknown) {
      const firebaseErr = err as { code?: string };
      if (firebaseErr.code === 'auth/email-already-in-use') {
        setErro('Este e-mail já está cadastrado na plataforma.');
      } else if (firebaseErr.code === 'auth/weak-password') {
        setErro('A senha deve ter pelo menos 6 caracteres.');
      } else if (firebaseErr.code === 'auth/invalid-email') {
        setErro('E-mail inválido.');
      } else {
        setErro('Não foi possível concluir o cadastro profissional agora.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) onFechar();
      }}
      className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 flex items-center justify-center p-3 sm:p-4"
    >
      <div className="bg-white rounded-3xl max-w-lg w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-white shrink-0">
          <button
            type="button"
            onClick={onFechar}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-indigo-700 bg-slate-100 hover:bg-indigo-50 px-3 py-1.5 rounded-full transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Voltar
          </button>
          <span className="inline-flex items-center gap-1.5 bg-indigo-50 text-indigo-700 text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wide">
            <Stethoscope className="w-3.5 h-3.5" /> Área de Especialistas
          </span>
          <button
            type="button"
            onClick={onFechar}
            aria-label="Fechar modal"
            className="p-1.5 rounded-full text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 md:p-7 overflow-y-auto space-y-5">
          <div className="text-center space-y-1.5">
            <h3 className="text-2xl font-bold text-slate-900">Cadastro Profissional</h3>
            <p className="text-xs text-slate-500">
              Somente psicólogos, psicanalistas e médicos com registro ativo (CRP/CRM) podem se cadastrar aqui.
            </p>
          </div>

        {sucesso ? (
          <div className="bg-emerald-50 border border-emerald-200 p-6 rounded-2xl text-center space-y-3">
            <BadgeCheck className="w-12 h-12 text-emerald-600 mx-auto" />
            <h4 className="text-lg font-bold text-emerald-900">Cadastro Profissional Concluído!</h4>
            <p className="text-xs text-emerald-700">
              Seu perfil clínico ({crpCrm.toUpperCase()}) foi registrado e você já está conectado(a) como especialista.
            </p>
            <button
              type="button"
              onClick={onFechar}
              className="bg-emerald-600 text-white px-6 py-2 rounded-full text-xs font-semibold"
            >
              Continuar na Plataforma
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            {erro && (
              <div className="bg-red-50 text-red-700 text-xs p-3 rounded-xl border border-red-200 text-center">
                {erro}
              </div>
            )}

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-indigo-600" /> Nome Completo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Dr(a). Nome Sobrenome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <BadgeCheck className="w-3.5 h-3.5 text-indigo-600" /> Registro (CRP / CRM)
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: CRP 06/123456"
                  value={crpCrm}
                  onChange={(e) => setCrpCrm(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Mail className="w-3.5 h-3.5 text-indigo-600" /> E-mail Profissional
                </label>
                <input
                  type="email"
                  required
                  placeholder="dr@clinica.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Lock className="w-3.5 h-3.5 text-indigo-600" /> Senha de Acesso
                </label>
                <input
                  type="password"
                  required
                  placeholder="Mínimo 6 caracteres"
                  value={senha}
                  onChange={(e) => setSenha(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-indigo-600" /> WhatsApp Profissional
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(11) 99999-9999"
                  value={whatsapp}
                  onChange={(e) => setWhatsapp(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700">Modalidade de Atendimento</label>
                <select
                  value={modalidade}
                  onChange={(e) => setModalidade(e.target.value as 'Online' | 'Presencial' | 'Híbrido')}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Online">Online</option>
                  <option value="Presencial">Presencial</option>
                  <option value="Híbrido">Híbrido</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-indigo-600" /> Áreas de Atuação
              </label>
              <div className="flex flex-wrap gap-2">
                {ESPECIALIDADES_OPCOES.map((esp) => {
                  const ativo = especialidades.includes(esp);
                  return (
                    <button
                      key={esp}
                      type="button"
                      onClick={() => toggleEspecialidade(esp)}
                      className={`px-3 py-1.5 rounded-full text-[11px] font-semibold border transition ${
                        ativo
                          ? 'bg-indigo-600 text-white border-indigo-600'
                          : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      {esp}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700">Breve Apresentação (Opcional)</label>
              <textarea
                rows={2}
                placeholder="Fale sobre sua abordagem clínica (TCC, Psicanálise, etc.)..."
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                onClick={onFechar}
                className="sm:w-1/3 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold py-3 rounded-full transition text-sm"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={loading}
                className="sm:w-2/3 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 text-white font-bold py-3 rounded-full transition text-sm"
              >
                {loading ? 'Validando registro...' : 'Concluir Cadastro Profissional'}
              </button>
            </div>
          </form>
        )}
        </div>
      </div>
    </div>
  );
}
