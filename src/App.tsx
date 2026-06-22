import { useState, useEffect } from "react";

// ── DATOS INICIALES ──────────────────────────────────────────────────────────
const VIAJES_INICIALES = [
  {
    id: 1, empresaId: "emp1", empresa: "Arcor S.A.", estado: "abierto",
    origen: "Córdoba Capital", destino: "Buenos Aires (CABA)",
    fecha: "2025-06-10", tipoCarga: "Alimentos secos", peso: "8.000 kg",
    presupuesto: 650000, descripcion: "Pallets de galletitas, requiere lona y amarre.",
    postulaciones: [
      { transportistaId: "tr1", nombre: "Carlos Méndez", precio: 590000, contraoferta: true, vehiculo: "Camión Volvo FH 6×2", calificacion: 4.8 },
      { transportistaId: "tr2", nombre: "Roberto Sosa", precio: 620000, contraoferta: false, vehiculo: "Mercedes Actros 2651", calificacion: 4.5 },
    ]
  },
  {
    id: 2, empresaId: "emp1", empresa: "Arcor S.A.", estado: "abierto",
    origen: "Quilmes, Buenos Aires", destino: "Rosario, Santa Fe",
    fecha: "2025-06-12", tipoCarga: "Bebidas / botellas", peso: "12.000 kg",
    presupuesto: 480000, descripcion: "Bebidas en cajas. Requiere carrocería cerrada.",
    postulaciones: []
  },
  {
    id: 3, empresaId: "emp2", empresa: "Molinos Río de la Plata", estado: "abierto",
    origen: "Bahía Blanca, Buenos Aires", destino: "Mendoza Capital",
    fecha: "2025-06-15", tipoCarga: "Harinas y cereales", peso: "20.000 kg",
    presupuesto: 900000, descripcion: "Carga a granel en bolsas de 50kg. Semi o camión de gran porte.",
    postulaciones: [
      { transportistaId: "tr1", nombre: "Carlos Méndez", precio: 850000, contraoferta: true, vehiculo: "Camión Volvo FH 6×2", calificacion: 4.8 },
    ]
  },
  {
    id: 4, empresaId: "emp2", empresa: "Patagonia Norte S.R.L.", estado: "confirmado",
    origen: "Neuquén Capital", destino: "Mar del Plata, Buenos Aires",
    fecha: "2025-06-08", tipoCarga: "Electrodomésticos", peso: "5.500 kg",
    presupuesto: 520000, descripcion: "Electrodomésticos embalados, manipulación cuidadosa.",
    postulaciones: [
      { transportistaId: "tr2", nombre: "Roberto Sosa", precio: 500000, contraoferta: false, vehiculo: "Mercedes Actros 2651", calificacion: 4.5 },
    ]
  },
];

const USUARIOS_INICIALES = [
  { id: "emp1", email: "empresa@arcor.com", password: "123456", rol: "empresa", nombre: "Arcor S.A.", telefono: "011-4234-5678", cuit: "30-50247479-7", ciudad: "Córdoba" },
  { id: "emp2", email: "molinos@test.com", password: "123456", rol: "empresa", nombre: "Molinos Río de la Plata", telefono: "011-4312-8900", cuit: "30-65745391-5", ciudad: "Buenos Aires" },
  { id: "tr1", email: "carlos@transporte.com", password: "123456", rol: "transportista", nombre: "Carlos Méndez", telefono: "351-555-1234", dni: "28.456.789", vehiculo: "Camión Volvo FH 6×2", capacidad: "24.000 kg", patente: "AB123CD", ciudad: "Córdoba", calificacion: 4.8, viajesCompletados: 142 },
  { id: "tr2", email: "roberto@flete.com", password: "123456", rol: "transportista", nombre: "Roberto Sosa", telefono: "341-444-9876", dni: "31.200.567", vehiculo: "Mercedes Actros 2651", capacidad: "18.000 kg", patente: "GH456IJ", ciudad: "Rosario", calificacion: 4.5, viajesCompletados: 87 },
];

const ADMIN_USER = { id: "admin", email: "admin@nexo.com", password: "admin", rol: "admin", nombre: "Panel Admin" };

const fmt = (n) => `$${Number(n).toLocaleString("es-AR")}`;
const uid = () => Math.random().toString(36).slice(2, 9);

// ── ESTILOS ──────────────────────────────────────────────────────────────────
const GlobalStyle = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Syne:wght@400;500;600;700;800&family=DM+Mono:wght@300;400;500&display=swap');
    *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
    :root{
      --bg:#080C14;--bg2:#0D1320;--bg3:#111926;
      --border:#1E2D45;--border2:#243348;
      --accent:#00C2FF;--accent2:#0077FF;
      --green:#00E5A0;--orange:#FF7A35;--red:#FF4560;
      --text:#E8F0FF;--muted:#5A7090;--card:rgba(13,19,32,0.97);
    }
    body{background:var(--bg);color:var(--text);font-family:'Syne',sans-serif;min-height:100vh;}
    ::-webkit-scrollbar{width:4px;}::-webkit-scrollbar-track{background:var(--bg2);}::-webkit-scrollbar-thumb{background:var(--border2);border-radius:2px;}
    .mono{font-family:'DM Mono',monospace;}
    .grid-bg{position:fixed;inset:0;pointer-events:none;z-index:0;background-image:linear-gradient(rgba(0,194,255,0.025) 1px,transparent 1px),linear-gradient(90deg,rgba(0,194,255,0.025) 1px,transparent 1px);background-size:44px 44px;}
    .glow{position:fixed;pointer-events:none;z-index:0;width:700px;height:700px;border-radius:50%;background:radial-gradient(circle,rgba(0,119,255,0.07) 0%,transparent 70%);top:-200px;left:-200px;}
    .glow2{position:fixed;pointer-events:none;z-index:0;width:500px;height:500px;border-radius:50%;background:radial-gradient(circle,rgba(0,229,160,0.045) 0%,transparent 70%);bottom:-100px;right:-100px;}
    input,select,textarea{background:var(--bg3);border:1px solid var(--border2);color:var(--text);font-family:'Syne',sans-serif;font-size:14px;border-radius:8px;padding:10px 14px;width:100%;transition:border-color .2s,box-shadow .2s;outline:none;}
    input:focus,select:focus,textarea:focus{border-color:var(--accent);box-shadow:0 0 0 3px rgba(0,194,255,0.08);}
    textarea{resize:vertical;min-height:80px;}
    select option{background:var(--bg3);}
    label{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;display:block;margin-bottom:6px;}
    .btn{display:inline-flex;align-items:center;gap:8px;padding:10px 20px;border-radius:8px;font-family:'Syne',sans-serif;font-size:14px;font-weight:600;cursor:pointer;border:none;transition:all .2s;white-space:nowrap;}
    .btn-primary{background:linear-gradient(135deg,var(--accent2),var(--accent));color:#fff;box-shadow:0 4px 20px rgba(0,119,255,0.3);}
    .btn-primary:hover{transform:translateY(-1px);box-shadow:0 6px 28px rgba(0,119,255,0.45);}
    .btn-ghost{background:transparent;color:var(--muted);border:1px solid var(--border);}
    .btn-ghost:hover{border-color:var(--accent);color:var(--accent);}
    .btn-green{background:linear-gradient(135deg,#00a572,var(--green));color:#000;font-weight:700;box-shadow:0 4px 16px rgba(0,229,160,0.25);}
    .btn-green:hover{transform:translateY(-1px);box-shadow:0 6px 24px rgba(0,229,160,0.4);}
    .btn-sm{padding:6px 14px;font-size:13px;}
    .btn-full{width:100%;justify-content:center;}
    .card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px;backdrop-filter:blur(12px);}
    .card-accent{border-color:rgba(0,194,255,0.2);box-shadow:0 0 40px rgba(0,194,255,0.04);}
    .badge{display:inline-flex;align-items:center;gap:5px;padding:3px 10px;border-radius:20px;font-size:11px;font-weight:600;text-transform:uppercase;letter-spacing:.06em;}
    .badge-green{background:rgba(0,229,160,0.1);color:var(--green);border:1px solid rgba(0,229,160,0.2);}
    .badge-blue{background:rgba(0,194,255,0.1);color:var(--accent);border:1px solid rgba(0,194,255,0.2);}
    .badge-orange{background:rgba(255,122,53,0.1);color:var(--orange);border:1px solid rgba(255,122,53,0.2);}
    .badge-red{background:rgba(255,69,96,0.1);color:var(--red);border:1px solid rgba(255,69,96,0.2);}
    .stat-value{font-size:26px;font-weight:800;line-height:1;}
    .stat-label{font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;margin-top:4px;}
    .nav{position:sticky;top:0;z-index:100;background:rgba(8,12,20,0.94);backdrop-filter:blur(20px);border-bottom:1px solid var(--border);display:flex;align-items:center;justify-content:space-between;padding:0 28px;height:60px;}
    .nav-logo{font-size:22px;font-weight:800;letter-spacing:-.02em;background:linear-gradient(135deg,var(--accent2),var(--accent));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
    .nav-right{display:flex;align-items:center;gap:12px;}
    .nav-user{font-size:13px;color:var(--muted);}
    .layout{display:flex;min-height:calc(100vh - 60px);}
    .sidebar{width:220px;flex-shrink:0;background:var(--bg2);border-right:1px solid var(--border);padding:20px 12px;display:flex;flex-direction:column;gap:4px;}
    .sidebar-item{display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:8px;font-size:14px;font-weight:500;cursor:pointer;border:none;background:transparent;color:var(--muted);transition:all .15s;text-align:left;width:100%;font-family:'Syne',sans-serif;}
    .sidebar-item:hover{background:var(--bg3);color:var(--text);}
    .sidebar-item.active{background:rgba(0,194,255,0.1);color:var(--accent);}
    .sidebar-icon{font-size:16px;width:20px;text-align:center;}
    .main{flex:1;padding:28px;overflow-y:auto;}
    .viaje-card{background:var(--card);border:1px solid var(--border);border-radius:14px;padding:20px;transition:all .2s;cursor:pointer;}
    .viaje-card:hover{border-color:rgba(0,194,255,0.3);box-shadow:0 4px 24px rgba(0,194,255,0.06);transform:translateY(-1px);}
    .viaje-route{display:flex;align-items:center;gap:10px;font-size:15px;font-weight:700;}
    .route-arrow{color:var(--accent);font-size:18px;}
    .viaje-meta{display:flex;gap:16px;margin-top:10px;flex-wrap:wrap;}
    .viaje-meta-item{font-size:12px;color:var(--muted);display:flex;align-items:center;gap:5px;}
    .viaje-footer{display:flex;justify-content:space-between;align-items:center;margin-top:14px;padding-top:14px;border-top:1px solid var(--border);}
    .presupuesto{font-size:20px;font-weight:800;color:var(--green);}
    .presupuesto small{font-size:11px;color:var(--muted);font-weight:400;display:block;}
    .modal-overlay{position:fixed;inset:0;z-index:200;background:rgba(4,8,16,0.88);backdrop-filter:blur(6px);display:flex;align-items:center;justify-content:center;padding:20px;}
    .modal{background:var(--bg2);border:1px solid var(--border2);border-radius:18px;padding:28px;width:100%;max-width:560px;max-height:90vh;overflow-y:auto;position:relative;}
    .modal-title{font-size:20px;font-weight:800;margin-bottom:20px;}
    .modal-close{position:absolute;top:18px;right:18px;background:var(--bg3);border:1px solid var(--border);color:var(--muted);width:32px;height:32px;border-radius:8px;cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:18px;font-family:'Syne',sans-serif;}
    .modal-close:hover{color:var(--text);}
    .table-wrap{overflow-x:auto;}
    table{width:100%;border-collapse:collapse;font-size:13px;}
    th{padding:10px 14px;text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--muted);border-bottom:1px solid var(--border);}
    td{padding:12px 14px;border-bottom:1px solid rgba(30,45,69,0.5);}
    tr:last-child td{border-bottom:none;}
    tr:hover td{background:rgba(255,255,255,0.01);}
    .stars{color:#FFB800;font-size:12px;letter-spacing:1px;}
    .toast{position:fixed;bottom:28px;right:28px;z-index:999;background:var(--bg2);border:1px solid var(--green);color:var(--green);padding:12px 20px;border-radius:10px;font-size:14px;font-weight:600;box-shadow:0 8px 32px rgba(0,229,160,0.2);animation:slideIn .3s ease;}
    @keyframes slideIn{from{transform:translateX(80px);opacity:0;}to{transform:translateX(0);opacity:1;}}
    .hero{min-height:100vh;display:flex;align-items:center;justify-content:center;text-align:center;padding:40px 20px;position:relative;z-index:1;}
    .hero-tag{display:inline-block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:.15em;color:var(--accent);border:1px solid rgba(0,194,255,0.3);padding:5px 16px;border-radius:20px;margin-bottom:24px;background:rgba(0,194,255,0.06);}
    .hero-title{font-size:clamp(42px,7vw,84px);font-weight:800;line-height:1.0;letter-spacing:-.03em;margin-bottom:20px;}
    .hero-title span{background:linear-gradient(135deg,var(--accent2),var(--accent),var(--green));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
    .hero-sub{font-size:clamp(15px,2vw,18px);color:var(--muted);max-width:540px;margin:0 auto 36px;line-height:1.7;}
    .hero-cta{display:flex;gap:12px;justify-content:center;flex-wrap:wrap;}
    .hero-stats{display:flex;gap:0;justify-content:center;margin-top:60px;flex-wrap:wrap;border:1px solid var(--border);border-radius:14px;background:var(--card);overflow:hidden;}
    .hero-stat{padding:20px 32px;text-align:center;flex:1;min-width:120px;}
    .hero-stat+.hero-stat{border-left:1px solid var(--border);}
    .hero-stat-val{font-size:28px;font-weight:800;background:linear-gradient(135deg,var(--accent),var(--green));-webkit-background-clip:text;-webkit-text-fill-color:transparent;}
    .hero-stat-lbl{font-size:11px;color:var(--muted);margin-top:4px;text-transform:uppercase;letter-spacing:.06em;}
    .auth-wrap{min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px;position:relative;z-index:1;}
    .auth-card{width:100%;max-width:440px;}
    .role-select{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px;}
    .role-btn{padding:14px;border-radius:10px;border:2px solid var(--border);background:var(--bg3);cursor:pointer;text-align:center;transition:all .2s;}
    .role-btn.active{border-color:var(--accent);background:rgba(0,194,255,0.08);}
    .role-btn-icon{font-size:24px;display:block;margin-bottom:6px;}
    .role-btn-label{font-size:13px;font-weight:600;color:var(--text);}
    .role-btn-sub{font-size:11px;color:var(--muted);margin-top:2px;}
    .form-grid{display:grid;grid-template-columns:1fr 1fr;gap:14px;}
    .form-grid .full{grid-column:1/-1;}
    .form-group{display:flex;flex-direction:column;}
    .section-title{font-size:19px;font-weight:800;margin-bottom:18px;display:flex;align-items:center;gap:10px;}
    .section-title span{font-size:12px;font-weight:500;color:var(--muted);}
    .empty{text-align:center;padding:48px 20px;color:var(--muted);}
    .empty-icon{font-size:40px;margin-bottom:12px;}
    .grid-2{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:16px;}
    .grid-3{display:grid;grid-template-columns:repeat(auto-fill,minmax(190px,1fr));gap:14px;}
    .grid-stats{display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:14px;}
    .flex-between{display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:12px;}
    .gap-2{display:flex;gap:8px;flex-wrap:wrap;align-items:center;}
    .mt-1{margin-top:8px;}.mt-2{margin-top:16px;}.mt-3{margin-top:24px;}
    .mb-1{margin-bottom:8px;}.mb-2{margin-bottom:16px;}.mb-3{margin-bottom:24px;}
    .text-muted{color:var(--muted);font-size:13px;}
    .text-accent{color:var(--accent);}
    .text-green{color:var(--green);}
    .fw-700{font-weight:700;}
    .error-msg{color:var(--red);font-size:13px;margin-bottom:12px;padding:8px 12px;background:rgba(255,69,96,0.08);border:1px solid rgba(255,69,96,0.2);border-radius:8px;}
    @media(max-width:640px){.form-grid{grid-template-columns:1fr;}.sidebar{display:none;}.main{padding:16px;}.hero-stats{flex-direction:column;}.hero-stat+.hero-stat{border-left:none;border-top:1px solid var(--border);}}
  `}</style>
);

// ── COMPONENTES BASE ─────────────────────────────────────────────────────────
const Toast = ({ msg, onClose }) => {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  return <div className="toast">✓ {msg}</div>;
};

const Stars = ({ n = 0 }) => (
  <span className="stars">{"★".repeat(Math.floor(n))}{"☆".repeat(5 - Math.floor(n))}</span>
);

const estadoBadge = (e) => {
  const map = { abierto: "badge-green", confirmado: "badge-blue", completado: "badge-orange", cancelado: "badge-red" };
  const labels = { abierto: "Abierto", confirmado: "Confirmado", completado: "Completado", cancelado: "Cancelado" };
  return <span className={`badge ${map[e] || "badge-blue"}`}>{labels[e] || e}</span>;
};

// ── MODAL PUBLICAR VIAJE ─────────────────────────────────────────────────────
const ModalPublicarViaje = ({ user, onClose, onPublicar }) => {
  const [form, setForm] = useState({ origen: "", destino: "", fecha: "", tipoCarga: "", peso: "", presupuesto: "", descripcion: "" });
  const [err, setErr] = useState("");
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  const submit = () => {
    if (!form.origen || !form.destino || !form.fecha || !form.tipoCarga || !form.peso || !form.presupuesto) {
      return setErr("Completá todos los campos obligatorios.");
    }
    onPublicar({ ...form, id: uid(), empresaId: user.id, empresa: user.nombre, estado: "abierto", presupuesto: Number(String(form.presupuesto).replace(/\D/g, "")), postulaciones: [] });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-title">📦 Publicar nuevo viaje</div>
        {err && <div className="error-msg">{err}</div>}
        <div className="form-grid">
          <div className="form-group"><label>Origen *</label><input placeholder="Ej: Córdoba Capital" value={form.origen} onChange={e => { set("origen", e.target.value); setErr(""); }} /></div>
          <div className="form-group"><label>Destino *</label><input placeholder="Ej: Buenos Aires (CABA)" value={form.destino} onChange={e => { set("destino", e.target.value); setErr(""); }} /></div>
          <div className="form-group"><label>Fecha de viaje *</label><input type="date" value={form.fecha} onChange={e => set("fecha", e.target.value)} /></div>
          <div className="form-group">
            <label>Tipo de carga *</label>
            <select value={form.tipoCarga} onChange={e => set("tipoCarga", e.target.value)}>
              <option value="">Seleccioná...</option>
              {["Alimentos secos","Bebidas / botellas","Materiales de construcción","Electrodomésticos","Ropa y textiles","Maquinaria","Productos refrigerados","Harinas y cereales","Productos químicos","General / palletizado","Otro"].map(t => <option key={t}>{t}</option>)}
            </select>
          </div>
          <div className="form-group"><label>Peso estimado *</label><input placeholder="Ej: 8000 kg" value={form.peso} onChange={e => set("peso", e.target.value)} /></div>
          <div className="form-group"><label>Presupuesto máximo (ARS) *</label><input type="number" placeholder="Ej: 650000" value={form.presupuesto} onChange={e => set("presupuesto", e.target.value)} /></div>
          <div className="form-group full"><label>Descripción adicional</label><textarea placeholder="Condiciones de la carga, tipo de vehículo requerido, detalles de entrega..." value={form.descripcion} onChange={e => set("descripcion", e.target.value)} /></div>
        </div>
        <div className="gap-2 mt-3">
          <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancelar</button>
          <button className="btn btn-primary" onClick={submit}>Publicar viaje →</button>
        </div>
      </div>
    </div>
  );
};

// ── MODAL POSTULARSE ─────────────────────────────────────────────────────────
const ModalPostular = ({ viaje, user, onClose, onPostular }) => {
  const [precio, setPrecio] = useState("");
  const [mensaje, setMensaje] = useState("");
  const yaPost = viaje.postulaciones.some(p => p.transportistaId === user.id);
  const esContraoferta = precio && Number(precio) < viaje.presupuesto;

  const submit = () => {
    if (!precio) return;
    onPostular(viaje.id, { transportistaId: user.id, nombre: user.nombre, precio: Number(precio), contraoferta: !!esContraoferta, vehiculo: user.vehiculo, calificacion: user.calificacion, mensaje });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <button className="modal-close" onClick={onClose}>×</button>
        <div className="modal-title">🚛 Postularse al viaje</div>
        <div className="card mb-3" style={{ background: "var(--bg3)", borderColor: "var(--border2)" }}>
          <div className="viaje-route"><span>{viaje.origen}</span><span className="route-arrow">→</span><span>{viaje.destino}</span></div>
          <div className="viaje-meta">
            <span className="viaje-meta-item">📅 {viaje.fecha}</span>
            <span className="viaje-meta-item">📦 {viaje.tipoCarga}</span>
            <span className="viaje-meta-item">⚖️ {viaje.peso}</span>
          </div>
          <div className="mt-2" style={{ fontWeight: 800, color: "var(--green)", fontSize: 18 }}>
            Presupuesto máximo: {fmt(viaje.presupuesto)}
          </div>
        </div>

        {yaPost ? (
          <div style={{ textAlign: "center", padding: "20px", color: "var(--green)", fontWeight: 700 }}>
            ✓ Ya enviaste tu postulación a este viaje
          </div>
        ) : (
          <>
            <div className="card mb-3" style={{ background: "var(--bg3)", borderColor: "var(--border2)", padding: 14 }}>
              <div style={{ fontSize: 11, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 8 }}>Tu perfil que verá la empresa</div>
              <div style={{ fontWeight: 700 }}>{user.nombre}</div>
              <div className="text-muted">{user.vehiculo} · Cap. {user.capacidad}</div>
              <div className="gap-2 mt-1">
                <Stars n={user.calificacion} />
                <span className="mono text-accent" style={{ fontSize: 12 }}>{user.calificacion}</span>
                <span className="text-muted">· {user.viajesCompletados} viajes completados</span>
              </div>
            </div>
            <div className="form-group mb-2">
              <label>Tu precio ofrecido (ARS) *</label>
              <input type="number" placeholder={`Hasta ${viaje.presupuesto}`} value={precio} onChange={e => setPrecio(e.target.value)} />
              {esContraoferta && <div style={{ fontSize: 12, color: "var(--green)", marginTop: 4 }}>✓ Tu precio está por debajo del presupuesto máximo</div>}
              {precio && Number(precio) > viaje.presupuesto && <div style={{ fontSize: 12, color: "var(--orange)", marginTop: 4 }}>⚠ Tu precio supera el presupuesto máximo de la empresa</div>}
            </div>
            <div className="form-group mb-3">
              <label>Mensaje para la empresa (opcional)</label>
              <textarea placeholder="Presentate, contá sobre tu vehículo o experiencia en la ruta..." value={mensaje} onChange={e => setMensaje(e.target.value)} />
            </div>
            <div className="gap-2">
              <button className="btn btn-ghost btn-sm" onClick={onClose}>Cancelar</button>
              <button className="btn btn-green" onClick={submit} disabled={!precio}>Enviar postulación →</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── MODAL DETALLE VIAJE ──────────────────────────────────────────────────────
const ModalDetalleViaje = ({ viaje, onClose, onConfirmar }) => (
  <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
    <div className="modal" style={{ maxWidth: 620 }}>
      <button className="modal-close" onClick={onClose}>×</button>
      <div className="modal-title">📋 Detalle del viaje</div>
      <div className="card mb-3" style={{ background: "var(--bg3)", borderColor: "var(--border2)" }}>
        <div className="flex-between mb-1">
          {estadoBadge(viaje.estado)}
          <span className="text-muted mono" style={{ fontSize: 11 }}>{viaje.empresa}</span>
        </div>
        <div className="viaje-route" style={{ fontSize: 17 }}>
          <span>{viaje.origen}</span><span className="route-arrow">→</span><span>{viaje.destino}</span>
        </div>
        <div className="viaje-meta mt-1">
          <span className="viaje-meta-item">📅 {viaje.fecha}</span>
          <span className="viaje-meta-item">📦 {viaje.tipoCarga}</span>
          <span className="viaje-meta-item">⚖️ {viaje.peso}</span>
        </div>
        <div style={{ fontWeight: 800, color: "var(--green)", fontSize: 20, marginTop: 10 }}>Presupuesto máximo: {fmt(viaje.presupuesto)}</div>
        {viaje.descripcion && <div className="text-muted mt-1" style={{ fontSize: 13 }}>{viaje.descripcion}</div>}
      </div>

      <div className="flex-between mb-2">
        <div style={{ fontWeight: 700 }}>Postulaciones recibidas</div>
        <span className="badge badge-blue">{viaje.postulaciones.length}</span>
      </div>

      {viaje.postulaciones.length === 0 ? (
        <div className="empty"><div className="empty-icon">⏳</div>Aún no hay postulaciones para este viaje</div>
      ) : viaje.postulaciones.map((p, i) => (
        <div key={i} className="card mb-2" style={{ background: "var(--bg3)", borderColor: "var(--border2)" }}>
          <div className="flex-between">
            <div>
              <div style={{ fontWeight: 700, fontSize: 15 }}>{p.nombre}</div>
              <div className="text-muted" style={{ fontSize: 12 }}>{p.vehiculo}</div>
              <div className="gap-2 mt-1">
                <Stars n={p.calificacion} />
                <span className="mono text-accent" style={{ fontSize: 12 }}>{p.calificacion}</span>
              </div>
              {p.mensaje && <div className="text-muted mt-1" style={{ fontSize: 12, fontStyle: "italic" }}>"{p.mensaje}"</div>}
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontWeight: 800, fontSize: 22, color: p.contraoferta ? "var(--green)" : "var(--text)" }}>{fmt(p.precio)}</div>
              {p.contraoferta && <span className="badge badge-green" style={{ fontSize: 10 }}>Contraoferta</span>}
              {!p.contraoferta && <span className="badge badge-blue" style={{ fontSize: 10 }}>Precio aceptado</span>}
            </div>
          </div>
          {viaje.estado === "abierto" && (
            <div className="mt-2">
              <button className="btn btn-green btn-sm" onClick={() => { onConfirmar(viaje.id, p); onClose(); }}>
                ✓ Confirmar este transportista
              </button>
            </div>
          )}
        </div>
      ))}
      <button className="btn btn-ghost btn-sm mt-2" onClick={onClose}>Cerrar</button>
    </div>
  </div>
);

// ── DASHBOARD EMPRESA ────────────────────────────────────────────────────────
const DashboardEmpresa = ({ user, viajes, onPublicar, onConfirmar }) => {
  const [modalPublicar, setModalPublicar] = useState(false);
  const [viajeDetalle, setViajeDetalle] = useState(null);
  const misViajes = viajes.filter(v => v.empresaId === user.id);
  const abiertos = misViajes.filter(v => v.estado === "abierto");
  const confirmados = misViajes.filter(v => v.estado === "confirmado");
  const totalPost = misViajes.reduce((a, v) => a + v.postulaciones.length, 0);
  const viajeActual = viajeDetalle ? viajes.find(v => v.id === viajeDetalle.id) || viajeDetalle : null;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".12em", padding: "4px 14px 12px" }}>Empresa</div>
        {[["📦","Mis viajes"],["➕","Publicar viaje"]].map(([icon, label], i) => (
          <button key={label} className={`sidebar-item ${i === 0 ? "active" : ""}`} onClick={() => i === 1 && setModalPublicar(true)}>
            <span className="sidebar-icon">{icon}</span>{label}
          </button>
        ))}
        <div style={{ marginTop: "auto" }}>
          <div className="card" style={{ padding: 14, fontSize: 12, borderColor: "var(--border2)" }}>
            <div style={{ color: "var(--muted)", fontSize: 10, textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 6 }}>Mi empresa</div>
            <div style={{ fontWeight: 700 }}>{user.nombre}</div>
            <div className="text-muted">{user.ciudad || ""}</div>
            {user.cuit && <div className="mono" style={{ fontSize: 11, color: "var(--muted)", marginTop: 2 }}>CUIT: {user.cuit}</div>}
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="grid-stats mb-3">
          {[["📦", misViajes.length, "Viajes publicados", "var(--accent)"],
            ["🟢", abiertos.length, "Viajes abiertos", "var(--green)"],
            ["✅", confirmados.length, "Confirmados", "var(--orange)"],
            ["📬", totalPost, "Postulaciones recibidas", "var(--accent)"],
          ].map(([icon, val, lbl, color]) => (
            <div key={lbl} className="card">
              <div style={{ fontSize: 18, marginBottom: 8 }}>{icon}</div>
              <div className="stat-value" style={{ color }}>{val}</div>
              <div className="stat-label">{lbl}</div>
            </div>
          ))}
        </div>

        <div className="flex-between mb-3">
          <div className="section-title" style={{ marginBottom: 0 }}>Mis viajes publicados <span>{misViajes.length} total</span></div>
          <button className="btn btn-primary btn-sm" onClick={() => setModalPublicar(true)}>+ Publicar viaje</button>
        </div>

        {misViajes.length === 0 ? (
          <div className="empty card">
            <div className="empty-icon">📭</div>
            <div style={{ fontWeight: 700, marginBottom: 8 }}>Todavía no publicaste ningún viaje</div>
            <div className="text-muted mb-2">Publicá tu primer viaje y recibí postulaciones de transportistas verificados</div>
            <button className="btn btn-primary btn-sm" onClick={() => setModalPublicar(true)}>Publicar mi primer viaje</button>
          </div>
        ) : (
          <div className="grid-2">
            {misViajes.map(v => (
              <div key={v.id} className="viaje-card" onClick={() => setViajeDetalle(v)}>
                <div className="flex-between mb-2">
                  {estadoBadge(v.estado)}
                  <span className="badge badge-blue mono" style={{ fontSize: 10 }}>{v.postulaciones.length} postulaciones</span>
                </div>
                <div className="viaje-route"><span>{v.origen}</span><span className="route-arrow">→</span><span>{v.destino}</span></div>
                <div className="viaje-meta">
                  <span className="viaje-meta-item">📅 {v.fecha}</span>
                  <span className="viaje-meta-item">📦 {v.tipoCarga}</span>
                  <span className="viaje-meta-item">⚖️ {v.peso}</span>
                </div>
                {v.descripcion && <div className="text-muted mt-1" style={{ fontSize: 12 }}>{v.descripcion}</div>}
                <div className="viaje-footer">
                  <div className="presupuesto">{fmt(v.presupuesto)}<small>Presupuesto máximo</small></div>
                  <button className="btn btn-ghost btn-sm">Ver detalle →</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      {modalPublicar && <ModalPublicarViaje user={user} onClose={() => setModalPublicar(false)} onPublicar={onPublicar} />}
      {viajeActual && <ModalDetalleViaje viaje={viajeActual} onClose={() => setViajeDetalle(null)} onConfirmar={onConfirmar} />}
    </div>
  );
};

// ── DASHBOARD TRANSPORTISTA ──────────────────────────────────────────────────
const DashboardTransportista = ({ user, viajes, onPostular }) => {
  const [filtroTipo, setFiltroTipo] = useState("");
  const [filtroOrigen, setFiltroOrigen] = useState("");
  const [modalViaje, setModalViaje] = useState(null);

  const viajesAbiertos = viajes.filter(v => v.estado === "abierto");
  const filtrados = viajesAbiertos.filter(v =>
    (!filtroTipo || v.tipoCarga === filtroTipo) &&
    (!filtroOrigen || v.origen.toLowerCase().includes(filtroOrigen.toLowerCase()))
  );
  const misPost = viajes.filter(v => v.postulaciones.some(p => p.transportistaId === user.id));
  const tipos = [...new Set(viajesAbiertos.map(v => v.tipoCarga))];
  const viajeActual = modalViaje ? viajes.find(v => v.id === modalViaje.id) || modalViaje : null;

  return (
    <div className="layout">
      <aside className="sidebar">
        <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".12em", padding: "4px 14px 12px" }}>Transportista</div>
        {[["🗂️","Viajes disponibles"],["📬","Mis postulaciones"]].map(([icon, label]) => (
          <button key={label} className={`sidebar-item ${label === "Viajes disponibles" ? "active" : ""}`}>
            <span className="sidebar-icon">{icon}</span>{label}
          </button>
        ))}
        <div style={{ marginTop: "auto" }}>
          <div className="card" style={{ padding: 14, borderColor: "var(--border2)" }}>
            <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".08em", marginBottom: 8 }}>Mi vehículo</div>
            <div style={{ fontWeight: 700, fontSize: 13 }}>{user.vehiculo || "Sin vehículo cargado"}</div>
            {user.capacidad && <div className="text-muted" style={{ fontSize: 12 }}>Cap. {user.capacidad}</div>}
            <div className="gap-2 mt-2" style={{ flexWrap: "wrap" }}>
              <Stars n={user.calificacion || 0} />
              <span className="mono text-accent" style={{ fontSize: 12 }}>{user.calificacion || "—"}</span>
            </div>
            <div className="text-muted mt-1" style={{ fontSize: 12 }}>{user.viajesCompletados || 0} viajes completados</div>
          </div>
        </div>
      </aside>

      <main className="main">
        <div className="grid-stats mb-3">
          {[["🗂️", viajesAbiertos.length, "Viajes disponibles", "var(--accent)"],
            ["📬", misPost.length, "Mis postulaciones", "var(--green)"],
            ["⭐", user.calificacion || "—", "Mi calificación", "var(--orange)"],
          ].map(([icon, val, lbl, color]) => (
            <div key={lbl} className="card">
              <div style={{ fontSize: 18, marginBottom: 8 }}>{icon}</div>
              <div className="stat-value" style={{ color }}>{val}</div>
              <div className="stat-label">{lbl}</div>
            </div>
          ))}
        </div>

        <div className="card mb-3" style={{ padding: 14 }}>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "flex-end" }}>
            <div className="form-group" style={{ flex: 1, minWidth: 160 }}>
              <label>Tipo de carga</label>
              <select value={filtroTipo} onChange={e => setFiltroTipo(e.target.value)}>
                <option value="">Todos los tipos</option>
                {tipos.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div className="form-group" style={{ flex: 1, minWidth: 160 }}>
              <label>Ciudad de origen</label>
              <input placeholder="Buscar..." value={filtroOrigen} onChange={e => setFiltroOrigen(e.target.value)} />
            </div>
            {(filtroTipo || filtroOrigen) && (
              <button className="btn btn-ghost btn-sm" onClick={() => { setFiltroTipo(""); setFiltroOrigen(""); }}>Limpiar filtros</button>
            )}
          </div>
        </div>

        <div className="flex-between mb-2">
          <div className="section-title" style={{ marginBottom: 0 }}>Viajes disponibles <span>{filtrados.length} encontrados</span></div>
        </div>

        {filtrados.length === 0 ? (
          <div className="empty card"><div className="empty-icon">🔍</div>No hay viajes que coincidan con tu búsqueda</div>
        ) : (
          <div className="grid-2">
            {filtrados.map(v => {
              const yaPost = v.postulaciones.some(p => p.transportistaId === user.id);
              return (
                <div key={v.id} className="viaje-card">
                  <div className="flex-between mb-2">
                    <span className="text-muted" style={{ fontSize: 12, fontWeight: 600 }}>{v.empresa}</span>
                    {yaPost && <span className="badge badge-green" style={{ fontSize: 10 }}>✓ Postulado</span>}
                  </div>
                  <div className="viaje-route"><span>{v.origen}</span><span className="route-arrow">→</span><span>{v.destino}</span></div>
                  <div className="viaje-meta">
                    <span className="viaje-meta-item">📅 {v.fecha}</span>
                    <span className="viaje-meta-item">📦 {v.tipoCarga}</span>
                    <span className="viaje-meta-item">⚖️ {v.peso}</span>
                  </div>
                  {v.descripcion && <div className="text-muted mt-1" style={{ fontSize: 12 }}>{v.descripcion}</div>}
                  <div className="viaje-footer">
                    <div className="presupuesto">{fmt(v.presupuesto)}<small>Presupuesto máximo</small></div>
                    <button className={`btn btn-sm ${yaPost ? "btn-ghost" : "btn-green"}`} onClick={() => setModalViaje(v)}>
                      {yaPost ? "Ver mi postulación" : "Postularme →"}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {viajeActual && <ModalPostular viaje={viajeActual} user={user} onClose={() => setModalViaje(null)} onPostular={onPostular} />}
    </div>
  );
};

// ── PANEL ADMIN ──────────────────────────────────────────────────────────────
const PanelAdmin = ({ viajes, usuarios }) => {
  const [tab, setTab] = useState("viajes");
  const empresas = usuarios.filter(u => u.rol === "empresa");
  const transportistas = usuarios.filter(u => u.rol === "transportista");
  const totalPost = viajes.reduce((a, v) => a + v.postulaciones.length, 0);

  return (
    <div className="layout">
      <aside className="sidebar">
        <div style={{ fontSize: 10, color: "var(--muted)", textTransform: "uppercase", letterSpacing: ".12em", padding: "4px 14px 12px" }}>Administración</div>
        {[["📦","viajes","Viajes"],["🏢","empresas","Empresas"],["🚛","transportistas","Transportistas"]].map(([icon, id, label]) => (
          <button key={id} className={`sidebar-item ${tab === id ? "active" : ""}`} onClick={() => setTab(id)}>
            <span className="sidebar-icon">{icon}</span>{label}
          </button>
        ))}
      </aside>

      <main className="main">
        <div className="grid-stats mb-3">
          {[["📦", viajes.length, "Total viajes", "var(--accent)"],
            ["🏢", empresas.length, "Empresas", "var(--green)"],
            ["🚛", transportistas.length, "Transportistas", "var(--orange)"],
            ["📬", totalPost, "Postulaciones", "var(--accent)"],
            ["✅", viajes.filter(v=>v.estado==="confirmado").length, "Confirmados", "var(--green)"],
            ["🟢", viajes.filter(v=>v.estado==="abierto").length, "Abiertos", "var(--orange)"],
          ].map(([icon, val, lbl, color]) => (
            <div key={lbl} className="card">
              <div style={{ fontSize: 16, marginBottom: 6 }}>{icon}</div>
              <div className="stat-value" style={{ color, fontSize: 22 }}>{val}</div>
              <div className="stat-label">{lbl}</div>
            </div>
          ))}
        </div>

        {tab === "viajes" && (
          <>
            <div className="section-title">Todos los viajes <span>{viajes.length} registros</span></div>
            <div className="card"><div className="table-wrap">
              <table>
                <thead><tr><th>Empresa</th><th>Ruta</th><th>Carga / Peso</th><th>Fecha</th><th>Presupuesto</th><th>Estado</th><th>Post.</th></tr></thead>
                <tbody>
                  {viajes.map(v => (
                    <tr key={v.id}>
                      <td style={{ fontWeight: 600 }}>{v.empresa}</td>
                      <td><span className="mono" style={{ fontSize: 12 }}>{v.origen} → {v.destino}</span></td>
                      <td>{v.tipoCarga}<br/><span className="text-muted" style={{ fontSize: 11 }}>{v.peso}</span></td>
                      <td className="mono" style={{ fontSize: 12 }}>{v.fecha}</td>
                      <td style={{ fontWeight: 700, color: "var(--green)" }}>{fmt(v.presupuesto)}</td>
                      <td>{estadoBadge(v.estado)}</td>
                      <td><span className="badge badge-blue">{v.postulaciones.length}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div></div>
          </>
        )}

        {tab === "empresas" && (
          <>
            <div className="section-title">Empresas registradas <span>{empresas.length} registros</span></div>
            <div className="card"><div className="table-wrap">
              <table>
                <thead><tr><th>Empresa</th><th>Email</th><th>CUIT</th><th>Ciudad</th><th>Viajes publicados</th></tr></thead>
                <tbody>
                  {empresas.map(e => (
                    <tr key={e.id}>
                      <td style={{ fontWeight: 700 }}>{e.nombre}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{e.email}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{e.cuit || "—"}</td>
                      <td>{e.ciudad || "—"}</td>
                      <td><span className="badge badge-blue">{viajes.filter(v=>v.empresaId===e.id).length}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div></div>
          </>
        )}

        {tab === "transportistas" && (
          <>
            <div className="section-title">Transportistas registrados <span>{transportistas.length} registros</span></div>
            <div className="card"><div className="table-wrap">
              <table>
                <thead><tr><th>Nombre</th><th>Email</th><th>Vehículo</th><th>Capacidad</th><th>Ciudad</th><th>Calificación</th><th>Viajes</th></tr></thead>
                <tbody>
                  {transportistas.map(t => (
                    <tr key={t.id}>
                      <td style={{ fontWeight: 700 }}>{t.nombre}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{t.email}</td>
                      <td>{t.vehiculo || "—"}</td>
                      <td className="mono" style={{ fontSize: 12 }}>{t.capacidad || "—"}</td>
                      <td>{t.ciudad || "—"}</td>
                      <td><Stars n={t.calificacion || 0} /> <span className="mono text-accent" style={{ fontSize: 12 }}>{t.calificacion || "—"}</span></td>
                      <td><span className="badge badge-green">{t.viajesCompletados || 0}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div></div>
          </>
        )}
      </main>
    </div>
  );
};

// ── AUTH ─────────────────────────────────────────────────────────────────────
const Auth = ({ modo: modoInicial, usuarios, onLogin, onRegistro }) => {
  const [modo, setModo] = useState(modoInicial || "login");
  const [rol, setRol] = useState("empresa");
  const [form, setForm] = useState({ email: "", password: "", nombre: "", vehiculo: "", capacidad: "", cuit: "", ciudad: "" });
  const [error, setError] = useState("");
  const set = (k, v) => { setForm(p => ({ ...p, [k]: v })); setError(""); };

  const handleLogin = () => {
    if (form.email === ADMIN_USER.email && form.password === ADMIN_USER.password) return onLogin(ADMIN_USER);
    const u = usuarios.find(u => u.email === form.email && u.password === form.password);
    if (!u) return setError("Email o contraseña incorrectos.");
    onLogin(u);
  };

  const handleRegistro = () => {
    if (!form.email || !form.password || !form.nombre) return setError("Completá nombre, email y contraseña.");
    if (form.password.length < 6) return setError("La contraseña debe tener al menos 6 caracteres.");
    if (usuarios.find(u => u.email === form.email)) return setError("Ya existe una cuenta con ese email.");
    const nuevo = { id: uid(), email: form.email, password: form.password, rol, nombre: form.nombre, ciudad: form.ciudad, cuit: form.cuit, vehiculo: form.vehiculo, capacidad: form.capacidad, calificacion: 5.0, viajesCompletados: 0 };
    onRegistro(nuevo);
    onLogin(nuevo);
  };

  const demoUsers = [
    { email: "empresa@arcor.com", pass: "123456", label: "Empresa (Arcor)" },
    { email: "carlos@transporte.com", pass: "123456", label: "Transportista (Carlos)" },
    { email: "admin@nexo.com", pass: "admin", label: "Panel Admin" },
  ];

  return (
    <div className="auth-wrap">
      <div className="auth-card card card-accent">
        <div style={{ textAlign: "center", marginBottom: 24 }}>
          <div style={{ fontSize: 38, fontWeight: 800, background: "linear-gradient(135deg,var(--accent2),var(--accent))", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent", letterSpacing: "-.02em" }}>NEXO</div>
          <div style={{ fontSize: 12, color: "var(--muted)", marginTop: 2 }}>Empresas y transportistas. Sin intermediarios.</div>
        </div>

        {modo === "login" ? (
          <>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Ingresá a tu cuenta</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 24 }}>Accedé a tu dashboard</div>
            {error && <div className="error-msg">{error}</div>}
            <div className="form-group mb-2"><label>Email</label><input type="email" placeholder="tu@email.com" value={form.email} onChange={e => set("email", e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} /></div>
            <div className="form-group mb-3"><label>Contraseña</label><input type="password" placeholder="••••••••" value={form.password} onChange={e => set("password", e.target.value)} onKeyDown={e => e.key === "Enter" && handleLogin()} /></div>
            <button className="btn btn-primary btn-full" onClick={handleLogin}>Ingresar →</button>
            <div className="card mt-3" style={{ background: "var(--bg3)", borderColor: "var(--border2)", padding: 14 }}>
              <div style={{ fontSize: 10, color: "var(--muted)", marginBottom: 10, textTransform: "uppercase", letterSpacing: ".1em" }}>Cuentas de demo — usá estas para explorar</div>
              {demoUsers.map(({ email, pass, label }) => (
                <div key={email} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                  <div>
                    <span className="mono" style={{ fontSize: 11, color: "var(--text)" }}>{email}</span>
                    <span style={{ fontSize: 10, color: "var(--muted)", marginLeft: 6 }}>· {label}</span>
                  </div>
                  <button className="btn btn-ghost" style={{ fontSize: 11, padding: "3px 10px" }} onClick={() => setForm(p => ({ ...p, email, password: pass }))}>Usar</button>
                </div>
              ))}
            </div>
            <div style={{ textAlign: "center", marginTop: 20, fontSize: 13, color: "var(--muted)" }}>
              ¿No tenés cuenta? <button style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 600 }} onClick={() => { setModo("registro"); setError(""); }}>Registrate gratis</button>
            </div>
          </>
        ) : (
          <>
            <div style={{ fontSize: 22, fontWeight: 800, marginBottom: 4 }}>Crear cuenta gratis</div>
            <div style={{ fontSize: 13, color: "var(--muted)", marginBottom: 20 }}>¿Cómo vas a usar Nexo?</div>
            <div className="role-select">
              {[["empresa","🏢","Soy empresa","Publico viajes de carga"],["transportista","🚛","Soy transportista","Busco cargas para mi vehículo"]].map(([r, icon, label, sub]) => (
                <div key={r} className={`role-btn ${rol === r ? "active" : ""}`} onClick={() => setRol(r)}>
                  <span className="role-btn-icon">{icon}</span>
                  <div className="role-btn-label">{label}</div>
                  <div className="role-btn-sub">{sub}</div>
                </div>
              ))}
            </div>
            {error && <div className="error-msg">{error}</div>}
            <div className="form-grid">
              <div className="form-group full"><label>{rol === "empresa" ? "Nombre de la empresa" : "Nombre completo"} *</label><input placeholder={rol === "empresa" ? "Ej: Arcor S.A." : "Ej: Carlos Méndez"} value={form.nombre} onChange={e => set("nombre", e.target.value)} /></div>
              <div className="form-group"><label>Email *</label><input type="email" placeholder="tu@email.com" value={form.email} onChange={e => set("email", e.target.value)} /></div>
              <div className="form-group"><label>Contraseña *</label><input type="password" placeholder="Mínimo 6 caracteres" value={form.password} onChange={e => set("password", e.target.value)} /></div>
              <div className="form-group"><label>Ciudad</label><input placeholder="Ej: Córdoba" value={form.ciudad} onChange={e => set("ciudad", e.target.value)} /></div>
              {rol === "empresa" && <div className="form-group"><label>CUIT</label><input placeholder="30-00000000-0" value={form.cuit} onChange={e => set("cuit", e.target.value)} /></div>}
              {rol === "transportista" && <>
                <div className="form-group full"><label>Tipo de vehículo</label><input placeholder="Ej: Camión Volvo FH 6×2" value={form.vehiculo} onChange={e => set("vehiculo", e.target.value)} /></div>
                <div className="form-group"><label>Capacidad de carga</label><input placeholder="Ej: 20.000 kg" value={form.capacidad} onChange={e => set("capacidad", e.target.value)} /></div>
              </>}
            </div>
            <button className="btn btn-primary btn-full mt-3" onClick={handleRegistro}>Crear cuenta →</button>
            <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: "var(--muted)" }}>
              ¿Ya tenés cuenta? <button style={{ background: "none", border: "none", color: "var(--accent)", cursor: "pointer", fontFamily: "'Syne',sans-serif", fontSize: 13, fontWeight: 600 }} onClick={() => { setModo("login"); setError(""); }}>Ingresá</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

// ── LANDING ──────────────────────────────────────────────────────────────────
const Landing = ({ onEntrar }) => (
  <div className="hero">
    <div style={{ maxWidth: 720 }}>
      <div className="hero-tag">🚛 Plataforma B2B de transporte de cargas · Argentina 2025</div>
      <h1 className="hero-title">
        Empresas y<br />transportistas.<br />
        <span>Sin intermediarios.</span>
      </h1>
      <p className="hero-sub">
        Publicá tu viaje con todas las especificaciones, recibí postulaciones directas de dueños de vehículos y confirmá al mejor precio. Sin logísticas. Sin comisionistas. Sin terceros.
      </p>
      <div className="hero-cta">
        <button className="btn btn-primary" style={{ fontSize: 16, padding: "13px 28px" }} onClick={() => onEntrar("registro")}>Empezar gratis →</button>
        <button className="btn btn-ghost" style={{ fontSize: 16, padding: "13px 28px" }} onClick={() => onEntrar("login")}>Iniciar sesión</button>
      </div>
      <div className="hero-stats mt-3">
        {[["450K+","Camiones habilitados"],["600K+","Empresas PyME"],["25–35%","Ahorro vs. logísticas"],["0","Intermediarios"]].map(([v, l]) => (
          <div key={l} className="hero-stat">
            <div className="hero-stat-val">{v}</div>
            <div className="hero-stat-lbl">{l}</div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// ── NAV ──────────────────────────────────────────────────────────────────────
const Nav = ({ user, onLogout, onLogoClick }) => {
  const rolColor = { empresa: "badge-blue", transportista: "badge-green", admin: "badge-orange" };
  return (
    <nav className="nav">
      <div className="nav-logo" style={{ cursor: "pointer" }} onClick={onLogoClick}>NEXO</div>
      <div className="nav-right">
        {user ? (
          <>
            <span className="nav-user">{user.nombre}</span>
            <span className={`badge ${rolColor[user.rol] || "badge-blue"}`} style={{ fontSize: 10 }}>{user.rol}</span>
            <button className="btn btn-ghost btn-sm" onClick={onLogout}>Salir</button>
          </>
        ) : (
          <>
            <button className="btn btn-ghost btn-sm" onClick={onLogoClick}>Inicio</button>
          </>
        )}
      </div>
    </nav>
  );
};

// ── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [pantalla, setPantalla] = useState("landing");
  const [user, setUser] = useState(null);
  const [usuarios, setUsuarios] = useState(USUARIOS_INICIALES);
  const [viajes, setViajes] = useState(VIAJES_INICIALES);
  const [toast, setToast] = useState(null);

  const showToast = (msg) => setToast(msg);

  const handleLogin = (u) => { setUser(u); setPantalla("app"); };
  const handleLogout = () => { setUser(null); setPantalla("landing"); };
  const handleRegistro = (u) => { setUsuarios(prev => [...prev, u]); showToast("¡Cuenta creada con éxito!"); };

  const handlePublicar = (viaje) => { setViajes(prev => [viaje, ...prev]); showToast("¡Viaje publicado con éxito!"); };
  const handlePostular = (viajeId, post) => {
    setViajes(prev => prev.map(v => v.id === viajeId
      ? { ...v, postulaciones: [...v.postulaciones.filter(p => p.transportistaId !== post.transportistaId), post] }
      : v
    ));
    showToast("¡Postulación enviada!");
  };
  const handleConfirmar = (viajeId, post) => {
    setViajes(prev => prev.map(v => v.id === viajeId ? { ...v, estado: "confirmado" } : v));
    showToast(`¡Viaje confirmado con ${post.nombre}!`);
  };

  return (
    <>
      <GlobalStyle />
      <div className="grid-bg" />
      <div className="glow" />
      <div className="glow2" />

      <Nav user={user} onLogout={handleLogout} onLogoClick={() => { if (!user) setPantalla("landing"); }} />

      {pantalla === "landing" && <Landing onEntrar={(m) => setPantalla(m)} />}

      {(pantalla === "login" || pantalla === "registro") && !user && (
        <Auth modo={pantalla} usuarios={usuarios} onLogin={handleLogin} onRegistro={handleRegistro} />
      )}

      {pantalla === "app" && user && (
        <>
          {user.rol === "empresa" && <DashboardEmpresa user={user} viajes={viajes} onPublicar={handlePublicar} onConfirmar={handleConfirmar} />}
          {user.rol === "transportista" && <DashboardTransportista user={user} viajes={viajes} onPostular={handlePostular} />}
          {user.rol === "admin" && <PanelAdmin viajes={viajes} usuarios={usuarios} />}
        </>
      )}

      {toast && <Toast msg={toast} onClose={() => setToast(null)} />}
    </>
  );
}

