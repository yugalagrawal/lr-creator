import React, { useState, useEffect } from 'react';

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
}

function getStored(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}
function setStored(key, val) {
  localStorage.setItem(key, JSON.stringify(val));
}

function Input({ label, value, onChange, placeholder, type = 'text' }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-500 mb-1">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
      />
    </div>
  );
}

// ── Offices Tab ──────────────────────────────────────────────────────────────
const emptyOffice = () => ({ id: genId(), name: '', address: '', state: '', gstin: '', mobile: '' });

function OfficesTab() {
  const [offices, setOffices] = useState(() => {
    // Handle both formats: old {address, state, gstin, mobile} and new {id, name, address, ...}
    const raw = getStored('lr_offices');
    return raw.map(o => ({
      id: o.id || genId(),
      name: o.name || '',
      address: o.address || '',
      state: o.state || '',
      gstin: o.gstin || '',
      mobile: o.mobile || '',
    }));
  });
  const [form, setForm] = useState(emptyOffice());
  const [editId, setEditId] = useState(null);

  function save() {
    if (!form.address.trim()) return;
    let updated;
    if (editId) {
      updated = offices.map(o => o.id === editId ? { ...form, id: editId } : o);
      setEditId(null);
    } else {
      updated = [{ ...form, id: genId() }, ...offices];
    }
    setOffices(updated);
    setStored('lr_offices', updated);
    setForm(emptyOffice());
  }

  function remove(id) {
    const updated = offices.filter(o => o.id !== id);
    setOffices(updated);
    setStored('lr_offices', updated);
  }

  function startEdit(o) {
    setForm({ ...o });
    setEditId(o.id);
  }

  function cancelEdit() {
    setForm(emptyOffice());
    setEditId(null);
  }

  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="bg-orange-50 rounded-xl border border-orange-200 p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-widest text-orange-500">{editId ? 'Edit Office' : 'Add New Office'}</div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="Office Name" value={form.name} onChange={setF('name')} placeholder="e.g. Bengaluru Branch" />
          <Input label="State" value={form.state} onChange={setF('state')} placeholder="Karnataka" />
        </div>
        <Input label="Address *" value={form.address} onChange={setF('address')} placeholder="Full address" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="GSTIN" value={form.gstin} onChange={setF('gstin')} placeholder="29XXXXX..." />
          <Input label="Mobile" value={form.mobile} onChange={setF('mobile')} placeholder="9876543210" />
        </div>
        <div className="flex gap-2">
          <button onClick={save} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition">
            {editId ? 'Update' : 'Add Office'}
          </button>
          {editId && (
            <button onClick={cancelEdit} className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm px-4 py-1.5 rounded-lg transition">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {offices.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No offices saved yet.</p>}
        {offices.map(o => (
          <div key={o.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-800">{o.name || o.address}</div>
              {o.name && <div className="text-xs text-gray-500 mt-0.5 truncate">{o.address}</div>}
              <div className="text-xs text-gray-400 mt-0.5">{o.state}{o.gstin ? ' · ' + o.gstin : ''}{o.mobile ? ' · ' + o.mobile : ''}</div>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={() => startEdit(o)} className="text-xs text-orange-500 hover:text-orange-700 px-2 py-1 rounded hover:bg-orange-50 transition">Edit</button>
              <button onClick={() => remove(o.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Vehicles Tab ─────────────────────────────────────────────────────────────
const emptyVehicle = () => ({ id: genId(), vehicleNumber: '', insuranceCompany: '', policyNo: '' });

function VehiclesTab() {
  const [vehicles, setVehicles] = useState(() => {
    const raw = getStored('lr_vehicles');
    return raw.map(v => ({ id: v.id || genId(), vehicleNumber: v.vehicleNumber || '', insuranceCompany: v.insuranceCompany || '', policyNo: v.policyNo || '' }));
  });
  const [form, setForm] = useState(emptyVehicle());
  const [editId, setEditId] = useState(null);

  function save() {
    if (!form.vehicleNumber.trim()) return;
    let updated;
    if (editId) {
      updated = vehicles.map(v => v.id === editId ? { ...form, id: editId } : v);
      setEditId(null);
    } else {
      updated = [{ ...form, id: genId() }, ...vehicles];
    }
    setVehicles(updated);
    setStored('lr_vehicles', updated);
    setForm(emptyVehicle());
  }

  function remove(id) {
    const updated = vehicles.filter(v => v.id !== id);
    setVehicles(updated);
    setStored('lr_vehicles', updated);
  }

  function startEdit(v) {
    setForm({ ...v });
    setEditId(v.id);
  }

  function cancelEdit() {
    setForm(emptyVehicle());
    setEditId(null);
  }

  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="bg-orange-50 rounded-xl border border-orange-200 p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-widest text-orange-500">{editId ? 'Edit Vehicle' : 'Add New Vehicle'}</div>
        <Input label="Vehicle Number *" value={form.vehicleNumber} onChange={setF('vehicleNumber')} placeholder="KA01AB1234" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="Insurance Company" value={form.insuranceCompany} onChange={setF('insuranceCompany')} placeholder="New India Assurance" />
          <Input label="Policy No." value={form.policyNo} onChange={setF('policyNo')} placeholder="Policy number" />
        </div>
        <div className="flex gap-2">
          <button onClick={save} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition">
            {editId ? 'Update' : 'Add Vehicle'}
          </button>
          {editId && (
            <button onClick={cancelEdit} className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm px-4 py-1.5 rounded-lg transition">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {vehicles.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No vehicles saved yet.</p>}
        {vehicles.map(v => (
          <div key={v.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-800">{v.vehicleNumber}</div>
              {v.insuranceCompany && <div className="text-xs text-gray-400 mt-0.5">{v.insuranceCompany}{v.policyNo ? ' · ' + v.policyNo : ''}</div>}
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={() => startEdit(v)} className="text-xs text-orange-500 hover:text-orange-700 px-2 py-1 rounded hover:bg-orange-50 transition">Edit</button>
              <button onClick={() => remove(v.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Parties Tab ──────────────────────────────────────────────────────────────
const emptyParty = () => ({ id: genId(), name: '', gstin: '', mobile: '', email: '', address: '', state: '', pinCode: '' });

function PartiesTab() {
  const [parties, setParties] = useState(() => {
    const raw = getStored('lr_parties');
    // Handle old format with addresses array
    return raw.map(p => {
      if (p.addresses && p.addresses.length > 0) {
        const a = p.addresses[0];
        return { id: p.id || genId(), name: p.name || '', gstin: p.gstin || '', mobile: p.mobile || '', email: p.email || '', address: a.address || '', state: a.state || '', pinCode: a.pinCode || '' };
      }
      return { id: p.id || genId(), name: p.name || '', gstin: p.gstin || '', mobile: p.mobile || '', email: p.email || '', address: p.address || '', state: p.state || '', pinCode: p.pinCode || '' };
    });
  });
  const [form, setForm] = useState(emptyParty());
  const [editId, setEditId] = useState(null);

  function save() {
    if (!form.name.trim()) return;
    let updated;
    if (editId) {
      updated = parties.map(p => p.id === editId ? { ...form, id: editId } : p);
      setEditId(null);
    } else {
      updated = [{ ...form, id: genId() }, ...parties];
    }
    setParties(updated);
    setStored('lr_parties', updated);
    setForm(emptyParty());
  }

  function remove(id) {
    const updated = parties.filter(p => p.id !== id);
    setParties(updated);
    setStored('lr_parties', updated);
  }

  function startEdit(p) {
    setForm({ ...p });
    setEditId(p.id);
  }

  function cancelEdit() {
    setForm(emptyParty());
    setEditId(null);
  }

  const setF = k => v => setForm(f => ({ ...f, [k]: v }));

  return (
    <div className="space-y-4">
      <div className="bg-orange-50 rounded-xl border border-orange-200 p-4 space-y-3">
        <div className="text-xs font-bold uppercase tracking-widest text-orange-500">{editId ? 'Edit Party' : 'Add New Party'}</div>
        <Input label="Party Name *" value={form.name} onChange={setF('name')} placeholder="Company / Person name" />
        <Input label="Address" value={form.address} onChange={setF('address')} placeholder="Full address" />
        <div className="grid grid-cols-2 gap-3">
          <Input label="State" value={form.state} onChange={setF('state')} placeholder="Karnataka" />
          <Input label="Pin Code" value={form.pinCode} onChange={setF('pinCode')} placeholder="560001" />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Input label="GSTIN" value={form.gstin} onChange={setF('gstin')} placeholder="29XXXXX..." />
          <Input label="Mobile" value={form.mobile} onChange={setF('mobile')} placeholder="9876543210" />
        </div>
        <Input label="Email" value={form.email} onChange={setF('email')} placeholder="email@example.com" type="email" />
        <div className="flex gap-2">
          <button onClick={save} className="bg-orange-500 hover:bg-orange-600 text-white text-sm font-semibold px-4 py-1.5 rounded-lg transition">
            {editId ? 'Update' : 'Add Party'}
          </button>
          {editId && (
            <button onClick={cancelEdit} className="bg-gray-100 hover:bg-gray-200 text-gray-600 text-sm px-4 py-1.5 rounded-lg transition">
              Cancel
            </button>
          )}
        </div>
      </div>

      <div className="space-y-2">
        {parties.length === 0 && <p className="text-sm text-gray-400 text-center py-4">No parties saved yet.</p>}
        {parties.map(p => (
          <div key={p.id} className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-start justify-between gap-3">
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm text-gray-800">{p.name}</div>
              {p.address && <div className="text-xs text-gray-500 mt-0.5 truncate">{p.address}{p.state ? ', ' + p.state : ''}{p.pinCode ? ' – ' + p.pinCode : ''}</div>}
              <div className="text-xs text-gray-400 mt-0.5">{p.gstin}{p.mobile ? (p.gstin ? ' · ' : '') + p.mobile : ''}</div>
            </div>
            <div className="flex gap-1 flex-shrink-0">
              <button onClick={() => startEdit(p)} className="text-xs text-orange-500 hover:text-orange-700 px-2 py-1 rounded hover:bg-orange-50 transition">Edit</button>
              <button onClick={() => remove(p.id)} className="text-xs text-red-400 hover:text-red-600 px-2 py-1 rounded hover:bg-red-50 transition">Delete</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Main SavedLists Component ────────────────────────────────────────────────
export default function SavedLists() {
  const [tab, setTab] = useState('offices');

  const tabs = [
    { key: 'offices', label: 'Offices' },
    { key: 'vehicles', label: 'Vehicles' },
    { key: 'parties', label: 'Parties' },
  ];

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
        <div className="flex border-b border-gray-200">
          {tabs.map(t => (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={`flex-1 py-3 text-sm font-semibold transition border-b-2 ${
                tab === t.key
                  ? 'border-orange-500 text-orange-600 bg-orange-50/50'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
        <div className="p-4">
          {tab === 'offices' && <OfficesTab />}
          {tab === 'vehicles' && <VehiclesTab />}
          {tab === 'parties' && <PartiesTab />}
        </div>
      </div>
    </div>
  );
}
