import React, { useState, useMemo, useEffect } from 'react';
import {
  MapPin,
  Store,
  Award,
  Heart,
  Users,
  Truck,
  ShoppingCart,
  Plus,
  Minus,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Clock,
  Sparkles,
  Edit3,
  Eye,
  X,
  Scissors,
  Utensils,
  Stethoscope,
  Check,
  Star,
  CreditCard,
  Settings,
  Search,
  LogOut,
  Building2,
} from 'lucide-react';

const COLORS = {
  coral: '#FF4747',
  teal: '#00BCB4',
  lime: '#C4E86B',
  amber: '#FFB547',
  dark: '#1B2A30',
  muted: '#55666E',
};

const formatCLP = (val) =>
  new Intl.NumberFormat('es-CL', {
    style: 'currency',
    currency: 'CLP',
    maximumFractionDigits: 0,
  }).format(val);

const INITIAL_MERCHANTS = [
  {
    id: 'm1',
    name: 'Estética Canina Burbujas',
    category: 'Peluquería e Higiene',
    badge: 'Oro',
    status: 'Comercio Pionero Activo',
    rating: 4.9,
    hours: '09:00 - 19:00',
    avgTime: '60 min',
    description:
      'Especialistas en baño hipoalergénico, corte de raza y corte de uñas con trato gentil.',
    scheduleBlocks: ['09:00 - 13:00 (Mañana)', '14:00 - 18:00 (Tarde)'],
    services: [
      { id: 's1', name: 'Baño Hipoalergénico + Corte', price: 22000, active: true, duration: '60 min', tag: 'Estrella' },
      { id: 's2', name: 'Corte de Uñas y Limpieza Oídos', price: 9500, active: true, duration: '25 min', tag: 'Rápido' },
    ],
  },
  {
    id: 'm2',
    name: 'NutriPet & Snacks del Sur',
    category: 'Tienda de Alimento y Snacks',
    badge: 'Oro',
    status: 'Comercio Pionero Activo',
    rating: 4.8,
    hours: '10:00 - 20:00',
    avgTime: 'Despacho en ruta',
    description:
      'Alimento super premium, premios naturales y packs para citas caninas.',
    scheduleBlocks: ['10:00 - 14:00', '15:00 - 20:00'],
    services: [
      { id: 's3', name: 'Saco Super Premium 15 kg', price: 48900, active: true, duration: 'Stock', tag: 'Recurrente' },
      { id: 's4', name: 'Pack Snack Cita Romántica', price: 11900, active: true, duration: 'Listo', tag: 'Match' },
    ],
  },
  {
    id: 'm3',
    name: 'Clínica Veterinaria Valle Verde',
    category: 'Clínica Veterinaria / Salud',
    badge: 'Plata',
    status: 'Cupo Piloto Disponible',
    rating: 4.9,
    hours: '08:30 - 19:30',
    avgTime: '30 min',
    description:
      'Control preventivo, vacunación, desparasitación y seguimiento de salud.',
    scheduleBlocks: ['09:00 - 13:00', '15:00 - 19:00'],
    services: [
      { id: 's5', name: 'Control Preventivo + Vacunas', price: 25000, active: true, duration: '30 min', tag: 'Salud' },
      { id: 's6', name: 'Desparasitación Interna/Externa', price: 14000, active: true, duration: '15 min', tag: 'Preventivo' },
    ],
  },
];

const INITIAL_NODES = [
  {
    id: 'n1',
    merchantId: 'm1',
    title: 'Estética Canina Burbujas',
    subtitle: 'Peluquería e Higiene',
    filterGroup: 'peluqueria',
    status: 'Comercio Pionero Activo',
    isPioneer: true,
    badge: 'Oro',
    x: 24,
    y: 34,
    color: COLORS.coral,
    quickService: { id: 's1', name: 'Baño Hipoalergénico + Corte', price: 22000, merchant: 'Estética Canina Burbujas' },
  },
  {
    id: 'n2',
    merchantId: 'm2',
    title: 'NutriPet & Snacks del Sur',
    subtitle: 'Alimento y Snacks',
    filterGroup: 'alimento',
    status: 'Comercio Pionero Activo',
    isPioneer: true,
    badge: 'Oro',
    x: 68,
    y: 30,
    color: COLORS.amber,
    quickService: { id: 's4', name: 'Pack Snack Cita Romántica', price: 11900, merchant: 'NutriPet & Snacks del Sur' },
  },
  {
    id: 'n3',
    merchantId: 'm3',
    title: 'Clínica Veterinaria Valle Verde',
    subtitle: 'Salud y Control',
    filterGroup: 'salud',
    status: 'Cupo Piloto Disponible',
    isPioneer: false,
    badge: 'Plata',
    x: 52,
    y: 66,
    color: COLORS.teal,
    quickService: { id: 's5', name: 'Control Preventivo + Vacunas', price: 25000, merchant: 'Clínica Veterinaria Valle Verde' },
  },
];

const INITIAL_PENDING = [
  {
    id: 'p1',
    businessName: 'Paseos Bosque Austral',
    category: 'Paseo y Recreación',
    citySector: 'Concepción Centro',
    scheduleBlock: '08:00 - 12:00',
    mainService: 'Paseo Grupal Controlado (60 min)',
  },
];

export default function App() {
  const [merchants, setMerchants] = useState(INITIAL_MERCHANTS);
  const [mapNodes, setMapNodes] = useState(INITIAL_NODES);
  const [pendingMerchants, setPendingMerchants] = useState(INITIAL_PENDING);

  const [userRole, setUserRole] = useState('guest');
  const [activeTab, setActiveTab] = useState('mapa');
  const [mapFilter, setMapFilter] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedNodeId, setSelectedNodeId] = useState(INITIAL_NODES[0].id);
  const [selectedMerchantId, setSelectedMerchantId] = useState(INITIAL_MERCHANTS[0].id);
  const [merchantEditMode, setMerchantEditMode] = useState(false);

  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([
    { id: 's1', name: 'Baño Hipoalergénico + Corte', price: 22000, merchant: 'Estética Canina Burbujas', qty: 1 },
  ]);

  const [pioneerModalOpen, setPioneerModalOpen] = useState(false);
  const [pioneerForm, setPioneerForm] = useState({
    businessName: '',
    category: 'Peluquería e Higiene',
    citySector: '',
    scheduleBlock: '09:00 - 13:00',
    mainService: '',
  });

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginTargetRole, setLoginTargetRole] = useState('cliente');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [toast, setToast] = useState('');

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const addToCart = (item) => {
    setCartItems((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, qty: 1 }];
    });
    showToast(`Agregado al Carrito Único: ${item.name}`);
  };

  const updateCartQty = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((i) => (i.id === id ? { ...i, qty: i.qty + delta } : i))
        .filter((i) => i.qty > 0)
    );
  };

  const totalItemCount = cartItems.reduce((acc, i) => acc + i.qty, 0);
  const subtotal = cartItems.reduce((acc, i) => acc + i.price * i.qty, 0);
  const discountRate = totalItemCount >= 3 ? 0.12 : totalItemCount === 2 ? 0.06 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const finalTotal = subtotal - discountAmount;

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mapNodes.filter((node) => {
      const matchesFilter =
        mapFilter === 'todos'
          ? true
          : mapFilter === 'pioneros'
          ? node.isPioneer
          : node.filterGroup === mapFilter;
      const matchesSearch =
        !q ||
        node.title.toLowerCase().includes(q) ||
        node.subtitle.toLowerCase().includes(q) ||
        (node.quickService && node.quickService.name.toLowerCase().includes(q));
      return matchesFilter && matchesSearch;
    });
  }, [mapNodes, mapFilter, searchQuery]);

  useEffect(() => {
    if (filteredNodes.length === 0) return;
    const stillVisible = filteredNodes.some((n) => n.id === selectedNodeId);
    if (!stillVisible) {
      const next = filteredNodes[0];
      setSelectedNodeId(next.id);
      setSelectedMerchantId(next.merchantId);
    }
  }, [filteredNodes, selectedNodeId]);

  const selectedNode =
    filteredNodes.find((n) => n.id === selectedNodeId) || filteredNodes[0] || null;
  const selectedMerchant =
    merchants.find((m) => m.id === (selectedNode?.merchantId || selectedMerchantId)) ||
    merchants[0];

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return { merchants: [], services: [] };
    const matchedMerchants = merchants.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.category.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q)
    );
    const matchedServices = [];
    merchants.forEach((m) => {
      m.services.forEach((s) => {
        if (s.name.toLowerCase().includes(q) || s.tag.toLowerCase().includes(q)) {
          matchedServices.push({ ...s, merchantId: m.id, merchantName: m.name });
        }
      });
    });
    return { merchants: matchedMerchants, services: matchedServices };
  }, [searchQuery, merchants]);

  const openLoginFor = (role) => {
    setLoginTargetRole(role);
    setLoginUser(role === 'admin' ? '' : role);
    setLoginPass('');
    setLoginError('');
    setLoginModalOpen(true);
  };

  const handleLoginSubmit = (e) => {
    e.preventDefault();
    const u = loginUser.trim().toLowerCase();
    const p = loginPass.trim();
    if (u === loginTargetRole && p === '1234') {
      setUserRole(loginTargetRole);
      setLoginModalOpen(false);
      setLoginError('');
      if (loginTargetRole === 'admin') {
        setActiveTab('admin');
        showToast('Sesión iniciada: Panel de control');
      } else if (loginTargetRole === 'comercio') {
        setMerchantEditMode(true);
        setActiveTab('comercio');
        showToast('Sesión iniciada: Perfil Comercio');
      } else {
        setActiveTab('mapa');
        showToast('Sesión iniciada: Perfil Cliente');
      }
    } else {
      setLoginError(`Credenciales inválidas. Usa usuario "${loginTargetRole}" y clave "1234".`);
    }
  };

  const handleLogout = () => {
    setUserRole('guest');
    setMerchantEditMode(false);
    setActiveTab('mapa');
    showToast('Has vuelto a la vista pública');
  };

  const handlePioneerSubmit = (e) => {
    e.preventDefault();
    if (!pioneerForm.businessName.trim() || !pioneerForm.mainService.trim()) return;
    const entry = {
      id: `p-${Date.now()}`,
      ...pioneerForm,
      citySector: pioneerForm.citySector || 'Sector Local',
    };
    setPendingMerchants((prev) => [entry, ...prev]);
    setPioneerForm({
      businessName: '',
      category: 'Peluquería e Higiene',
      citySector: '',
      scheduleBlock: '09:00 - 13:00',
      mainService: '',
    });
    setPioneerModalOpen(false);
    showToast('Solicitud enviada al Portal Pioneros B2B');
  };

  const approvePendingMerchant = (pend) => {
    const newMerchantId = `m-${Date.now()}`;
    const newServiceId = `s-${Date.now()}`;
    const newMerchant = {
      id: newMerchantId,
      name: pend.businessName,
      category: pend.category,
      badge: 'Plata',
      status: 'Comercio Pionero Activo',
      rating: 5.0,
      hours: pend.scheduleBlock,
      avgTime: '45 min',
      description: `Comercio recién aprobado en ${pend.citySector}. Especialidad: ${pend.mainService}.`,
      scheduleBlocks: [pend.scheduleBlock],
      services: [
        { id: newServiceId, name: pend.mainService, price: 18000, active: true, duration: '45 min', tag: 'Nuevo Pionero' },
      ],
    };

    const catLower = pend.category.toLowerCase();
    const filterGroup = catLower.includes('peluquer')
      ? 'peluqueria'
      : catLower.includes('veterinar') || catLower.includes('salud')
      ? 'salud'
      : catLower.includes('alimento')
      ? 'alimento'
      : 'paseo';

    const newNode = {
      id: `n-${Date.now()}`,
      merchantId: newMerchantId,
      title: pend.businessName,
      subtitle: pend.category,
      filterGroup,
      status: 'Comercio Pionero Activo',
      isPioneer: true,
      badge: 'Plata',
      x: 20 + ((mapNodes.length * 17) % 62),
      y: 22 + ((mapNodes.length * 23) % 54),
      color: filterGroup === 'peluqueria' ? COLORS.coral : filterGroup === 'salud' ? COLORS.teal : COLORS.amber,
      quickService: { id: newServiceId, name: pend.mainService, price: 18000, merchant: pend.businessName },
    };

    setMerchants((prev) => [...prev, newMerchant]);
    setMapNodes((prev) => [...prev, newNode]);
    setPendingMerchants((prev) => prev.filter((item) => item.id !== pend.id));
    setSelectedNodeId(newNode.id);
    setSelectedMerchantId(newMerchantId);
    showToast(`${pend.businessName} aprobado y publicado en el PetShop-Map`);
  };

  const navItems =
    userRole === 'admin'
      ? [
          { id: 'admin', label: 'Evaluación', icon: ShieldCheck },
          { id: 'mapa', label: 'PetShop-Map', icon: MapPin },
          { id: 'operacion', label: 'Cabina Móvil', icon: Truck },
        ]
      : userRole === 'comercio'
      ? [
          { id: 'comercio', label: 'Mi Mini-Página', icon: Store },
          { id: 'mapa', label: 'PetShop-Map', icon: MapPin },
          { id: 'operacion', label: 'Órdenes', icon: Truck },
        ]
      : [
          { id: 'mapa', label: 'PetShop-Map', icon: MapPin },
          { id: 'comercio', label: 'Comercios', icon: Store },
          { id: 'citas', label: 'Citas y Match', icon: Heart },
          { id: 'circulo', label: 'Círculo y Salud', icon: Users },
          { id: 'operacion', label: 'Cabina Móvil', icon: Truck },
        ];

  const showTopSearch = userRole === 'guest' || userRole === 'cliente';

  return (
    <div className="min-h-screen bg-[#F4F8F8] text-[#1B2A30] flex flex-col">
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 bg-[#1B2A30] text-white text-xs font-bold px-4 py-3 rounded-2xl shadow-xl flex items-center gap-2 border border-[#00BCB4]/40">
          <CheckCircle2 className="w-4 h-4 text-[#00BCB4]" />
          {toast}
        </div>
      )}

      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center gap-3 justify-between">
          <button
            type="button"
            onClick={() => setPioneerModalOpen(true)}
            className="flex items-center gap-2.5 text-left group"
            title="Abrir Portal Pioneros B2B"
          >
            <div className="w-10 h-10 rounded-2xl bg-[#00BCB4]/15 border border-[#00BCB4]/30 flex items-center justify-center group-hover:scale-105 transition">
              <Sparkles className="w-5 h-5 text-[#00BCB4]" />
            </div>
            <div>
              <div className="font-extrabold text-base leading-tight">Donny&apos;s World</div>
              <div className="text-[10px] font-bold tracking-wider uppercase text-[#FF4747]">Lo Merece</div>
            </div>
          </button>

          {showTopSearch && (
            <div className="relative flex-1 min-w-[210px] max-w-md">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar comercio, vacuna, baño o snack..."
                className="w-full pl-9 pr-8 py-2 text-sm rounded-xl bg-slate-100 border border-slate-200 focus:outline-none focus:border-[#00BCB4]"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                >
                  <X className="w-4 h-4" />
                </button>
              )}

              {searchQuery.trim() && (
                <div className="absolute left-0 right-0 mt-1.5 bg-white border border-slate-200 rounded-2xl shadow-xl p-2 z-40 max-h-72 overflow-y-auto">
                  {searchResults.merchants.length === 0 && searchResults.services.length === 0 ? (
                    <div className="text-xs text-slate-500 p-3">Sin coincidencias para &ldquo;{searchQuery}&rdquo;.</div>
                  ) : (
                    <>
                      {searchResults.merchants.map((m) => (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => {
                            setSelectedMerchantId(m.id);
                            const node = mapNodes.find((n) => n.merchantId === m.id);
                            if (node) setSelectedNodeId(node.id);
                            setActiveTab('mapa');
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 flex items-center justify-between text-xs"
                        >
                          <span className="font-bold">{m.name}</span>
                          <span className="text-slate-400">{m.category}</span>
                        </button>
                      ))}
                      {searchResults.services.map((s) => (
                        <div
                          key={`${s.merchantId}-${s.id}`}
                          className="px-3 py-2 rounded-xl hover:bg-slate-50 flex items-center justify-between text-xs gap-2"
                        >
                          <div>
                            <div className="font-semibold">{s.name}</div>
                            <div className="text-[11px] text-slate-400">{s.merchantName} · {formatCLP(s.price)}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              addToCart({ id: s.id, name: s.name, price: s.price, merchant: s.merchantName });
                              setSearchQuery('');
                            }}
                            className="px-2.5 py-1 rounded-lg bg-[#FF4747] text-white font-bold"
                          >
                            + Carrito
                          </button>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2">
            {userRole === 'guest' ? (
              <>
                <button
                  type="button"
                  onClick={() => openLoginFor('cliente')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50"
                >
                  Cliente
                </button>
                <button
                  type="button"
                  onClick={() => openLoginFor('comercio')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFB547]/20 text-[#1B2A30] hover:bg-[#FFB547]/30"
                >
                  Comercio
                </button>
                <button
                  type="button"
                  onClick={() => openLoginFor('admin')}
                  aria-label="Acceso"
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1.5 hover:bg-slate-50"
              >
                <LogOut className="w-3.5 h-3.5" />
                Salir ({userRole})
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#FF4747] text-white text-xs font-bold flex items-center gap-2 shadow-sm hover:opacity-95"
            >
              <ShoppingCart className="w-4 h-4" />
              Carrito Único
              <span className="px-1.5 py-0.5 rounded-full bg-white text-[#FF4747] font-extrabold">
                {totalItemCount}
              </span>
            </button>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 pb-2.5 flex items-center gap-2 overflow-x-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
                  active
                    ? 'bg-[#00BCB4] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {item.label}
              </button>
            );
          })}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6 space-y-6">
        {activeTab === 'mapa' && (
          <section className="space-y-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-extrabold">PetShop-Map</h1>
                <p className="text-sm text-slate-500">
                  Explora los comercios pioneros conectados, arma tu paquete y recibe en tu domicilio.
                </p>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {[
                  { id: 'todos', label: 'Todos' },
                  { id: 'pioneros', label: 'Solo Pioneros' },
                  { id: 'peluqueria', label: 'Peluquería' },
                  { id: 'alimento', label: 'Alimento y Snacks' },
                  { id: 'salud', label: 'Salud' },
                ].map((chip) => (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setMapFilter(chip.id)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition ${
                      mapFilter === chip.id
                        ? 'bg-[#1B2A30] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 relative h-[420px] rounded-3xl overflow-hidden border border-slate-200 bg-[#E8F4F3] shadow-sm">
                <svg
                  viewBox="0 0 800 420"
                  className="w-full h-full object-cover"
                  aria-label="Mapa de comercios"
                >
                  <rect width="800" height="420" fill="#EAF5F4" />
                  <path d="M0 110 H800 M0 230 H800 M0 340 H800" stroke="#CFE5E2" strokeWidth="10" />
                  <path d="M180 0 V420 M430 0 V420 M640 0 V420" stroke="#CFE5E2" strokeWidth="10" />
                  <circle cx="200" cy="145" r="46" fill="#C4E86B" fillOpacity="0.45" />
                  <circle cx="560" cy="275" r="58" fill="#00BCB4" fillOpacity="0.16" />
                </svg>

                {filteredNodes.length === 0 ? (
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-white/75 backdrop-blur-sm">
                    <p className="text-sm font-bold text-slate-700">No hay comercios con ese filtro.</p>
                    <button
                      type="button"
                      onClick={() => {
                        setMapFilter('todos');
                        setSearchQuery('');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#00BCB4] text-white text-xs font-bold"
                    >
                      Restablecer filtros
                    </button>
                  </div>
                ) : (
                  filteredNodes.map((node) => {
                    const active = selectedNode?.id === node.id;
                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => {
                          setSelectedNodeId(node.id);
                          setSelectedMerchantId(node.merchantId);
                        }}
                        style={{ left: `${node.x}%`, top: `${node.y}%` }}
                        className={`-translate-x-1/2 -translate-y-1/2 absolute px-3 py-1.5 rounded-full text-xs font-extrabold shadow-md flex items-center gap-1.5 transition ${
                          active
                            ? 'bg-[#1B2A30] text-white scale-110 ring-4 ring-[#00BCB4]/35 z-20'
                            : 'bg-white text-[#1B2A30] border border-slate-200 hover:scale-105 z-10'
                        }`}
                      >
                        <span
                          className="w-2.5 h-2.5 rounded-full"
                          style={{ backgroundColor: node.color }}
                        />
                        {node.title}
                      </button>
                    );
                  })
                )}
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm">
                {selectedMerchant ? (
                  <div className="space-y-4">
                    <div className="flex items-center justify-between text-xs">
                      <span className="px-2.5 py-1 rounded-full bg-[#FFB547]/20 text-[#1B2A30] font-bold">
                        Pionero {selectedMerchant.badge}
                      </span>
                      <span className="text-[#00BCB4] font-bold">{selectedMerchant.status}</span>
                    </div>
                    <div>
                      <h2 className="text-xl font-extrabold">{selectedMerchant.name}</h2>
                      <p className="text-xs text-slate-500">{selectedMerchant.category}</p>
                    </div>
                    <p className="text-sm text-slate-600">{selectedMerchant.description}</p>

                    <div className="space-y-2">
                      {selectedMerchant.services.map((srv) => (
                        <div
                          key={srv.id}
                          className="p-3 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-between gap-2"
                        >
                          <div>
                            <div className="text-xs font-bold">{srv.name}</div>
                            <div className="text-xs text-[#FF4747] font-extrabold">{formatCLP(srv.price)}</div>
                          </div>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart({
                                id: srv.id,
                                name: srv.name,
                                price: srv.price,
                                merchant: selectedMerchant.name,
                              })
                            }
                            className="px-3 py-1.5 rounded-xl bg-[#FF4747] text-white text-xs font-bold"
                          >
                            + Carrito Único
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                <button
                  type="button"
                  onClick={() => setActiveTab('comercio')}
                  className="mt-4 w-full py-2.5 rounded-2xl border border-[#00BCB4] text-[#00BCB4] text-xs font-extrabold hover:bg-[#00BCB4]/10"
                >
                  Abrir Mini-Página del Comercio
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'comercio' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">{selectedMerchant.name}</h2>
                <p className="text-xs text-slate-500">{selectedMerchant.category} · {selectedMerchant.hours}</p>
              </div>
              {userRole === 'comercio' && (
                <button
                  type="button"
                  onClick={() => setMerchantEditMode((v) => !v)}
                  className="px-3.5 py-2 rounded-xl bg-[#1B2A30] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {merchantEditMode ? 'Listo' : 'Editar Marca Blanca'}
                </button>
              )}
            </div>
            <div className="grid md:grid-cols-2 gap-3">
              {selectedMerchant.services.map((srv) => (
                <div key={srv.id} className="p-4 rounded-2xl border border-slate-200 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm">{srv.name}</div>
                    <div className="text-xs text-slate-500">{srv.duration} · {formatCLP(srv.price)}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      addToCart({ id: srv.id, name: srv.name, price: srv.price, merchant: selectedMerchant.name })
                    }
                    className="px-3 py-1.5 rounded-xl bg-[#FF4747] text-white text-xs font-bold"
                  >
                    Agregar
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {activeTab === 'citas' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-extrabold">Citas y Match</h2>
            <p className="text-sm text-slate-600">
              Conecta paseos compatibles por tamaño, temperamento y bloque horario con packs listos para el Carrito Único.
            </p>
            <button
              type="button"
              onClick={() =>
                addToCart({ id: 's4', name: 'Pack Snack Cita Romántica', price: 11900, merchant: 'NutriPet & Snacks del Sur' })
              }
              className="px-4 py-2 rounded-xl bg-[#00BCB4] text-white text-xs font-bold"
            >
              Agregar Pack Snack al Carrito Único
            </button>
          </section>
        )}

        {activeTab === 'circulo' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-extrabold">Círculo y Salud</h2>
            <p className="text-sm text-slate-600">
              Historial preventivo, vacunas y recordatorios compartidos con tu veterinaria pionera.
            </p>
          </section>
        )}

        {activeTab === 'operacion' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3">
            <h2 className="text-xl font-extrabold">Cabina Móvil y Rutas</h2>
            <p className="text-sm text-slate-600">
              Consolidación de órdenes marca blanca para retiro o despacho en ruta.
            </p>
          </section>
        )}

        {activeTab === 'admin' && userRole === 'admin' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-extrabold">Evaluación de Comercios Pioneros</h2>
            {pendingMerchants.length === 0 ? (
              <p className="text-sm text-slate-500">No hay solicitudes pendientes.</p>
            ) : (
              pendingMerchants.map((pend) => (
                <div key={pend.id} className="p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm">{pend.businessName}</div>
                    <div className="text-xs text-slate-500">
                      {pend.category} · {pend.citySector} · {pend.scheduleBlock} · {pend.mainService}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => approvePendingMerchant(pend)}
                    className="px-4 py-2 rounded-xl bg-[#00BCB4] text-white text-xs font-bold"
                  >
                    Aprobar y publicar
                  </button>
                </div>
              ))
            )}
          </section>
        )}
      </main>

      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex justify-end">
          <div className="w-full max-w-md bg-white h-full p-6 flex flex-col justify-between shadow-2xl">
            <div className="space-y-4 overflow-y-auto">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-extrabold">Carrito Único</h3>
                <button type="button" onClick={() => setCartOpen(false)}>
                  <X className="w-5 h-5" />
                </button>
              </div>
              {cartItems.map((item) => (
                <div key={item.id} className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold">{item.name}</div>
                    <div className="text-[11px] text-slate-500">{item.merchant} · {formatCLP(item.price)}</div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button type="button" onClick={() => updateCartQty(item.id, -1)} className="p-1 rounded bg-slate-100">
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                    <button type="button" onClick={() => updateCartQty(item.id, 1)} className="p-1 rounded bg-slate-100">
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatCLP(subtotal)}</span></div>
              <div className="flex justify-between text-[#00BCB4]"><span>Descuento pack</span><span>-{formatCLP(discountAmount)}</span></div>
              <div className="flex justify-between font-extrabold text-base"><span>Total</span><span>{formatCLP(finalTotal)}</span></div>
            </div>
          </div>
        </div>
      )}

      {pioneerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handlePioneerSubmit} className="w-full max-w-md bg-white rounded-3xl p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#00BCB4]" />
                Portal Pioneros B2B
              </h3>
              <button type="button" onClick={() => setPioneerModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input
              required
              value={pioneerForm.businessName}
              onChange={(e) => setPioneerForm((f) => ({ ...f, businessName: e.target.value }))}
              placeholder="Nombre del comercio"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={pioneerForm.citySector}
              onChange={(e) => setPioneerForm((f) => ({ ...f, citySector: e.target.value }))}
              placeholder="Ciudad / Sector"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              value={pioneerForm.scheduleBlock}
              onChange={(e) => setPioneerForm((f) => ({ ...f, scheduleBlock: e.target.value }))}
              placeholder="Bloque horario (ej. 09:00 - 13:00)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={pioneerForm.mainService}
              onChange={(e) => setPioneerForm((f) => ({ ...f, mainService: e.target.value }))}
              placeholder="Servicio principal"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#00BCB4] text-white text-sm font-extrabold">
              Enviar inscripción
            </button>
          </form>
        </div>
      )}

      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form onSubmit={handleLoginSubmit} className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-3 shadow-2xl">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold capitalize">Acceso {loginTargetRole}</h3>
              <button type="button" onClick={() => setLoginModalOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <input
              value={loginUser}
              onChange={(e) => setLoginUser(e.target.value)}
              placeholder="Usuario"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="password"
              value={loginPass}
              onChange={(e) => setLoginPass(e.target.value)}
              placeholder="Clave (1234)"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            {loginError && <p className="text-xs text-[#FF4747] font-semibold">{loginError}</p>}
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#1B2A30] text-white text-sm font-extrabold">
              Entrar
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
