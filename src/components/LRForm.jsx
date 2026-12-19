import React, { useState, useEffect, useRef } from 'react';
import { INDIAN_CITIES } from '../data/cities';

function getFieldDefaults() {
  try { return JSON.parse(localStorage.getItem('lr_field_defaults') || '{}'); } catch { return {}; }
}
function setFieldDefault(key, value) {
  const d = getFieldDefaults();
  d[key] = value;
  localStorage.setItem('lr_field_defaults', JSON.stringify(d));
}

function getStored(key) {
  try { return JSON.parse(localStorage.getItem(key) || '[]'); } catch { return []; }
}

// ── Small reusable pieces ─────────────────────────────────────────────────────
function Label({ text, required }) {
  return (
    <label className="block text-xs font-medium text-gray-500 mb-1">
      {text}{required && <span className="text-red-500 ml-0.5">*</span>}
    </label>
  );
}

function Input({ value, onChange, placeholder, type = 'text', required, className = '' }) {
  return (
    <input
      type={type}
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      placeholder={placeholder}
      required={required}
      className={`w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none ${className}`}
    />
  );
}

function Select({ value, onChange, options, required }) {
  return (
    <select
      value={value || ''}
      onChange={e => onChange(e.target.value)}
      required={required}
      className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
    >
      {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

// ── Copy Type multi-select (with Print All shortcut) ─────────────────────────
const COPY_TYPE_OPTIONS = ['Lorry Copy', 'Consignor Copy', 'Consignee Copy', 'File Copy'];

function CopyTypeSelect({ value, onChange }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const selected = Array.isArray(value) ? value : (value ? [value] : []);

  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  function toggle(opt) {
    if (selected.includes(opt)) {
      if (selected.length === 1) return; // keep at least one selected
      onChange(selected.filter(o => o !== opt));
    } else {
      onChange([...selected, opt]);
    }
  }

  function toggleAll() {
    onChange(selected.length === COPY_TYPE_OPTIONS.length ? [COPY_TYPE_OPTIONS[0]] : [...COPY_TYPE_OPTIONS]);
  }

  const allSelected = selected.length === COPY_TYPE_OPTIONS.length;
  const label = allSelected ? 'All Copies' : (selected.join(', ') || 'Select…');

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm text-left truncate focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
        title={label}
      >
        {label}
      </button>
      {open && (
        <div className="absolute z-40 mt-1 w-full min-w-[200px] bg-white border border-gray-200 rounded-xl shadow-xl p-1.5">
          <label className="flex items-center gap-2 px-2 py-1.5 text-sm font-semibold text-orange-600 border-b border-gray-100 mb-1 cursor-pointer hover:bg-orange-50 rounded-lg">
            <input type="checkbox" checked={allSelected} onChange={toggleAll} />
            Print All Copies
          </label>
          {COPY_TYPE_OPTIONS.map(opt => (
            <label key={opt} className="flex items-center gap-2 px-2 py-1 text-sm cursor-pointer hover:bg-orange-50 rounded-lg">
              <input type="checkbox" checked={selected.includes(opt)} onChange={() => toggle(opt)} />
              {opt}
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

function SubField({ label, value, onChange, type = 'text' }) {
  return (
    <div>
      <label className="block text-xs font-medium text-gray-400 mb-1">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-md border border-gray-200 bg-gray-50 px-2 py-1 text-xs focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
      />
    </div>
  );
}

function SectionCard({ title, accent = 'border-gray-200', children }) {
  return (
    <div className={`rounded-xl border ${accent} bg-white p-4 shadow-sm`}>
      <div className="text-xs font-bold uppercase tracking-widest text-gray-400 mb-3">{title}</div>
      {children}
    </div>
  );
}

function ExpandToggle({ open, onToggle, label }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className="flex items-center gap-1 text-xs text-orange-500 font-medium mt-2 hover:text-orange-700"
    >
      <span>{open ? '▲' : '▼'}</span> {open ? 'Less' : label}
    </button>
  );
}

// ── Pick from Saved Dropdown ──────────────────────────────────────────────────
function PickFromSaved({ items, renderItem, onSelect, label }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    function handler(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    }
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(o => !o)}
        className="text-xs text-orange-500 hover:text-orange-700 font-medium flex items-center gap-1 px-2 py-1 rounded-lg hover:bg-orange-50 transition"
        title={label}
      >
        📋 Pick from saved
      </button>
      {open && (
        <div className="absolute z-40 left-0 mt-1 min-w-[220px] bg-white border border-gray-200 rounded-xl shadow-xl max-h-52 overflow-y-auto">
          {items.map((item, i) => (
            <button
              key={item.id || i}
              type="button"
              onMouseDown={() => { onSelect(item); setOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-orange-50 border-b last:border-0 text-sm"
            >
              {renderItem(item)}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── Office Block ──────────────────────────────────────────────────────────────
function OfficeBlock({ title, nameKey, addrKey, stateKey, gstinKey, mobileKey, lr, onChange }) {
  const offices = getStored('lr_offices').map(o => ({
    id: o.id || (o.address + o.state),
    name: o.name || '',
    address: o.address || '',
    state: o.state || '',
    gstin: o.gstin || '',
    mobile: o.mobile || '',
  }));

  function select(o) {
    const update = { ...lr };
    if (nameKey) update[nameKey] = o.name || '';
    update[addrKey] = o.address || '';
    update[stateKey] = o.state || '';
    update[gstinKey] = o.gstin || '';
    update[mobileKey] = o.mobile || '';
    onChange(update);
  }

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <Label text={title} required />
        <PickFromSaved
          items={offices}
          label="Pick office"
          renderItem={o => (
            <div>
              <div className="font-medium text-gray-800 truncate">{o.name || o.address}</div>
              {o.name && <div className="text-xs text-gray-400 truncate">{o.address}</div>}
              <div className="text-xs text-gray-400">{o.state}{o.gstin ? ' · ' + o.gstin : ''}</div>
            </div>
          )}
          onSelect={select}
        />
      </div>
      <Input value={lr[addrKey]} onChange={v => onChange({ ...lr, [addrKey]: v })} placeholder="Office address…" />
      <div className="grid grid-cols-2 gap-2">
        <SubField label="State" value={lr[stateKey]} onChange={v => onChange({ ...lr, [stateKey]: v })} />
        <SubField label="Mobile" value={lr[mobileKey]} onChange={v => onChange({ ...lr, [mobileKey]: v })} />
      </div>
      <SubField label="GSTIN" value={lr[gstinKey]} onChange={v => onChange({ ...lr, [gstinKey]: v })} />
    </div>
  );
}

// ── Party Block ───────────────────────────────────────────────────────────────
function PartyBlock({ title, prefix, accent, lr, onChange }) {
  const parties = getStored('lr_parties').map(p => {
    if (p.addresses && p.addresses.length > 0) {
      const a = p.addresses[0];
      return { id: p.id || p.name, name: p.name || '', gstin: p.gstin || '', mobile: p.mobile || '', email: p.email || '', address: a.address || '', state: a.state || '', pinCode: a.pinCode || '' };
    }
    return { id: p.id || p.name, name: p.name || '', gstin: p.gstin || '', mobile: p.mobile || '', email: p.email || '', address: p.address || '', state: p.state || '', pinCode: p.pinCode || '' };
  });

  function select(p) {
    onChange({
      ...lr,
      [prefix + 'Name']: p.name,
      [prefix + 'GSTIN']: p.gstin || '',
      [prefix + 'Mobile']: p.mobile || '',
      [prefix + 'Email']: p.email || '',
      [prefix + 'Address']: p.address || '',
      [prefix + 'State']: p.state || '',
      [prefix + 'PinCode']: p.pinCode || '',
    });
  }

  const f = (key) => lr[prefix + key] || '';
  const setF = (key) => (v) => onChange({ ...lr, [prefix + key]: v });

  return (
    <div className={`rounded-xl border ${accent} bg-white p-3 space-y-2 flex-1 min-w-0`}>
      <div className="flex items-center justify-between">
        <div className="text-xs font-bold uppercase tracking-widest text-gray-400">{title}</div>
        <PickFromSaved
          items={parties}
          label="Pick party"
          renderItem={p => (
            <div>
              <div className="font-medium text-gray-800 truncate">{p.name}</div>
              <div className="text-xs text-gray-400">{p.gstin || ''}{p.mobile ? ' · ' + p.mobile : ''}</div>
            </div>
          )}
          onSelect={select}
        />
      </div>
      <div>
        <Label text="Name" required />
        <Input value={f('Name')} onChange={setF('Name')} placeholder="Party name…" />
      </div>
      <div>
        <Label text="Address" required />
        <Input value={f('Address')} onChange={setF('Address')} placeholder="Address…" />
      </div>
      <div className="grid grid-cols-2 gap-2">
        <SubField label="State" value={f('State')} onChange={setF('State')} />
        <SubField label="Pin Code" value={f('PinCode')} onChange={setF('PinCode')} />
      </div>
      <SubField label="GSTIN" value={f('GSTIN')} onChange={setF('GSTIN')} />
      <SubField label="Mobile" value={f('Mobile')} onChange={setF('Mobile')} />
      <SubField label="Email" value={f('Email')} onChange={setF('Email')} />
    </div>
  );
}

// ── City Search ───────────────────────────────────────────────────────────────
function CitySearch({ label, value, onChange, required }) {
  const [open, setOpen] = useState(false);
  const filtered = value && value.length >= 1
    ? INDIAN_CITIES.filter(c => c.toLowerCase().startsWith(value.toLowerCase())).slice(0, 8)
    : [];

  return (
    <div className="relative">
      <Label text={label} required={required} />
      <input
        type="text"
        value={value || ''}
        onChange={e => { onChange(e.target.value); setOpen(true); }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 160)}
        placeholder="Type city name…"
        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
      />
      {open && filtered.length > 0 && (
        <div className="absolute z-30 mt-1 w-full bg-white border border-gray-200 rounded-xl shadow-xl max-h-48 overflow-y-auto">
          {filtered.map(city => (
            <button key={city} type="button" onMouseDown={() => { onChange(city); setOpen(false); }}
              className="w-full text-left px-3 py-2 hover:bg-orange-50 text-sm border-b last:border-0 text-gray-800">
              {city}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

// ── DefaultableSelect ─────────────────────────────────────────────────────────
function DefaultableSelect({ label, fieldKey, value, onChange, options }) {
  const defaults = getFieldDefaults();
  const isDefault = defaults[fieldKey] === value && value !== '';

  function handleSetDefault() {
    if (isDefault) {
      setFieldDefault(fieldKey, '');
    } else {
      setFieldDefault(fieldKey, value);
    }
    onChange(value);
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <label className="text-xs font-medium text-gray-500">{label}</label>
        {value ? (
          <button type="button" onClick={handleSetDefault}
            className={`text-xs font-medium transition ${isDefault ? 'text-orange-500' : 'text-gray-300 hover:text-orange-400'}`}
            title={isDefault ? 'Clear default' : 'Set as my default'}>
            {isDefault ? '★ Default' : '☆ Set default'}
          </button>
        ) : null}
      </div>
      <select
        value={value || ''}
        onChange={e => onChange(e.target.value)}
        className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-sm focus:border-orange-400 focus:ring-1 focus:ring-orange-400 outline-none"
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

// ── Vehicle Block ─────────────────────────────────────────────────────────────
function VehicleBlock({ lr, onChange }) {
  const vehicles = getStored('lr_vehicles').map(v => ({
    id: v.id || v.vehicleNumber,
    vehicleNumber: v.vehicleNumber || '',
    insuranceCompany: v.insuranceCompany || '',
    policyNo: v.policyNo || '',
  }));

  function select(v) {
    onChange({
      ...lr,
      vehicleNumber: v.vehicleNumber,
      insuranceCompany: v.insuranceCompany || '',
      policyNo: v.policyNo || '',
    });
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <Label text="Vehicle Number" required />
        <PickFromSaved
          items={vehicles}
          label="Pick vehicle"
          renderItem={v => (
            <div>
              <div className="font-medium text-gray-800">{v.vehicleNumber}</div>
              {v.insuranceCompany && <div className="text-xs text-gray-400">{v.insuranceCompany}{v.policyNo ? ' · ' + v.policyNo : ''}</div>}
            </div>
          )}
          onSelect={select}
        />
      </div>
      <Input value={lr.vehicleNumber} onChange={v => onChange({ ...lr, vehicleNumber: v })} placeholder="KA01AB1234" />
    </div>
  );
}

// ── Invoice Table ─────────────────────────────────────────────────────────────
const emptyInvoiceRow = () => ({ ewayBillNo: '', invoiceNo: '', invoiceDate: '', invoiceAmount: '', packagingType: '', partNo: '', quantity: '', remarks: '' });

function InvoiceTable({ invoices, onChange }) {
  const rows = invoices && invoices.length > 0 ? invoices : [emptyInvoiceRow()];

  function updateRow(idx, key, val) {
    const updated = rows.map((r, i) => i === idx ? { ...r, [key]: val } : r);
    onChange(updated);
  }

  function addRow() {
    if (rows.length >= 10) return;
    onChange([...rows, emptyInvoiceRow()]);
  }

  function removeRow(idx) {
    if (rows.length <= 1) return;
    onChange(rows.filter((_, i) => i !== idx));
  }

  const cols = [
    { key: 'ewayBillNo', label: 'E-way Bill No', w: '13%' },
    { key: 'invoiceNo', label: 'Invoice No.', w: '12%' },
    { key: 'invoiceDate', label: 'Invoice Date', w: '10%', type: 'date' },
    { key: 'invoiceAmount', label: 'Inv. Amount', w: '9%', type: 'number' },
    { key: 'packagingType', label: 'Item Pkg Type', w: '12%' },
    { key: 'partNo', label: 'Part No.', w: '10%' },
    { key: 'quantity', label: 'Quantity', w: '8%', type: 'number' },
    { key: 'remarks', label: 'Remarks', w: '13%' },
  ];

  return (
    <div className="mt-3">
      <div className="flex items-center justify-between mb-2">
        <Label text="Invoice / E-way Bill Details" />
        {rows.length < 10 && (
          <button type="button" onClick={addRow}
            className="text-xs text-orange-500 hover:text-orange-700 font-medium px-2 py-1 rounded hover:bg-orange-50 transition">
            + Add Row
          </button>
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs border-collapse min-w-[600px]">
          <thead>
            <tr className="bg-gray-100">
              {cols.map(c => (
                <th key={c.key} className="border border-gray-200 px-1.5 py-1 text-left font-semibold text-gray-500 text-xs" style={{ width: c.w }}>{c.label}</th>
              ))}
              <th className="border border-gray-200 px-1 py-1 w-6"></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, idx) => (
              <tr key={idx}>
                {cols.map(c => (
                  <td key={c.key} className="border border-gray-200 p-0">
                    <input
                      type={c.type || 'text'}
                      value={row[c.key] || ''}
                      onChange={e => updateRow(idx, c.key, e.target.value)}
                      className="w-full px-1.5 py-1 text-xs focus:bg-orange-50 focus:outline-none focus:ring-1 focus:ring-orange-300 bg-transparent"
                    />
                  </td>
                ))}
                <td className="border border-gray-200 text-center p-0">
                  {rows.length > 1 && (
                    <button type="button" onClick={() => removeRow(idx)}
                      className="text-red-300 hover:text-red-500 px-1 py-1 text-xs leading-none">×</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

// ── Main Form ─────────────────────────────────────────────────────────────────
export default function LRForm({ lr, onChange }) {
  const [shipExpand, setShipExpand] = useState(false);

  function set(key) { return v => onChange({ ...lr, [key]: v }); }

  return (
    <div className="space-y-4">

      {/* ── 1. LR Core ───────────────────────────────────────────── */}
      <SectionCard title="LR Details" accent="border-orange-200">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label text="LR Number" required />
            <Input value={lr.lrNumber} onChange={set('lrNumber')} placeholder="e.g. A174954" required />
          </div>
          <div>
            <Label text="Copy Type" required />
            <CopyTypeSelect value={lr.copyType} onChange={set('copyType')} />
          </div>
          <div>
            <Label text="Date" required />
            <Input value={lr.date} onChange={set('date')} type="date" required />
          </div>
        </div>
      </SectionCard>

      {/* ── 2. Offices ───────────────────────────────────────────── */}
      <SectionCard title="Offices" accent="border-orange-200">
        <div className="grid grid-cols-2 gap-4">
          <OfficeBlock
            title="Issuing Office"
            addrKey="issuingOffice"
            stateKey="issuingState"
            gstinKey="issuingGSTIN"
            mobileKey="issuingMobile"
            lr={lr} onChange={onChange}
          />
          <OfficeBlock
            title="Delivery Office"
            addrKey="deliveryOffice"
            stateKey="deliveryState"
            gstinKey="deliveryGSTIN"
            mobileKey="deliveryMobile"
            lr={lr} onChange={onChange}
          />
        </div>
      </SectionCard>

      {/* ── 3. Route & Trip ──────────────────────────────────────── */}
      <SectionCard title="Route & Trip" accent="border-blue-200">
        <div className="grid grid-cols-3 gap-3 mb-3">
          <CitySearch label="From" value={lr.from} onChange={set('from')} required />
          <CitySearch label="To" value={lr.to} onChange={set('to')} required />
          <VehicleBlock lr={lr} onChange={onChange} />
          <div className="col-span-2">
            <Label text="Insurance Company" />
            <Input value={lr.insuranceCompany} onChange={set('insuranceCompany')} placeholder="Auto-filled from vehicle…" />
          </div>
          <div>
            <Label text="Policy No." />
            <Input value={lr.policyNo} onChange={set('policyNo')} placeholder="Auto-filled…" />
          </div>
        </div>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <DefaultableSelect label="Segment" fieldKey="segment" value={lr.segment} onChange={set('segment')} options={[
            { value: '', label: '— Select —' },
            { value: 'FTL', label: 'FTL' },
            { value: 'LTD', label: 'LTD' },
            { value: 'SUN', label: 'SUN' },
            { value: 'OBC', label: 'OBC' },
            { value: 'MM', label: 'MM' },
            { value: 'SAARC', label: 'SAARC' },
          ]} />
          <DefaultableSelect label="Risk Type" fieldKey="risk" value={lr.risk} onChange={set('risk')} options={[
            { value: '', label: '— Select —' },
            { value: 'OR', label: "Owner's Risk (OR)" },
            { value: 'CR', label: "Carrier's Risk (CR)" },
          ]} />
          <DefaultableSelect label="Load Type" fieldKey="loadType" value={lr.loadType} onChange={set('loadType')} options={[
            { value: '', label: '— Select —' },
            { value: 'Charged Wt', label: 'Charged Wt' },
            { value: 'Full Load', label: 'Full Load' },
            { value: 'Min. Wt', label: 'Min. Wt' },
            { value: 'Fixed', label: 'Fixed' },
            { value: 'CFT', label: 'CFT' },
            { value: 'No. of Pkgs', label: 'No. of Pkgs' },
            { value: 'Rates/Ton', label: 'Rates/Ton' },
          ]} />
        </div>
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label text="Expected Delivery Date" />
            <Input value={lr.expectedDeliveryDate} onChange={set('expectedDeliveryDate')} type="date" />
          </div>
          <DefaultableSelect label="Booking Basis" fieldKey="bookingBasis" value={lr.bookingBasis} onChange={set('bookingBasis')} options={[
            { value: '', label: '— Select —' },
            { value: 'topay', label: 'To Pay' },
            { value: 'tbb', label: 'TBB (To Be Billed)' },
            { value: 'paid', label: 'Paid' },
          ]} />
          <DefaultableSelect label="GST Payable By" fieldKey="gstPayableBy" value={lr.gstPayableBy} onChange={set('gstPayableBy')} options={[
            { value: '', label: '— Select —' },
            { value: 'consignor', label: 'Consignor' },
            { value: 'consignee', label: 'Consignee' },
            { value: 'lt', label: 'LT' },
          ]} />
        </div>
        {lr.bookingBasis === 'tbb' && (
          <div className="mt-3">
            <Label text="TBB Location" />
            <Input value={lr.tbbLocation} onChange={set('tbbLocation')} />
          </div>
        )}
        {lr.bookingBasis === 'paid' && (
          <div className="grid grid-cols-2 gap-3 mt-3">
            <div><Label text="MR No." /><Input value={lr.mrNo} onChange={set('mrNo')} /></div>
            <div><Label text="MR Date" /><Input value={lr.mrDate} onChange={set('mrDate')} type="date" /></div>
          </div>
        )}
      </SectionCard>

      {/* ── 4. Parties ───────────────────────────────────────────── */}
      <SectionCard title="Consignor & Consignee" accent="border-green-200">
        <div className="flex gap-3">
          <PartyBlock title="Consignor (Sender)" prefix="consignor" accent="border-blue-100" lr={lr} onChange={onChange} />
          <PartyBlock title="Consignee (Receiver)" prefix="consignee" accent="border-green-100" lr={lr} onChange={onChange} />
        </div>
      </SectionCard>

      {/* ── 5. Shipment ──────────────────────────────────────────── */}
      <SectionCard title="Shipment" accent="border-purple-200">
        <div className="grid grid-cols-3 gap-3">
          <div>
            <Label text="Weight Unit" />
            <Select value={lr.wtUnit || 'MT'} onChange={set('wtUnit')} options={[
              { value: 'Kg', label: 'Kg' },
              { value: 'MT', label: 'MT (Metric Ton)' },
              { value: 'Other', label: 'Other' },
            ]} />
          </div>
          <div>
            <Label text="No. of Pkgs" />
            <Input value={lr.pkgs} onChange={set('pkgs')} type="number" />
          </div>
          <div>
            <Label text={`Actual Wt (${lr.wtUnit || 'MT'})`} />
            <Input value={lr.actualWt} onChange={set('actualWt')} type="number" />
          </div>
          <div>
            <Label text={`Charged Wt (${lr.wtUnit || 'MT'})`} />
            <Input value={lr.chargedWt} onChange={set('chargedWt')} type="number" />
          </div>
        </div>

        <InvoiceTable
          invoices={lr.invoices}
          onChange={rows => onChange({ ...lr, invoices: rows })}
        />

        {shipExpand && (
          <div className="grid grid-cols-3 gap-3 mt-3 pt-3 border-t border-gray-100">
            <div>
              <Label text="Packing Type" />
              <Input value={lr.packing} onChange={set('packing')} placeholder="e.g. Carton" />
            </div>
            <div className="col-span-2">
              <Label text="Description of Goods" />
              <Input value={lr.description} onChange={set('description')} />
            </div>
            <div>
              <Label text="Private Mark" />
              <Input value={lr.privateMark} onChange={set('privateMark')} />
            </div>
            <div>
              <Label text="Declared Value (₹)" />
              <Input value={lr.declaredValue} onChange={set('declaredValue')} type="number" />
            </div>
            <div>
              <Label text="Product Code" />
              <Input value={lr.productCode} onChange={set('productCode')} />
            </div>
            <div>
              <Label text="Length (in)" />
              <Input value={lr.volumeL} onChange={set('volumeL')} type="number" placeholder="L" />
            </div>
            <div>
              <Label text="Breadth (in)" />
              <Input value={lr.volumeB} onChange={set('volumeB')} type="number" placeholder="B" />
            </div>
            <div>
              <Label text="Height (in)" />
              <Input value={lr.volumeH} onChange={set('volumeH')} type="number" placeholder="H" />
            </div>
          </div>
        )}
        <ExpandToggle open={shipExpand} onToggle={() => setShipExpand(o => !o)}
          label="Packing / Description / Volume / Private Mark…" />
      </SectionCard>

    </div>
  );
}
