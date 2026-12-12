import React, { useState, useEffect } from 'react';
import {
  Calendar,
  Clock,
  CheckCircle2,
  Sparkles,
  User,
  Phone,
  Lock,
  Plus,
  Trash2,
  Edit3,
  MessageCircle,
  X,
  ShieldCheck,
  LogOut,
} from 'lucide-react';

const STORAGE_KEYS = {
  PROCEDURES: 'sm_procedures_v4',
  BOOKINGS: 'sm_bookings_v4',
  BLOCKED: 'sm_blocked_v4',
};

const INITIAL_PROCEDURES = [
  {
    id: 'proc-1',
    name: 'Toxina Botulínica (Botox)',
    category: 'Facial',
    duration: 45,
    price: 'R$ 950,00',
    description: 'Suavização de linhas de expressão na testa, glabela e região periorbital com naturalidade.',
    customImage: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proc-2',
    name: 'Bioestimuladores de Colágeno',
    category: 'Rejuvenescimento',
    duration: 60,
    price: 'R$ 1.450,00',
    description: 'Estímulo profundo da produção natural de colágeno para firmeza, contorno e qualidade da pele.',
    customImage: 'https://images.unsplash.com/photo-1616394584738-fc6e612e71b9?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proc-3',
    name: 'Preenchimento Labial com Ácido Hialurônico',
    category: 'Harmonização',
    duration: 60,
    price: 'R$ 1.150,00',
    description: 'Hidratação intensa, definição de contorno e volume equilibrado respeitando sua anatomia.',
    customImage: 'https://images.unsplash.com/photo-1512290923902-8a9f81dc236c?auto=format&fit=crop&w=800&q=80',
  },
  {
    id: 'proc-4',
    name: 'Microagulhamento com Drug Delivery',
    category: 'Tratamento de Pele',
    duration: 50,
    price: 'R$ 420,00',
    description: 'Renovação celular para cicatrizes de acne, poros dilatados, manchas e viço imediato.',
    customImage: 'https://images.unsplash.com/photo-1598440947619-2c35fc9aa908?auto=format&fit=crop&w=800&q=80',
  },
];

const TIME_SLOTS = [
  '08:00',
  '09:00',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
];

const CLINIC_WHATSAPP = '5594999999999';

export default function App() {
  const [procedures, setProcedures] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.PROCEDURES);
    return saved ? JSON.parse(saved) : INITIAL_PROCEDURES;
  });

  const [bookings, setBookings] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BOOKINGS);
    return saved ? JSON.parse(saved) : [];
  });

  const [blockedSlots, setBlockedSlots] = useState(() => {
    const saved = localStorage.getItem(STORAGE_KEYS.BLOCKED);
    return saved ? JSON.parse(saved) : [];
  });

  const [selectedIds, setSelectedIds] = useState([]);
  const [selectedDate, setSelectedDate] = useState(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    return tomorrow.toISOString().split('T')[0];
  });
  const [selectedTime, setSelectedTime] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [bookingSuccess, setBookingSuccess] = useState(null);

  const [showAdminModal, setShowAdminModal] = useState(false);
  const [isAdminAuth, setIsAdminAuth] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [adminTab, setAdminTab] = useState('bookings');
  const [editingProc, setEditingProc] = useState(null);
  const [newProcForm, setNewProcForm] = useState({
    name: '',
    category: 'Facial',
    duration: 45,
    price: '',
    description: '',
    customImage: '',
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.PROCEDURES, JSON.stringify(procedures));
  }, [procedures]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BOOKINGS, JSON.stringify(bookings));
  }, [bookings]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.BLOCKED, JSON.stringify(blockedSlots));
  }, [blockedSlots]);

  const toggleProcedure = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedProcedures = procedures.filter((p) => selectedIds.includes(p.id));
  const totalDuration = selectedProcedures.reduce((acc, p) => acc + Number(p.duration || 0), 0);

  const isSlotUnavailable = (date, time) => {
    const hasBooking = bookings.some(
      (b) => b.date === date && b.time === time && b.status !== 'cancelado'
    );
    const isBlocked = blockedSlots.some((s) => s.date === date && s.time === time);
    return hasBooking || isBlocked;
  };

  const handleConfirmBooking = (e) => {
    e.preventDefault();
    if (selectedProcedures.length === 0 || !selectedDate || !selectedTime || !patientName || !patientPhone) {
      return;
    }

    const newBooking = {
      id: `bk-${Date.now()}`,
      patientName,
      patientPhone,
      date: selectedDate,
      time: selectedTime,
      procedures: selectedProcedures.map((p) => p.name),
      totalDuration,
      notes,
      status: 'confirmado',
    };

    setBookings((prev) => [newBooking, ...prev]);
    setBookingSuccess(newBooking);

    const formattedDate = selectedDate.split('-').reverse().join('/');
    const procList = selectedProcedures.map((p) => `• ${p.name}`).join('\n');
    const message = encodeURIComponent(
      `Olá, Enf. Sheila Macêdo! Gostaria de confirmar meu agendamento:\n\n` +
        `*Paciente:* ${patientName}\n` +
        `*Data:* ${formattedDate} às ${selectedTime}\n` +
        `*Procedimentos:*\n${procList}\n` +
        (notes ? `*Observações:* ${notes}` : '')
    );

    window.open(`https://wa.me/${CLINIC_WHATSAPP}?text=${message}`, '_blank');

    setSelectedIds([]);
    setSelectedTime('');
    setNotes('');
  };

  const handleAdminLogin = (e) => {
    e.preventDefault();
    if (adminPassword === 'sheila2026') {
      setIsAdminAuth(true);
      setAdminPassword('');
    } else {
      alert('Senha incorreta.');
    }
  };

  const handleSaveProcEdit = (e) => {
    e.preventDefault();
    setProcedures((prev) =>
      prev.map((p) => (p.id === editingProc.id ? editingProc : p))
    );
    setEditingProc(null);
  };

  const handleAddProcedure = (e) => {
    e.preventDefault();
    if (!newProcForm.name || !newProcForm.price) return;
    const created = {
      ...newProcForm,
      id: `proc-${Date.now()}`,
      duration: Number(newProcForm.duration) || 45,
    };
    setProcedures((prev) => [...prev, created]);
    setNewProcForm({
      name: '',
      category: 'Facial',
      duration: 45,
      price: '',
      description: '',
      customImage: '',
    });
  };

  const toggleBlockSlot = (time) => {
    const exists = blockedSlots.some((s) => s.date === selectedDate && s.time === time);
    if (exists) {
      setBlockedSlots((prev) =>
        prev.filter((s) => !(s.date === selectedDate && s.time === time))
      );
    } else {
      setBlockedSlots((prev) => [...prev, { date: selectedDate, time }]);
    }
  };

  return (
    <div className="min-h-screen bg-stone-50 text-stone-800">
      <header className="sticky top-0 z-30 border-b border-amber-200/60 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-amber-700 font-serif text-lg font-bold text-white shadow-sm">
              SM
            </div>
            <div>
              <h1 className="font-serif text-lg font-bold text-stone-900">
                Enf. Sheila Macêdo França
              </h1>
              <p className="text-xs text-stone-500">
                Estética Avançada • COREN-PA 322.236 • Marabá - PA
              </p>
            </div>
          </div>

          <button
            onClick={() => setShowAdminModal(true)}
            className="flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-100 px-3.5 py-2 text-xs font-medium text-stone-700 transition hover:bg-stone-200"
          >
            <Lock className="h-3.5 w-3.5 text-amber-700" />
            Painel Enfermeira
          </button>
        </div>
      </header>

      <section className="bg-gradient-to-br from-amber-900 via-amber-800 to-stone-900 px-4 py-10 text-white">
        <div className="mx-auto max-w-5xl">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-medium text-amber-200">
            <Sparkles className="h-3.5 w-3.5" /> Atendimento Personalizado
          </span>
          <h2 className="mt-3 font-serif text-2xl font-bold sm:text-3xl">
            Agende seu protocolo estético online
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-amber-100/90">
            Selecione um ou mais procedimentos abaixo, escolha o melhor dia e horário disponível e finalize direto pelo WhatsApp.
          </p>
        </div>
      </section>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 py-8 lg:grid-cols-3">
        <div className="space-y-4 lg:col-span-2">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-stone-900">
              1. Escolha os procedimentos
            </h3>
            {selectedIds.length > 0 && (
              <span className="rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                {selectedIds.length} selecionado(s) • {totalDuration} min
              </span>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {procedures.map((proc) => {
              const isSelected = selectedIds.includes(proc.id);
              return (
                <div
                  key={proc.id}
                  onClick={() => toggleProcedure(proc.id)}
                  className={`cursor-pointer overflow-hidden rounded-2xl border bg-white transition ${
                    isSelected
                      ? 'border-amber-600 ring-2 ring-amber-600/20'
                      : 'border-stone-200 hover:border-amber-300'
                  }`}
                >
                  <div className="relative h-44 w-full bg-stone-100">
                    {proc.customImage ? (
                      <img
                        src={proc.customImage}
                        alt={proc.name}
                        className="h-full w-full object-cover"
                        onError={(e) => {
                          e.currentTarget.style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center bg-amber-50 font-serif text-2xl font-bold text-amber-800">
                        SM
                      </div>
                    )}
                    <span className="absolute left-3 top-3 rounded-full bg-white/90 px-2.5 py-0.5 text-xs font-medium text-stone-700 shadow-sm">
                      {proc.category}
                    </span>
                    {isSelected && (
                      <span className="absolute right-3 top-3 rounded-full bg-amber-600 p-1 text-white shadow">
                        <CheckCircle2 className="h-4 w-4" />
                      </span>
                    )}
                  </div>

                  <div className="p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h4 className="font-semibold text-stone-900">{proc.name}</h4>
                      <span className="whitespace-nowrap text-sm font-bold text-amber-800">
                        {proc.price}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-stone-600">
                      {proc.description}
                    </p>
                    <div className="mt-3 flex items-center justify-between border-t border-stone-100 pt-2.5 text-xs text-stone-500">
                      <span className="flex items-center gap-1">
                        <Clock className="h-3.5 w-3.5" /> {proc.duration} min
                      </span>
                      <span className="font-medium text-amber-700">
                        {isSelected ? 'Selecionado ✓' : '+ Selecionar'}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="space-y-5">
          <form
            onSubmit={handleConfirmBooking}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <h3 className="text-lg font-semibold text-stone-900">
              2. Data, Horário e Dados
            </h3>

            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <Calendar className="h-3.5 w-3.5 text-amber-700" /> Data do atendimento
                </label>
                <input
                  type="date"
                  required
                  value={selectedDate}
                  min={new Date().toISOString().split('T')[0]}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    setSelectedTime('');
                  }}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <Clock className="h-3.5 w-3.5 text-amber-700" /> Horários disponíveis
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {TIME_SLOTS.map((slot) => {
                    const unavailable = isSlotUnavailable(selectedDate, slot);
                    const active = selectedTime === slot;
                    return (
                      <button
                        type="button"
                        key={slot}
                        disabled={unavailable}
                        onClick={() => setSelectedTime(slot)}
                        className={`rounded-lg py-2 text-xs font-semibold transition ${
                          unavailable
                            ? 'cursor-not-allowed bg-stone-100 text-stone-400 line-through'
                            : active
                            ? 'bg-amber-700 text-white shadow-sm'
                            : 'border border-stone-200 bg-white text-stone-700 hover:border-amber-500'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <User className="h-3.5 w-3.5 text-amber-700" /> Seu nome completo
                </label>
                <input
                  type="text"
                  required
                  placeholder="Ex: Maria Silva"
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 flex items-center gap-1.5 text-xs font-medium text-stone-700">
                  <Phone className="h-3.5 w-3.5 text-amber-700" /> WhatsApp com DDD
                </label>
                <input
                  type="tel"
                  required
                  placeholder="(94) 99999-9999"
                  value={patientPhone}
                  onChange={(e) => setPatientPhone(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-stone-700">
                  Observações (opcional)
                </label>
                <textarea
                  rows={2}
                  placeholder="Alguma dúvida ou preferência?"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm focus:border-amber-600 focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={selectedProcedures.length === 0 || !selectedTime}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-amber-700 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-amber-800 disabled:cursor-not-allowed disabled:bg-stone-300"
              >
                <MessageCircle className="h-4 w-4" />
                Confirmar pelo WhatsApp
              </button>
            </div>
          </form>

          {bookingSuccess && (
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-900">
              <p className="font-semibold">Agendamento registrado com sucesso!</p>
              <p className="mt-1">
                Horário reservado para {bookingSuccess.date.split('-').reverse().join('/')} às{' '}
                {bookingSuccess.time}.
              </p>
            </div>
          )}
        </div>
      </main>

      {showAdminModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-200 pb-4">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-amber-700" />
                <h3 className="font-serif text-lg font-bold text-stone-900">
                  Painel de Gestão — Enf. Sheila Macêdo
                </h3>
              </div>
              <button
                onClick={() => setShowAdminModal(false)}
                className="rounded-lg p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {!isAdminAuth ? (
              <form onSubmit={handleAdminLogin} className="mx-auto my-8 max-w-sm space-y-4">
                <p className="text-sm text-stone-600">
                  Digite a senha administrativa para gerenciar horários e procedimentos:
                </p>
                <input
                  type="password"
                  required
                  placeholder="Senha de acesso"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full rounded-xl border border-stone-300 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  className="w-full rounded-xl bg-amber-700 py-2.5 text-sm font-semibold text-white hover:bg-amber-800"
                >
                  Entrar no Painel
                </button>
              </form>
            ) : (
              <div className="mt-4 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-200 pb-3">
                  <div className="flex gap-2">
                    <button
                      onClick={() => setAdminTab('bookings')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        adminTab === 'bookings'
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      Agendamentos ({bookings.length})
                    </button>
                    <button
                      onClick={() => setAdminTab('slots')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        adminTab === 'slots'
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      Bloquear Horários
                    </button>
                    <button
                      onClick={() => setAdminTab('procedures')}
                      className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
                        adminTab === 'procedures'
                          ? 'bg-amber-700 text-white'
                          : 'bg-stone-100 text-stone-700'
                      }`}
                    >
                      Procedimentos
                    </button>
                  </div>

                  <button
                    onClick={() => setIsAdminAuth(false)}
                    className="flex items-center gap-1 text-xs text-stone-500 hover:text-red-600"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sair
                  </button>
                </div>

                {adminTab === 'bookings' && (
                  <div className="space-y-3">
                    {bookings.length === 0 ? (
                      <p className="text-sm text-stone-500">Nenhum agendamento registrado ainda.</p>
                    ) : (
                      bookings.map((bk) => (
                        <div
                          key={bk.id}
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-stone-200 p-3.5 text-xs"
                        >
                          <div>
                            <p className="font-bold text-stone-900">
                              {bk.patientName} • {bk.patientPhone}
                            </p>
                            <p className="mt-0.5 text-stone-600">
                              Data: {bk.date.split('-').reverse().join('/')} às {bk.time}
                            </p>
                            <p className="mt-0.5 text-amber-800">
                              {bk.procedures.join(', ')}
                            </p>
                          </div>
                          <button
                            onClick={() =>
                              setBookings((prev) => prev.filter((item) => item.id !== bk.id))
                            }
                            className="rounded-lg bg-red-50 px-2.5 py-1.5 font-medium text-red-700 hover:bg-red-100"
                          >
                            Remover
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                )}

                {adminTab === 'slots' && (
                  <div className="space-y-3">
                    <p className="text-xs text-stone-600">
                      Selecione a data e clique nos horários para bloquear ou liberar na agenda:
                    </p>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      className="rounded-xl border border-stone-300 px-3 py-1.5 text-sm"
                    />
                    <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                      {TIME_SLOTS.map((slot) => {
                        const isBlocked = blockedSlots.some(
                          (s) => s.date === selectedDate && s.time === slot
                        );
                        return (
                          <button
                            key={slot}
                            onClick={() => toggleBlockSlot(slot)}
                            className={`rounded-lg py-2 text-xs font-semibold ${
                              isBlocked
                                ? 'bg-red-600 text-white'
                                : 'border border-stone-200 bg-stone-50 text-stone-700'
                            }`}
                          >
                            {slot} {isBlocked ? '(Bloqueado)' : ''}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {adminTab === 'procedures' && (
                  <div className="space-y-4">
                    {procedures.map((proc) => (
                      <div
                        key={proc.id}
                        className="rounded-xl border border-stone-200 p-3 text-xs"
                      >
                        {editingProc?.id === proc.id ? (
                          <form onSubmit={handleSaveProcEdit} className="space-y-2">
                            <input
                              type="text"
                              value={editingProc.name}
                              onChange={(e) =>
                                setEditingProc({ ...editingProc, name: e.target.value })
                              }
                              className="w-full rounded border px-2 py-1"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <input
                                type="text"
                                value={editingProc.price}
                                onChange={(e) =>
                                  setEditingProc({ ...editingProc, price: e.target.value })
                                }
                                className="rounded border px-2 py-1"
                              />
                              <input
                                type="number"
                                value={editingProc.duration}
                                onChange={(e) =>
                                  setEditingProc({ ...editingProc, duration: e.target.value })
                                }
                                className="rounded border px-2 py-1"
                              />
                            </div>
                            <input
                              type="url"
                              placeholder="URL direto da imagem (https://...)"
                              value={editingProc.customImage || ''}
                              onChange={(e) =>
                                setEditingProc({ ...editingProc, customImage: e.target.value })
                              }
                              className="w-full rounded border px-2 py-1"
                            />
                            <div className="flex gap-2">
                              <button
                                type="submit"
                                className="rounded bg-amber-700 px-3 py-1 font-semibold text-white"
                              >
                                Salvar
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingProc(null)}
                                className="rounded bg-stone-200 px-3 py-1"
                              >
                                Cancelar
                              </button>
                            </div>
                          </form>
                        ) : (
                          <div className="flex items-center justify-between gap-2">
                            <div>
                              <p className="font-bold text-stone-900">
                                {proc.name} — {proc.price}
                              </p>
                              <p className="truncate text-stone-500">
                                Imagem: {proc.customImage || 'Padrão SM'}
                              </p>
                            </div>
                            <div className="flex gap-1.5">
                              <button
                                onClick={() => setEditingProc(proc)}
                                className="rounded bg-stone-100 p-1.5 text-stone-700 hover:bg-stone-200"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>
                              <button
                                onClick={() =>
                                  setProcedures((prev) => prev.filter((p) => p.id !== proc.id))
                                }
                                className="rounded bg-red-50 p-1.5 text-red-600 hover:bg-red-100"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </div>
                        )}
                      </div>
                    ))}

                    <form
                      onSubmit={handleAddProcedure}
                      className="space-y-2 rounded-xl border border-dashed border-amber-300 bg-amber-50/40 p-3 text-xs"
                    >
                      <p className="font-semibold text-amber-900">Adicionar novo procedimento</p>
                      <input
                        type="text"
                        required
                        placeholder="Nome do procedimento"
                        value={newProcForm.name}
                        onChange={(e) =>
                          setNewProcForm({ ...newProcForm, name: e.target.value })
                        }
                        className="w-full rounded border bg-white px-2.5 py-1.5"
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <input
                          type="text"
                          required
                          placeholder="Valor (ex: R$ 500,00)"
                          value={newProcForm.price}
                          onChange={(e) =>
                            setNewProcForm({ ...newProcForm, price: e.target.value })
                          }
                          className="rounded border bg-white px-2.5 py-1.5"
                        />
                        <input
                          type="number"
                          placeholder="Duração (min)"
                          value={newProcForm.duration}
                          onChange={(e) =>
                            setNewProcForm({ ...newProcForm, duration: e.target.value })
                          }
                          className="rounded border bg-white px-2.5 py-1.5"
                        />
                      </div>
                      <input
                        type="url"
                        placeholder="URL direto da imagem (https://...)"
                        value={newProcForm.customImage}
                        onChange={(e) =>
                          setNewProcForm({ ...newProcForm, customImage: e.target.value })
                        }
                        className="w-full rounded border bg-white px-2.5 py-1.5"
                      />
                      <button
                        type="submit"
                        className="flex items-center gap-1 rounded-lg bg-amber-700 px-3 py-1.5 font-semibold text-white"
                      >
                        <Plus className="h-3.5 w-3.5" /> Adicionar Procedimento
                      </button>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
