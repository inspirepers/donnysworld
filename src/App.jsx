import React, { useState, useMemo, useEffect, useRef, useCallback } from 'react';
import {
  MapPin,
  Store,
  Heart,
  Users,
  Truck,
  ShoppingCart,
  Plus,
  Minus,
  CheckCircle2,
  ShieldCheck,
  Edit3,
  X,
  Settings,
  Search,
  LogOut,
  Building2,
  Navigation,
  LocateFixed,
  ExternalLink,
  PawPrint,
  Bell,
  Lock,
  Image as ImageIcon,
  UserPlus,
  Play,
  Flag,
} from 'lucide-react';

const COLORS = {
  coral: '#FF4747',
  teal: '#00BCB4',
  lime: '#C4E86B',
  amber: '#FFB547',
  dark: '#1B2A30',
  muted: '#55666E',
};

const STORAGE_KEY = 'donnys_world_rev3_state_v1';

const TRIP_MILESTONES = [
  { id: 'idle', label: 'Sin viaje activo', progress: 0 },
  { id: 'RECOGIDA', label: 'Mascota recogida en domicilio', progress: 25 },
  { id: 'EN_RUTA', label: 'En ruta hacia comercio pionero', progress: 50 },
  { id: 'EN_ATENCION', label: 'En atención en comercio', progress: 75 },
  { id: 'RETORNO', label: 'Retorno a domicilio en Cabina Móvil', progress: 92 },
  { id: 'ENTREGADO', label: 'Recorrido completado y entregado', progress: 100 },
];

const ACTIVE_TRIP_STATES = ['RECOGIDA', 'EN_RUTA', 'EN_ATENCION', 'RETORNO'];

const makeSvgPhoto = (title, bg, accent) =>
  `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <rect width="640" height="360" fill="${bg}"/>
      <circle cx="540" cy="70" r="95" fill="${accent}" fill-opacity="0.22"/>
      <circle cx="110" cy="300" r="120" fill="#1B2A30" fill-opacity="0.07"/>
      <text x="40" y="175" font-family="Arial, sans-serif" font-size="34" font-weight="800" fill="#1B2A30">${title}</text>
      <text x="40" y="222" font-family="Arial, sans-serif" font-size="20" font-weight="600" fill="#55666E">Donny's World · Lo Merece</text>
    </svg>`
  )}`;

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
      {
        id: 's1',
        name: 'Baño Hipoalergénico + Corte',
        price: 22000,
        active: true,
        duration: '60 min',
        tag: 'Estrella',
        description:
          'Incluye shampoo dermatológico, secado silencioso, cepillado profundo, corte higiénico y perfume suave.',
        previewPhoto: makeSvgPhoto('Bano + Corte Preview', '#FFE8E8', '#FF4747'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Secado Gentle', '#FFF4E0', '#FFB547'),
          makeSvgPhoto('Promo 2: Antes y Despues', '#E3F7F6', '#00BCB4'),
        ],
      },
      {
        id: 's2',
        name: 'Corte de Uñas y Limpieza Oídos',
        price: 9500,
        active: true,
        duration: '25 min',
        tag: 'Rápido',
        description:
          'Limpieza auricular con solución suave y limado seguro de uñas sin estrés.',
        previewPhoto: makeSvgPhoto('Unas y Oidos Preview', '#E8F6E8', '#16A34A'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Cuidado Sin Estres', '#F4F8F8', '#00BCB4'),
          makeSvgPhoto('Promo 2: Pack Higiene', '#FFF4E0', '#FFB547'),
        ],
      },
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
      {
        id: 's3',
        name: 'Saco Super Premium 15 kg',
        price: 48900,
        active: true,
        duration: 'Stock',
        tag: 'Recurrente',
        description:
          'Fórmula balanceada con proteína animal, omega 3 y prebióticos. Activa movilización gratis.',
        previewPhoto: makeSvgPhoto('Saco 15kg Preview', '#FFF1D6', '#FFB547'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Formula Natural', '#EDF6E8', '#16A34A'),
          makeSvgPhoto('Promo 2: Despacho Directo', '#E3F7F6', '#00BCB4'),
        ],
      },
      {
        id: 's4',
        name: 'Pack Snack Cita Romántica',
        price: 11900,
        active: true,
        duration: 'Listo',
        tag: 'Match',
        description:
          'Galletas horneadas sin conservantes y bolsitas biodegradables para encuentros en plaza.',
        previewPhoto: makeSvgPhoto('Pack Snack Preview', '#FFE8E8', '#FF4747'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Match en Plaza', '#EDF6E8', '#C4E86B'),
          makeSvgPhoto('Promo 2: 100% Natural', '#FFF4E0', '#FFB547'),
        ],
      },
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
      {
        id: 's5',
        name: 'Control Preventivo + Vacunas',
        price: 25000,
        active: true,
        duration: '30 min',
        tag: 'Salud',
        description:
          'Examen físico general, registro en carnet sanitario y refuerzo vacunal programado.',
        previewPhoto: makeSvgPhoto('Vacunas Preview', '#E0F5F4', '#00BCB4'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Carnet Digital', '#EDF6E8', '#16A34A'),
          makeSvgPhoto('Promo 2: Equipo Cert.', '#FFF4E0', '#FFB547'),
        ],
      },
      {
        id: 's6',
        name: 'Desparasitación Interna/Externa',
        price: 14000,
        active: true,
        duration: '15 min',
        tag: 'Preventivo',
        description:
          'Protección mensual contra parásitos adaptada al peso exacto de tu mascota.',
        previewPhoto: makeSvgPhoto('Desparasitacion Preview', '#E8F6E8', '#00BCB4'),
        promoPhotos: [
          makeSvgPhoto('Promo 1: Dosis por Peso', '#FFF4E0', '#FFB547'),
          makeSvgPhoto('Promo 2: Recordatorio', '#FFE8E8', '#FF4747'),
        ],
      },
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
    y: 44,
    color: COLORS.coral,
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
    x: 56,
    y: 34,
    color: COLORS.amber,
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
    x: 76,
    y: 66,
    color: COLORS.teal,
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

const INITIAL_PETS = [
  {
    id: 'pet-1',
    name: 'Donny',
    breed: ' Mestizo / Labrador',
    size: 'Mediano',
    weightKg: 21,
    edad: '3 años',
    sex: 'Macho',
    personality: 'Sociable, juguetón y tranquilo en auto',
  },
];

function DonnysLogo({ compact = false }) {
  return (
    <div className="flex items-center gap-2.5 select-none shrink-0">
      <div className="relative w-11 h-11 flex-shrink-0">
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-sm" aria-label="Logo Donny's World">
          <ellipse cx="48" cy="52" rx="38" ry="42" fill="#1B2A30" stroke="#FFB547" strokeWidth="4" />
          <path d="M18 52 A30 34 0 0 1 78 52" fill="none" stroke="#00BCB4" strokeWidth="6" strokeLinecap="round" />
          <path d="M26 42 A24 22 0 0 1 70 42" fill="none" stroke="#FF4747" strokeWidth="5" strokeLinecap="round" />
          <path d="M28 74 Q48 84 68 74" fill="none" stroke="#C4E86B" strokeWidth="5" strokeLinecap="round" />
          <path
            d="M36 72 C36 58 40 49 48 47 C50 43 52 38 56 38 C59 38 61 41 61 45 C61 49 58 51 56 52 C59 57 59 64 59 72 Z"
            fill="#FFFFFF"
          />
          <circle cx="55.5" cy="43.5" r="1.5" fill="#1B2A30" />
          <path
            d="M27 72 C27 63 30 57 34 56 L33 50 L37 53 L40 50 L40 58 C38 62 36 67 36 72 Z"
            fill="#F4F8F8"
            opacity="0.92"
          />
          <path
            d="M80 4 L83.5 18 L97 21.5 L83.5 25 L80 39 L76.5 25 L63 21.5 L76.5 18 Z"
            fill="#2563EB"
            stroke="#FFFFFF"
            strokeWidth="2"
          />
        </svg>
      </div>
      {!compact && (
        <div className="leading-tight text-left">
          <div className="font-extrabold text-lg tracking-tight text-[#1B2A30] flex items-center gap-1 whitespace-nowrap">
            Donny&apos;s <span className="text-[#16A34A]">World</span>
          </div>
          <div className="text-[10px] font-extrabold uppercase tracking-[0.2em] text-[#55666E] whitespace-nowrap">
            LO MERECE
          </div>
        </div>
      )}
    </div>
  );
}

function useDriverGps() {
  const [gps, setGps] = useState({
    active: false,
    lat: null,
    lng: null,
    accuracy: null,
    speedKmh: null,
    error: null,
    updatedAt: null,
  });
  const watchIdRef = useRef(null);

  const stopGps = useCallback(() => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setGps((prev) => ({ ...prev, active: false }));
  }, []);

  const startGps = useCallback(() => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setGps((prev) => ({ ...prev, active: false, error: 'Este navegador no soporta GPS.' }));
      return;
    }
    if (watchIdRef.current !== null) {
      navigator.geolocation.clearWatch(watchIdRef.current);
    }
    setGps((prev) => ({ ...prev, active: true, error: null }));

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy, speed } = pos.coords;
        setGps({
          active: true,
          lat: latitude,
          lng: longitude,
          accuracy: Math.round(accuracy),
          speedKmh: speed != null ? Math.round(speed * 3.6) : null,
          error: null,
          updatedAt: new Date().toLocaleTimeString('es-CL', {
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
          }),
        });
      },
      (err) => {
        const msg =
          err.code === 1
            ? 'Permiso de ubicación denegado. Actívalo en el teléfono.'
            : err.code === 2
            ? 'Señal GPS no disponible en este momento.'
            : 'Tiempo de espera agotado al leer GPS.';
        setGps((prev) => ({ ...prev, active: false, error: msg }));
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 12000 }
    );
  }, []);

  useEffect(() => () => stopGps(), [stopGps]);

  return { gps, startGps, stopGps };
}

function projectGpsToGrid(lat, lng, anchor) {
  if (lat == null || lng == null) return { x: 50, y: 50 };
  const baseLat = anchor?.lat ?? lat;
  const baseLng = anchor?.lng ?? lng;
  const dx = ((lng - baseLng) / 0.015) * 35;
  const dy = ((baseLat - lat) / 0.015) * 35;
  return {
    x: Math.max(8, Math.min(92, 50 + dx)),
    y: Math.max(12, Math.min(88, 50 + dy)),
  };
}

export default function App() {
  const [merchants, setMerchants] = useState(INITIAL_MERCHANTS);
  const [mapNodes, setMapNodes] = useState(INITIAL_NODES);
  const [pendingMerchants, setPendingMerchants] = useState(INITIAL_PENDING);

  // Cuenta de cliente y mascotas
  const [clientAccount, setClientAccount] = useState({ name: 'Tutor Invitado', email: '' });
  const [pets, setPets] = useState(INITIAL_PETS);
  const [activePetId, setActivePetId] = useState(INITIAL_PETS[0].id);
  const [registerModalOpen, setRegisterModalOpen] = useState(false);
  const [registerForm, setRegisterForm] = useState({ name: '', email: '', password: '' });
  const [petForm, setPetForm] = useState({
    name: '',
    breed: '',
    size: 'Mediano',
    weightKg: '',
    edad: '',
    sex: 'Macho',
    personality: '',
  });

  // Sesión y navegación
  const [userRole, setUserRole] = useState('guest');
  const [activeTab, setActiveTab] = useState('mapa');
  const [mapFilter, setMapFilter] = useState('todos');
  const [searchQuery, setSearchQuery] = useState('');

  const [selectedNodeId, setSelectedNodeId] = useState(INITIAL_NODES[0].id);
  const [selectedMerchantId, setSelectedMerchantId] = useState(INITIAL_MERCHANTS[0].id);
  const [merchantEditMode, setMerchantEditMode] = useState(false);

  // Detalle de servicio (3 fotos)
  const [detailService, setDetailService] = useState(null);
  const [activePhotoIdx, setActivePhotoIdx] = useState(0);

  // Carrito y paradas en ruta
  const [cartOpen, setCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([
    {
      id: 's1',
      merchantId: 'm1',
      name: 'Baño Hipoalergénico + Corte',
      price: 22000,
      merchant: 'Estética Canina Burbujas',
      qty: 1,
    },
  ]);
  const [routeClicks, setRouteClicks] = useState([
    { id: 'clk-init', merchantId: 'm1', label: 'Estética Canina Burbujas', x: 24, y: 44 },
  ]);

  // Estado de viaje / localizador mascota / hitos
  const [tripStatus, setTripStatus] = useState('idle');
  const [tripNotifications, setTripNotifications] = useState([]);

  // Modales B2B y Login
  const [pioneerModalOpen, setPioneerModalOpen] = useState(false);
  const [pioneerForm, setPioneerForm] = useState({
    businessName: '',
    category: 'Peluquería e Higiene',
    citySector: '',
    scheduleBlock: '09:00 - 13:00',
    mainService: '',
  });

  // Editor de servicio en comercio
  const [newServiceForm, setNewServiceForm] = useState({
    name: '',
    price: '18000',
    duration: '45 min',
    description: '',
    previewPhoto: '',
    promo1: '',
    promo2: '',
  });

  const [loginModalOpen, setLoginModalOpen] = useState(false);
  const [loginTargetRole, setLoginTargetRole] = useState('cliente');
  const [loginUser, setLoginUser] = useState('');
  const [loginPass, setLoginPass] = useState('');
  const [loginError, setLoginError] = useState('');

  const [toast, setToast] = useState('');
  const [anchorCoords, setAnchorCoords] = useState(null);
  const { gps, startGps, stopGps } = useDriverGps();

  // Persistencia local básica para pruebas en línea
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const saved = JSON.parse(raw);
      if (saved.clientAccount) setClientAccount(saved.clientAccount);
      if (Array.isArray(saved.pets) && saved.pets.length) {
        setPets(saved.pets);
        setActivePetId(saved.pets[0].id);
      }
      if (Array.isArray(saved.merchants) && saved.merchants.length) setMerchants(saved.merchants);
      if (Array.isArray(saved.mapNodes) && saved.mapNodes.length) setMapNodes(saved.mapNodes);
    } catch {
      // ignorar errores de almacenamiento
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ clientAccount, pets, merchants, mapNodes })
      );
    } catch {
      // ignorar
    }
  }, [clientAccount, pets, merchants, mapNodes]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const pushNotification = useCallback((text) => {
    const stamp = new Date().toLocaleTimeString('es-CL', { hour: '2-digit', minute: '2-digit' });
    setTripNotifications((prev) => [{ id: `n-${Date.now()}-${Math.random()}`, text, stamp }, ...prev]);
  }, []);

  const isPetInTrip = ACTIVE_TRIP_STATES.includes(tripStatus);
  const activePet = pets.find((p) => p.id === activePetId) || pets[0];

  const addToCart = (item, merchantIdHint) => {
    const mId = merchantIdHint || item.merchantId || 'm1';
    const node = mapNodes.find((n) => n.merchantId === mId) || mapNodes[0];

    setCartItems((prev) => {
      const exists = prev.find((i) => i.id === item.id);
      if (exists) {
        return prev.map((i) => (i.id === item.id ? { ...i, qty: i.qty + 1 } : i));
      }
      return [...prev, { ...item, merchantId: mId, qty: 1 }];
    });

    if (node) {
      setRouteClicks((prev) => [
        ...prev,
        {
          id: `clk-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          merchantId: mId,
          label: `${node.title} · ${item.name}`,
          x: node.x,
          y: node.y,
        },
      ]);
    }
    showToast(`Agregado al Carrito Único (+1 parada en ruta): ${item.name}`);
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
  const freeMobilization = totalItemCount >= 3 || subtotal >= 45000;
  const mobilizationFee = freeMobilization ? 0 : 4500;
  const finalTotal = subtotal - discountAmount + mobilizationFee;

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return mapNodes.filter((node) => {
      const matchesFilter =
        mapFilter === 'todos'
          ? true
          : mapFilter === 'pioneros'
          ? node.isPioneer
          : node.filterGroup === mapFilter;
      const merchantObj = merchants.find((m) => m.id === node.merchantId);
      const serviceMatch = merchantObj?.services?.some(
        (s) => s.name.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
      );
      const matchesSearch =
        !q ||
        node.title.toLowerCase().includes(q) ||
        node.subtitle.toLowerCase().includes(q) ||
        serviceMatch;
      return matchesFilter && matchesSearch;
    });
  }, [mapNodes, mapFilter, searchQuery, merchants]);

  useEffect(() => {
    if (filteredNodes.length === 0) return;
    const stillVisible = filteredNodes.some((n) => n.id === selectedNodeId);
    if (!stillVisible) {
      const next = filteredNodes[0];
      setSelectedNodeId(next.id);
      setSelectedMerchantId(next.merchantId);
    }
  }, [filteredNodes, selectedNodeId]);

  useEffect(() => {
    if (gps.active && gps.lat != null && gps.lng != null && !anchorCoords) {
      setAnchorCoords({ lat: gps.lat, lng: gps.lng });
    }
  }, [gps.active, gps.lat, gps.lng, anchorCoords]);

  // Si el cliente sale de viaje y estaba en Cabina Móvil, lo devolvemos a PetShop-Map
  useEffect(() => {
    if (userRole === 'cliente' && !isPetInTrip && activeTab === 'operacion') {
      setActiveTab('mapa');
    }
  }, [userRole, isPetInTrip, activeTab]);

  const selectedNode =
    filteredNodes.find((n) => n.id === selectedNodeId) || filteredNodes[0] || null;
  const selectedMerchant =
    merchants.find((m) => m.id === (selectedNode?.merchantId || selectedMerchantId)) ||
    merchants[0];

  const driverGridPos = useMemo(
    () => projectGpsToGrid(gps.lat, gps.lng, anchorCoords),
    [gps.lat, gps.lng, anchorCoords]
  );

  // Posición interpolada de la mascota según el hito del viaje
  const petMarkerPos = useMemo(() => {
    if (!isPetInTrip) return null;
    if (gps.active && gps.lat != null) return driverGridPos;
    const coordsByStage = {
      RECOGIDA: { x: 16, y: 74 },
      EN_RUTA: { x: 40, y: 40 },
      EN_ATENCION: { x: selectedNode?.x ?? 56, y: selectedNode?.y ?? 34 },
      RETORNO: { x: 34, y: 62 },
    };
    return coordsByStage[tripStatus] || { x: 24, y: 44 };
  }, [isPetInTrip, gps.active, gps.lat, driverGridPos, tripStatus, selectedNode]);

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
        if (
          s.name.toLowerCase().includes(q) ||
          s.tag.toLowerCase().includes(q) ||
          s.description?.toLowerCase().includes(q)
        ) {
          matchedServices.push({ ...s, merchantId: m.id, merchantName: m.name });
        }
      });
    });
    return { merchants: matchedMerchants, services: matchedServices };
  }, [searchQuery, merchants]);

  const openServiceDetail = (service, merchantName, merchantId) => {
    setDetailService({ ...service, merchantName, merchantId });
    setActivePhotoIdx(0);
  };

  const advanceTripMilestone = (nextId) => {
    setTripStatus(nextId);
    const milestone = TRIP_MILESTONES.find((m) => m.id === nextId);
    if (milestone) {
      pushNotification(`${activePet?.name || 'Tu mascota'}: ${milestone.label}`);
      showToast(`Hito actualizado: ${milestone.label}`);
    }
  };

  const handleRegisterSubmit = (e) => {
    e.preventDefault();
    if (!registerForm.name.trim() || !registerForm.email.trim()) return;
    setClientAccount({ name: registerForm.name.trim(), email: registerForm.email.trim() });
    setUserRole('cliente');
    setRegisterModalOpen(false);
    setRegisterForm({ name: '', email: '', password: '' });
    showToast(`Cuenta creada para ${registerForm.name.trim()}`);
  };

  const handleAddPet = (e) => {
    e.preventDefault();
    if (!petForm.name.trim() || !petForm.breed.trim()) return;
    const newPet = {
      id: `pet-${Date.now()}`,
      name: petForm.name.trim(),
      breed: petForm.breed.trim(),
      size: petForm.size,
      weightKg: Number(petForm.weightKg) || 10,
      edad: petForm.edad.trim() || '1 año',
      sex: petForm.sex,
      personality: petForm.personality.trim() || 'Amigable',
    };
    setPets((prev) => [...prev, newPet]);
    setActivePetId(newPet.id);
    setPetForm({
      name: '',
      breed: '',
      size: 'Mediano',
      weightKg: '',
      edad: '',
      sex: 'Macho',
      personality: '',
    });
    showToast(`Mascota ${newPet.name} agregada a tu perfil`);
  };

  const handleAddMerchantService = (e) => {
    e.preventDefault();
    if (!newServiceForm.name.trim() || !selectedMerchant) return;
    const priceNum = Math.max(1000, Number(newServiceForm.price) || 18000);
    const preview =
      newServiceForm.previewPhoto.trim() ||
      makeSvgPhoto(newServiceForm.name.slice(0, 18), '#E3F7F6', '#00BCB4');
    const promo1 =
      newServiceForm.promo1.trim() || makeSvgPhoto('Promo 1', '#FFF4E0', '#FFB547');
    const promo2 =
      newServiceForm.promo2.trim() || makeSvgPhoto('Promo 2', '#EDF6E8', '#16A34A');

    const created = {
      id: `s-${Date.now()}`,
      name: newServiceForm.name.trim(),
      price: priceNum,
      active: true,
      duration: newServiceForm.duration || '45 min',
      tag: 'Nuevo',
      description:
        newServiceForm.description.trim() ||
        'Servicio publicado por el comercio pionero con galería completa.',
      previewPhoto: preview,
      promoPhotos: [promo1, promo2],
    };

    setMerchants((prev) =>
      prev.map((m) =>
        m.id === selectedMerchant.id ? { ...m, services: [...m.services, created] } : m
      )
    );
    setNewServiceForm({
      name: '',
      price: '18000',
      duration: '45 min',
      description: '',
      previewPhoto: '',
      promo1: '',
      promo2: '',
    });
    showToast(`Servicio "${created.name}" agregado con 3 fotos`);
  };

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
      if (loginTargetRole === 'admin') setActiveTab('admin');
      else if (loginTargetRole === 'comercio') {
        setMerchantEditMode(true);
        setActiveTab('comercio');
      } else setActiveTab('mapa');
      showToast(`Sesión iniciada como ${loginTargetRole}`);
    } else {
      setLoginError(`Usa usuario "${loginTargetRole}" y clave "1234".`);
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
      description: `Comercio aprobado en ${pend.citySector}. Especialidad: ${pend.mainService}.`,
      scheduleBlocks: [pend.scheduleBlock],
      services: [
        {
          id: newServiceId,
          name: pend.mainService,
          price: 18000,
          active: true,
          duration: '45 min',
          tag: 'Nuevo Pionero',
          description: `Servicio inicial de ${pend.businessName} en ${pend.citySector}.`,
          previewPhoto: makeSvgPhoto(pend.businessName.slice(0, 18), '#E3F7F6', '#00BCB4'),
          promoPhotos: [
            makeSvgPhoto('Promo 1', '#FFF4E0', '#FFB547'),
            makeSvgPhoto('Promo 2', '#EDF6E8', '#16A34A'),
          ],
        },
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
    };

    setMerchants((prev) => [...prev, newMerchant]);
    setMapNodes((prev) => [...prev, newNode]);
    setPendingMerchants((prev) => prev.filter((item) => item.id !== pend.id));
    setSelectedNodeId(newNode.id);
    setSelectedMerchantId(newMerchantId);
    showToast(`${pend.businessName} publicado en el PetShop-Map`);
  };

  const navItems = useMemo(() => {
    if (userRole === 'admin') {
      return [
        { id: 'admin', label: 'Evaluación', icon: ShieldCheck, locked: false },
        { id: 'mapa', label: 'PetShop-Map', icon: MapPin, locked: false },
        { id: 'operacion', label: 'Cabina Móvil', icon: Truck, locked: false },
      ];
    }
    if (userRole === 'comercio') {
      return [
        { id: 'comercio', label: 'Mi Mini-Página', icon: Store, locked: false },
        { id: 'mapa', label: 'PetShop-Map', icon: MapPin, locked: false },
        { id: 'operacion', label: 'Órdenes', icon: Truck, locked: false },
      ];
    }
    return [
      { id: 'mapa', label: 'PetShop-Map', icon: MapPin, locked: false },
      { id: 'comercio', label: 'Comercios', icon: Store, locked: false },
      { id: 'citas', label: 'Citas y Match', icon: Heart, locked: false },
      { id: 'circulo', label: 'Mis Mascotas y Salud', icon: Users, locked: false },
      {
        id: 'operacion',
        label: 'Cabina Móvil',
        icon: Truck,
        locked: userRole === 'cliente' && !isPetInTrip,
      },
    ];
  }, [userRole, isPetInTrip]);

  const showTopSearch = userRole === 'guest' || userRole === 'cliente';

  const mapsHref = selectedMerchant
    ? gps.lat != null
      ? `https://www.google.com/maps/dir/?api=1&origin=${gps.lat},${gps.lng}&destination=${encodeURIComponent(selectedMerchant.name)}`
      : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedMerchant.name)}`
    : '#';

  const detailGallery = detailService
    ? [detailService.previewPhoto, ...(detailService.promoPhotos || [])].filter(Boolean)
    : [];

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
            className="flex items-center text-left group shrink-0"
            title="Abrir Portal Pioneros B2B"
          >
            <DonnysLogo />
          </button>

          {showTopSearch && (
            <div className="relative flex-1 min-w-[200px] max-w-md">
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
                        <button
                          key={`${s.merchantId}-${s.id}`}
                          type="button"
                          onClick={() => {
                            openServiceDetail(s, s.merchantName, s.merchantId);
                            setSearchQuery('');
                          }}
                          className="w-full text-left px-3 py-2 rounded-xl hover:bg-slate-50 flex items-center justify-between text-xs gap-2"
                        >
                          <div>
                            <div className="font-semibold">{s.name}</div>
                            <div className="text-[11px] text-slate-400">
                              {s.merchantName} · {formatCLP(s.price)} · Ver 3 fotos
                            </div>
                          </div>
                          <span className="px-2 py-1 rounded-lg bg-[#00BCB4]/15 text-[#00BCB4] font-bold shrink-0">
                            Detalle
                          </span>
                        </button>
                      ))}
                    </>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="flex items-center gap-2 shrink-0">
            {userRole === 'guest' ? (
              <>
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(true)}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#16A34A]/15 text-[#16A34A] hover:bg-[#16A34A]/25 flex items-center gap-1 whitespace-nowrap"
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  Crear cuenta
                </button>
                <button
                  type="button"
                  onClick={() => openLoginFor('cliente')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 hover:bg-slate-50 whitespace-nowrap"
                >
                  Cliente
                </button>
                <button
                  type="button"
                  onClick={() => openLoginFor('comercio')}
                  className="px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFB547]/20 text-[#1B2A30] hover:bg-[#FFB547]/30 whitespace-nowrap"
                >
                  Comercio
                </button>
                <button
                  type="button"
                  onClick={() => openLoginFor('admin')}
                  aria-label="Acceso"
                  className="p-2 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 shrink-0"
                >
                  <Settings className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-xl text-xs font-bold border border-slate-200 flex items-center gap-1.5 hover:bg-slate-50 whitespace-nowrap"
              >
                <LogOut className="w-3.5 h-3.5" />
                {userRole === 'cliente' ? clientAccount.name.split(' ')[0] : userRole} · Salir
              </button>
            )}

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-[#FF4747] text-white text-xs font-bold flex items-center gap-2 shadow-sm hover:opacity-95 whitespace-nowrap shrink-0"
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
                disabled={item.locked}
                onClick={() => setActiveTab(item.id)}
                title={item.locked ? 'Disponible solo cuando tu mascota está en viaje' : item.label}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition ${
                  item.locked
                    ? 'bg-slate-100 text-slate-400 border border-slate-200 cursor-not-allowed'
                    : active
                    ? 'bg-[#00BCB4] text-white'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {item.locked ? <Lock className="w-3.5 h-3.5" /> : <Icon className="w-3.5 h-3.5" />}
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
                  {freeMobilization
                    ? 'Movilización GRATIS activa (3+ servicios o $45.000+).'
                    : `Agrega ${Math.max(1, 3 - totalItemCount)} servicio(s) más o suma ${formatCLP(Math.max(0, 45000 - subtotal))} para movilización GRATIS.`}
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

            <div className="flex flex-wrap items-center justify-between gap-2 bg-white border border-slate-200 rounded-2xl px-4 py-2.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                {!gps.active ? (
                  <button
                    type="button"
                    onClick={startGps}
                    className="px-3 py-1.5 rounded-xl bg-[#00BCB4] text-white font-bold flex items-center gap-1.5"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    Enlazar GPS Móvil
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        if (gps.lat != null && gps.lng != null) {
                          setAnchorCoords({ lat: gps.lat, lng: gps.lng });
                          showToast('Cuadrícula centrada en la cabina');
                        }
                      }}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 font-bold flex items-center gap-1.5"
                    >
                      <LocateFixed className="w-3.5 h-3.5" />
                      Centrar aquí
                    </button>
                    <button
                      type="button"
                      onClick={stopGps}
                      className="px-3 py-1.5 rounded-xl bg-[#FF4747] text-white font-bold"
                    >
                      Detener GPS
                    </button>
                  </>
                )}

                {selectedMerchant && (
                  <a
                    href={mapsHref}
                    target="_blank"
                    rel="noreferrer"
                    className="px-3 py-1.5 rounded-xl bg-[#1B2A30] text-white font-bold flex items-center gap-1.5"
                  >
                    Abrir ruta en Maps
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}

                <span className="px-2.5 py-1 rounded-xl bg-[#EDF6E8] text-[#16A34A] font-bold">
                  Clicks en ruta: {routeClicks.length}
                </span>
              </div>

              <div className="text-slate-600 font-medium">
                {gps.error ? (
                  <span className="text-[#FF4747] font-bold">{gps.error}</span>
                ) : gps.active && gps.lat != null ? (
                  <span>
                    GPS activo ({gps.lat.toFixed(4)}, {gps.lng.toFixed(4)}) · ±{gps.accuracy ?? '?'}m · {gps.updatedAt}
                  </span>
                ) : (
                  <span>Localizador mascota: {isPetInTrip ? `ACTIVO (${tripStatus})` : 'En espera de viaje'}</span>
                )}
              </div>
            </div>

            <div className="grid lg:grid-cols-3 gap-5">
              <div className="lg:col-span-2 relative h-[430px] rounded-3xl overflow-hidden border border-slate-200 bg-[#EDF6E8] shadow-sm">
                <svg
                  viewBox="0 0 800 420"
                  className="w-full h-full object-cover"
                  aria-label="Cuadrícula verde PetShop-Map"
                >
                  <rect width="800" height="420" fill="#EDF6E8" />
                  <g stroke="#D3E7C9" strokeWidth="1.5">
                    {Array.from({ length: 17 }).map((_, i) => (
                      <line key={`v-${i}`} x1={i * 50} y1="0" x2={i * 50} y2="420" />
                    ))}
                    {Array.from({ length: 9 }).map((_, i) => (
                      <line key={`h-${i}`} x1="0" y1={i * 50} x2="800" y2={i * 50} />
                    ))}
                  </g>
                  <ellipse cx="195" cy="215" rx="115" ry="62" fill="#E6DDD3" fillOpacity="0.65" />
                  <ellipse cx="445" cy="180" rx="110" ry="54" fill="#FFE6B8" fillOpacity="0.55" />
                  <ellipse cx="595" cy="285" rx="130" ry="64" fill="#CBEAE5" fillOpacity="0.65" />
                  {routeClicks.length > 1 && (
                    <polyline
                      fill="none"
                      stroke="#00BCB4"
                      strokeWidth="4"
                      strokeDasharray="10 8"
                      points={routeClicks.map((c) => `${(c.x / 100) * 800},${(c.y / 100) * 420}`).join(' ')}
                    />
                  )}
                </svg>

                {routeClicks.map((clk, idx) => (
                  <div
                    key={clk.id}
                    style={{ left: `${clk.x}%`, top: `${clk.y}%` }}
                    title={clk.label}
                    className="absolute translate-x-3 -translate-y-7 z-10 w-5 h-5 rounded-full bg-[#16A34A] text-white text-[10px] font-extrabold flex items-center justify-center shadow pointer-events-none"
                  >
                    {idx + 1}
                  </div>
                ))}

                {filteredNodes.map((node) => {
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
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: node.color }} />
                      {node.title}
                    </button>
                  );
                })}

                {gps.active && gps.lat != null && (
                  <div
                    style={{ left: `${driverGridPos.x}%`, top: `${driverGridPos.y}%` }}
                    className="-translate-x-1/2 -translate-y-1/2 absolute z-30 flex flex-col items-center pointer-events-none"
                  >
                    <span className="w-5 h-5 rounded-full bg-[#2563EB] border-4 border-white shadow-lg animate-pulse" />
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-[#1B2A30] text-white text-[10px] font-bold whitespace-nowrap">
                      Cabina GPS (±{gps.accuracy ?? '?'}m)
                    </span>
                  </div>
                )}

                {isPetInTrip && petMarkerPos && (
                  <div
                    style={{ left: `${petMarkerPos.x}%`, top: `${petMarkerPos.y}%` }}
                    className="-translate-x-1/2 -translate-y-1/2 absolute z-40 flex flex-col items-center pointer-events-none"
                  >
                    <span className="w-7 h-7 rounded-full bg-[#FF4747] text-white border-2 border-white shadow-lg flex items-center justify-center animate-bounce">
                      <PawPrint className="w-3.5 h-3.5" />
                    </span>
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-[#FF4747] text-white text-[10px] font-extrabold whitespace-nowrap">
                      {activePet?.name || 'Mascota'} · {tripStatus}
                    </span>
                  </div>
                )}
              </div>

              <div className="bg-white rounded-3xl border border-slate-200 p-5 flex flex-col justify-between shadow-sm space-y-4">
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
                          <button
                            type="button"
                            onClick={() => openServiceDetail(srv, selectedMerchant.name, selectedMerchant.id)}
                            className="text-left flex-1 group"
                          >
                            <div className="text-xs font-bold group-hover:text-[#00BCB4] flex items-center gap-1">
                              <ImageIcon className="w-3.5 h-3.5 text-slate-400" />
                              {srv.name}
                            </div>
                            <div className="text-xs text-[#FF4747] font-extrabold">{formatCLP(srv.price)}</div>
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              addToCart(
                                { id: srv.id, name: srv.name, price: srv.price, merchant: selectedMerchant.name },
                                selectedMerchant.id
                              )
                            }
                            className="px-3 py-1.5 rounded-xl bg-[#FF4747] text-white text-xs font-bold shrink-0"
                          >
                            + Ruta
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}

                {tripNotifications.length > 0 && (
                  <div className="border-t pt-3 space-y-1.5">
                    <div className="text-xs font-extrabold flex items-center gap-1.5 text-[#1B2A30]">
                      <Bell className="w-3.5 h-3.5 text-[#00BCB4]" />
                      Hitos del recorrido
                    </div>
                    <div className="max-h-28 overflow-y-auto space-y-1">
                      {tripNotifications.slice(0, 4).map((n) => (
                        <div key={n.id} className="text-[11px] bg-[#F4F8F8] px-2.5 py-1.5 rounded-xl">
                          <span className="font-bold text-[#00BCB4]">{n.stamp}</span> · {n.text}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setActiveTab('comercio')}
                  className="w-full py-2.5 rounded-2xl border border-[#00BCB4] text-[#00BCB4] text-xs font-extrabold hover:bg-[#00BCB4]/10"
                >
                  Abrir Mini-Página del Comercio
                </button>
              </div>
            </div>
          </section>
        )}

        {activeTab === 'comercio' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">{selectedMerchant.name}</h2>
                <p className="text-xs text-slate-500">
                  {selectedMerchant.category} · {selectedMerchant.hours}
                </p>
              </div>
              {userRole === 'comercio' && (
                <button
                  type="button"
                  onClick={() => setMerchantEditMode((v) => !v)}
                  className="px-3.5 py-2 rounded-xl bg-[#1B2A30] text-white text-xs font-bold flex items-center gap-1.5"
                >
                  <Edit3 className="w-3.5 h-3.5" />
                  {merchantEditMode ? 'Cerrar editor' : 'Editar servicios y 3 fotos'}
                </button>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              {selectedMerchant.services.map((srv) => (
                <div key={srv.id} className="p-4 rounded-2xl border border-slate-200 space-y-3">
                  {srv.previewPhoto && (
                    <img
                      src={srv.previewPhoto}
                      alt={srv.name}
                      className="w-full h-36 object-cover rounded-xl border border-slate-100"
                    />
                  )}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-bold text-sm">{srv.name}</div>
                      <div className="text-xs text-slate-500">
                        {srv.duration} · {formatCLP(srv.price)}
                      </div>
                    </div>
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => openServiceDetail(srv, selectedMerchant.name, selectedMerchant.id)}
                        className="px-2.5 py-1.5 rounded-xl border border-slate-200 text-xs font-bold"
                      >
                        3 fotos
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          addToCart(
                            { id: srv.id, name: srv.name, price: srv.price, merchant: selectedMerchant.name },
                            selectedMerchant.id
                          )
                        }
                        className="px-3 py-1.5 rounded-xl bg-[#FF4747] text-white text-xs font-bold"
                      >
                        Agregar
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {userRole === 'comercio' && merchantEditMode && (
              <form onSubmit={handleAddMerchantService} className="p-4 rounded-2xl bg-[#F4F8F8] border border-slate-200 space-y-3">
                <div className="text-sm font-extrabold">Agregar servicio con 1 foto preview + 2 promos</div>
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    required
                    value={newServiceForm.name}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder="Nombre del servicio"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    type="number"
                    value={newServiceForm.price}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, price: e.target.value }))}
                    placeholder="Precio CLP"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={newServiceForm.duration}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, duration: e.target.value }))}
                    placeholder="Duración (ej. 45 min)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <input
                  value={newServiceForm.description}
                  onChange={(e) => setNewServiceForm((f) => ({ ...f, description: e.target.value }))}
                  placeholder="Descripción descriptiva del servicio"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <div className="grid sm:grid-cols-3 gap-2">
                  <input
                    value={newServiceForm.previewPhoto}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, previewPhoto: e.target.value }))}
                    placeholder="URL foto previsualización (opcional)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={newServiceForm.promo1}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, promo1: e.target.value }))}
                    placeholder="URL foto promocional 1 (opcional)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={newServiceForm.promo2}
                    onChange={(e) => setNewServiceForm((f) => ({ ...f, promo2: e.target.value }))}
                    placeholder="URL foto promocional 2 (opcional)"
                    className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                  />
                </div>
                <button type="submit" className="px-4 py-2 rounded-xl bg-[#00BCB4] text-white text-xs font-extrabold">
                  Guardar servicio
                </button>
              </form>
            )}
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
                addToCart(
                  { id: 's4', name: 'Pack Snack Cita Romántica', price: 11900, merchant: 'NutriPet & Snacks del Sur' },
                  'm2'
                )
              }
              className="px-4 py-2 rounded-xl bg-[#00BCB4] text-white text-xs font-bold"
            >
              Agregar Pack Snack (+1 click en ruta)
            </button>
          </section>
        )}

        {activeTab === 'circulo' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-xl font-extrabold">Mis Mascotas y Salud</h2>
                <p className="text-xs text-slate-500">
                  Cuenta: {clientAccount.name} {clientAccount.email ? `(${clientAccount.email})` : ''}
                </p>
              </div>
              {userRole === 'guest' && (
                <button
                  type="button"
                  onClick={() => setRegisterModalOpen(true)}
                  className="px-3.5 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-bold"
                >
                  Crear cuenta de cliente
                </button>
              )}
            </div>

            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {pets.map((pet) => (
                <button
                  key={pet.id}
                  type="button"
                  onClick={() => setActivePetId(pet.id)}
                  className={`p-4 rounded-2xl border text-left transition ${
                    activePet?.id === pet.id
                      ? 'border-[#00BCB4] bg-[#00BCB4]/5'
                      : 'border-slate-200 bg-white'
                  }`}
                >
                  <div className="font-extrabold text-sm flex items-center justify-between">
                    <span>{pet.name}</span>
                    {activePet?.id === pet.id && (
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#00BCB4] text-white">Activa</span>
                    )}
                  </div>
                  <div className="text-xs text-slate-600 mt-1">
                    {pet.breed} · {pet.size} · {pet.weightKg} kg
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {pet.edad} · {pet.sex} · {pet.personality}
                  </div>
                </button>
              ))}
            </div>

            <form onSubmit={handleAddPet} className="p-4 rounded-2xl bg-[#F4F8F8] border border-slate-200 space-y-3">
              <div className="text-sm font-extrabold">Agregar mascota</div>
              <div className="grid sm:grid-cols-3 gap-2">
                <input
                  required
                  value={petForm.name}
                  onChange={(e) => setPetForm((f) => ({ ...f, name: e.target.value }))}
                  placeholder="Nombre"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <input
                  required
                  value={petForm.breed}
                  onChange={(e) => setPetForm((f) => ({ ...f, breed: e.target.value }))}
                  placeholder="Raza"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <select
                  value={petForm.size}
                  onChange={(e) => setPetForm((f) => ({ ...f, size: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="Pequeño">Tamaño: Pequeño</option>
                  <option value="Mediano">Tamaño: Mediano</option>
                  <option value="Grande">Tamaño: Grande</option>
                </select>
                <input
                  type="number"
                  value={petForm.weightKg}
                  onChange={(e) => setPetForm((f) => ({ ...f, weightKg: e.target.value }))}
                  placeholder="Peso (kg)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <input
                  value={petForm.edad}
                  onChange={(e) => setPetForm((f) => ({ ...f, edad: e.target.value }))}
                  placeholder="Edad (ej. 2 años)"
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                />
                <select
                  value={petForm.sex}
                  onChange={(e) => setPetForm((f) => ({ ...f, sex: e.target.value }))}
                  className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
                >
                  <option value="Macho">Macho</option>
                  <option value="Hembra">Hembra</option>
                </select>
              </div>
              <input
                value={petForm.personality}
                onChange={(e) => setPetForm((f) => ({ ...f, personality: e.target.value }))}
                placeholder="Personalidad (ej. dócil, enérgico, tímido con extraños)"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
              />
              <button type="submit" className="px-4 py-2 rounded-xl bg-[#1B2A30] text-white text-xs font-extrabold">
                Guardar mascota
              </button>
            </form>
          </section>
        )}

        {activeTab === 'operacion' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-extrabold">Cabina Móvil y Hitos del Recorrido</h2>
                <p className="text-xs text-slate-500">
                  Mascota vinculada: <strong>{activePet?.name || 'Donny'}</strong> · Estado actual:{' '}
                  <strong>{tripStatus}</strong>
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {!isPetInTrip ? (
                  <button
                    type="button"
                    onClick={() => advanceTripMilestone('RECOGIDA')}
                    className="px-4 py-2 rounded-xl bg-[#16A34A] text-white text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Play className="w-3.5 h-3.5" />
                    Iniciar recorrido (habilita localizador)
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => advanceTripMilestone('ENTREGADO')}
                    className="px-4 py-2 rounded-xl bg-[#1B2A30] text-white text-xs font-extrabold flex items-center gap-1.5"
                  >
                    <Flag className="w-3.5 h-3.5" />
                    Finalizar recorrido
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {TRIP_MILESTONES.filter((m) => m.id !== 'idle').map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => advanceTripMilestone(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                    tripStatus === m.id
                      ? 'bg-[#00BCB4] text-white border-[#00BCB4]'
                      : 'bg-slate-50 text-slate-700 border-slate-200'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-extrabold text-slate-600">Bitácora de notificaciones</div>
              {tripNotifications.length === 0 ? (
                <p className="text-xs text-slate-500">Aún no hay hitos emitidos en este recorrido.</p>
              ) : (
                tripNotifications.map((n) => (
                  <div key={n.id} className="p-3 rounded-2xl bg-[#F4F8F8] text-xs">
                    <span className="font-bold text-[#00BCB4]">{n.stamp}</span> · {n.text}
                  </div>
                ))
              )}
            </div>
          </section>
        )}

        {activeTab === 'admin' && userRole === 'admin' && (
          <section className="bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-xl font-extrabold">Evaluación de Comercios Pioneros</h2>
            {pendingMerchants.length === 0 ? (
              <p className="text-sm text-slate-500">No hay solicitudes pendientes.</p>
            ) : (
              pendingMerchants.map((pend) => (
                <div
                  key={pend.id}
                  className="p-4 rounded-2xl border border-slate-200 flex flex-wrap items-center justify-between gap-3"
                >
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

      {/* Modal Detalle de Servicio (3 fotos + descripción) */}
      {detailService && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="w-full max-w-xl bg-white rounded-3xl p-6 space-y-4 shadow-2xl">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-[#00BCB4]">{detailService.merchantName}</div>
                <h3 className="text-xl font-extrabold">{detailService.name}</h3>
              </div>
              <button type="button" onClick={() => setDetailService(null)}>
                <X className="w-5 h-5" />
              </button>
            </div>

            {detailGallery[activePhotoIdx] && (
              <img
                src={detailGallery[activePhotoIdx]}
                alt={detailService.name}
                className="w-full h-56 object-cover rounded-2xl border border-slate-200"
              />
            )}

            <div className="grid grid-cols-3 gap-2">
              {detailGallery.slice(0, 3).map((src, idx) => (
                <button
                  key={`${detailService.id}-ph-${idx}`}
                  type="button"
                  onClick={() => setActivePhotoIdx(idx)}
                  className={`rounded-xl overflow-hidden border-2 ${
                    activePhotoIdx === idx ? 'border-[#00BCB4]' : 'border-transparent'
                  }`}
                >
                  <img src={src} alt={`Vista ${idx + 1}`} className="w-full h-16 object-cover" />
                  <div className="text-[10px] font-bold bg-slate-100 py-0.5">
                    {idx === 0 ? 'Preview' : `Promo ${idx}`}
                  </div>
                </button>
              ))}
            </div>

            <p className="text-sm text-slate-600">{detailService.description}</p>

            <div className="flex items-center justify-between pt-2 border-t">
              <div className="text-lg font-extrabold text-[#FF4747]">{formatCLP(detailService.price)}</div>
              <button
                type="button"
                onClick={() => {
                  addToCart(
                    {
                      id: detailService.id,
                      name: detailService.name,
                      price: detailService.price,
                      merchant: detailService.merchantName,
                    },
                    detailService.merchantId
                  );
                  setDetailService(null);
                }}
                className="px-5 py-2.5 rounded-2xl bg-[#FF4747] text-white text-xs font-extrabold"
              >
                Agregar al Carrito Único (+1 click ruta)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Carrito Único */}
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
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-slate-200 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-bold">{item.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {item.merchant} · {formatCLP(item.price)}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, -1)}
                      className="p-1 rounded bg-slate-100"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-bold w-5 text-center">{item.qty}</span>
                    <button
                      type="button"
                      onClick={() => updateCartQty(item.id, 1)}
                      className="p-1 rounded bg-slate-100"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
            <div className="border-t pt-4 space-y-2 text-sm">
              <div className="flex justify-between">
                <span>Subtotal</span>
                <span>{formatCLP(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#00BCB4]">
                <span>Descuento pack ({Math.round(discountRate * 100)}%)</span>
                <span>-{formatCLP(discountAmount)}</span>
              </div>
              <div className="flex justify-between font-bold">
                <span>Movilización recorrido completo</span>
                <span className={freeMobilization ? 'text-[#16A34A]' : ''}>
                  {freeMobilization ? 'GRATIS' : formatCLP(mobilizationFee)}
                </span>
              </div>
              <div className="flex justify-between font-extrabold text-base border-t pt-2">
                <span>Total</span>
                <span>{formatCLP(finalTotal)}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Registro de Cliente */}
      {registerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleRegisterSubmit}
            className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold">Crear cuenta de cliente</h3>
              <button type="button" onClick={() => setRegisterModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              required
              value={registerForm.name}
              onChange={(e) => setRegisterForm((f) => ({ ...f, name: e.target.value }))}
              placeholder="Nombre completo"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              type="email"
              value={registerForm.email}
              onChange={(e) => setRegisterForm((f) => ({ ...f, email: e.target.value }))}
              placeholder="Correo electrónico"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <input
              type="password"
              value={registerForm.password}
              onChange={(e) => setRegisterForm((f) => ({ ...f, password: e.target.value }))}
              placeholder="Contraseña"
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
            />
            <button type="submit" className="w-full py-2.5 rounded-xl bg-[#16A34A] text-white text-sm font-extrabold">
              Registrarme y agregar mascotas
            </button>
          </form>
        </div>
      )}

      {/* Portal Pioneros B2B */}
      {pioneerModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handlePioneerSubmit}
            className="w-full max-w-md bg-white rounded-3xl p-6 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold flex items-center gap-2">
                <Building2 className="w-5 h-5 text-[#00BCB4]" />
                Portal Pioneros B2B
              </h3>
              <button type="button" onClick={() => setPioneerModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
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

      {/* Login */}
      {loginModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/40 flex items-center justify-center p-4">
          <form
            onSubmit={handleLoginSubmit}
            className="w-full max-w-sm bg-white rounded-3xl p-6 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold capitalize">Acceso {loginTargetRole}</h3>
              <button type="button" onClick={() => setLoginModalOpen(false)}>
                <X className="w-5 h-5" />
              </button>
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
