import { useState, useEffect, useRef } from 'react';
import ltLogo from './assets/lt-logo.jpeg';
import { FileText, Plus, Eye, Printer, Save, ArrowLeft, Download, X, CheckCircle, Clock, Edit2, Trash2, BookOpen } from 'lucide-react';
import LRForm from './components/LRForm';
import LRPreview from './components/LRPreview';
import SavedLists from './components/SavedLists';
import { useLRStore } from './hooks/useLRStore';
import { SEED_LRS, SEED_OFFICES, SEED_VEHICLES, SEED_PARTIES } from './data/seedData';

export default function App() {
  const { records, saveRecord, deleteRecord, newDraft, seedRecords } = useLRStore();

  useEffect(() => {
    if (!localStorage.getItem('lr_seeded_v2')) {
      seedRecords(SEED_LRS);
      localStorage.setItem('lr_offices', JSON.stringify(SEED_OFFICES.map(o => ({ address: o.address + ' | ' + o.name, state: o.state, gstin: o.gstin, mobile: o.mobile }))));
      localStorage.setItem('lr_vehicles', JSON.stringify(SEED_VEHICLES));
      localStorage.setItem('lr_parties', JSON.stringify(SEED_PARTIES));
      localStorage.setItem('lr_seeded_v2', '1');
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const [view, setView] = useState('home'); // 'home' | 'editor' | 'fullPreview' | 'savedLists'
  const [activeLR, setActiveLR] = useState(null);
  const [saved, setSaved] = useState(false);
  const [previewReadOnly, setPreviewReadOnly] = useState(false);
  const previewPanelRef = useRef(null);
  const [previewScale, setPreviewScale] = useState(0.95);
  const SHEET_PX = 148 / 25.4 * 96; // 148mm in px at 96dpi ≈ 559px

  useEffect(() => {
    const el = previewPanelRef.current;
    if (!el) return;
    const update = () => {
      const available = el.offsetWidth - 24; // subtract panel padding
      setPreviewScale(Math.max(0.5, Math.min(available / SHEET_PX, 2.0)));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [view]);
  const [activeTab, setActiveTab] = useState('drafts'); // 'drafts' | 'final'
  const [searchDraft, setSearchDraft] = useState('');
  const [searchFinal, setSearchFinal] = useState('');

  const drafts = records.filter(r => r.status !== 'final');
  const finalized = records.filter(r => r.status === 'final');

  function filterLRs(list, query) {
    if (!query.trim()) return list;
    const q = query.toLowerCase();
    return list.filter(lr =>
      [lr.lrNumber, lr.from, lr.to, lr.issuingOffice, lr.consignorName, lr.consigneeName, lr.date]
        .some(v => v && v.toLowerCase().includes(q))
    );
  }

  const filteredDrafts = filterLRs(drafts, searchDraft);
  const filteredFinal = filterLRs(finalized, searchFinal);

  function handleNew() {
    setActiveLR(newDraft());
    setPreviewReadOnly(false);
    setView('editor');
  }

  function handleEdit(lr) {
    setActiveLR({ ...lr });
    setPreviewReadOnly(false);
    setView('editor');
  }

  function handleViewFinal(lr) {
    setActiveLR({ ...lr });
    setPreviewReadOnly(true);
    setView('fullPreview');
  }

  function handleFullPreview() {
    setPreviewReadOnly(false);
    setView('fullPreview');
  }

  function handleSave(status = 'draft') {
    const id = saveRecord({ ...activeLR, status });
    setActiveLR(prev => ({ ...prev, id, status }));
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
    if (status === 'final') setView('home');
  }

  function handleDelete(id) {
    if (confirm('Delete this LR?')) deleteRecord(id);
  }

  function handlePrint() {
    window.print();
  }

  return (
    <div className="min-h-screen bg-slate-100">
      {/* HEADER */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-30 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {view !== 'home' && (
              <button
                onClick={() => setView('home')}
                className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 transition"
              >
                <ArrowLeft size={18} />
              </button>
            )}
            <div className="flex items-center gap-2">
              <img src={ltLogo} alt="LetsTransport" className="h-8 w-8 object-contain" />
              <span className="font-black text-gray-800 text-xl tracking-tight">lets transport</span>
              <span className="text-gray-300 mx-1">|</span>
              <FileText size={16} className="text-orange-400" />
              <span className="font-semibold text-gray-700 text-sm">LR Creator</span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {view === 'editor' && (
              <>
                <button
                  onClick={handleFullPreview}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
                >
                  <Eye size={15} /> Full Preview
                </button>
                <button
                  onClick={() => handleSave('draft')}
                  className="flex items-center gap-1.5 bg-gray-200 hover:bg-gray-300 text-gray-700 px-3 py-2 rounded-xl text-sm font-medium transition"
                >
                  {saved ? <CheckCircle size={15} className="text-green-600" /> : <Save size={15} />}
                  {saved ? 'Saved!' : 'Save Draft'}
                </button>
                <button
                  onClick={() => handleSave('final')}
                  className="flex items-center gap-1.5 bg-green-500 hover:bg-green-600 text-white px-3 py-2 rounded-xl text-sm font-semibold transition"
                >
                  <CheckCircle size={15} /> Finalize
                </button>
              </>
            )}

            {view === 'fullPreview' && (
              <>
                {!previewReadOnly && (
                  <button
                    onClick={() => setView('editor')}
                    className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium bg-gray-100 text-gray-600 hover:bg-gray-200 transition"
                  >
                    <Edit2 size={15} /> Edit
                  </button>
                )}
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-2 rounded-xl text-sm font-medium transition"
                >
                  <Download size={15} /> Save as PDF
                </button>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white px-3 py-2 rounded-xl text-sm font-semibold transition"
                >
                  <Printer size={15} /> Print
                </button>
              </>
            )}
          </div>
        </div>
      </header>

      <main className={`${view === 'editor' ? 'px-4' : 'max-w-7xl mx-auto px-4'} py-6`}>

        {/* HOME VIEW */}
        {view === 'home' && (
          <div className="max-w-3xl mx-auto space-y-4">

            {/* Create New LR */}
            <button
              onClick={handleNew}
              className="w-full flex items-center gap-4 bg-gradient-to-br from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white rounded-2xl px-6 py-4 shadow-md transition"
            >
              <div className="bg-white/20 rounded-xl p-2">
                <Plus size={22} />
              </div>
              <div className="text-left">
                <div className="font-bold text-base">Create New LR</div>
                <div className="text-orange-100 text-xs">Start a new Lorry Receipt</div>
              </div>
            </button>

            {/* Saved Lists button */}
            <button
              onClick={() => setView('savedLists')}
              className="w-full flex items-center gap-4 bg-white border border-gray-200 hover:border-orange-300 hover:bg-orange-50 text-gray-700 rounded-2xl px-6 py-3 shadow-sm transition"
            >
              <div className="bg-orange-100 rounded-xl p-2">
                <BookOpen size={18} className="text-orange-500" />
              </div>
              <div className="text-left">
                <div className="font-semibold text-sm">Saved Lists</div>
                <div className="text-gray-400 text-xs">Manage offices, vehicles &amp; parties</div>
              </div>
            </button>

            {/* Tabs */}
            <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
              {/* Tab Headers */}
              <div className="flex border-b border-gray-200">
                <button
                  onClick={() => setActiveTab('drafts')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition border-b-2 ${
                    activeTab === 'drafts'
                      ? 'border-orange-500 text-orange-600 bg-orange-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <Clock size={15} />
                  Drafts
                  {drafts.length > 0 && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === 'drafts' ? 'bg-orange-100 text-orange-600' : 'bg-gray-100 text-gray-500'}`}>
                      {drafts.length}
                    </span>
                  )}
                </button>
                <button
                  onClick={() => setActiveTab('final')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 text-sm font-semibold transition border-b-2 ${
                    activeTab === 'final'
                      ? 'border-green-500 text-green-600 bg-green-50/50'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  <CheckCircle size={15} />
                  Finalized LRs
                  {finalized.length > 0 && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-bold ${activeTab === 'final' ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}`}>
                      {finalized.length}
                    </span>
                  )}
                </button>
              </div>

              {/* Search Bar */}
              <div className="px-4 py-3 border-b border-gray-100">
                <input
                  type="text"
                  placeholder="Search by LR#, route, office, consignor…"
                  value={activeTab === 'drafts' ? searchDraft : searchFinal}
                  onChange={e => activeTab === 'drafts' ? setSearchDraft(e.target.value) : setSearchFinal(e.target.value)}
                  className="w-full text-sm px-3 py-2 rounded-xl border border-gray-200 bg-gray-50 focus:outline-none focus:ring-2 focus:ring-orange-300 focus:border-orange-400 transition"
                />
              </div>

              {/* Tab Content */}
              <div className="p-3 space-y-2 min-h-32">
                {activeTab === 'drafts' && (
                  filteredDrafts.length === 0 ? (
                    <div className="text-sm text-gray-400 text-center py-8">
                      {searchDraft ? 'No drafts match your search' : 'No drafts yet'}
                    </div>
                  ) : filteredDrafts.map(lr => (
                    <LRCard key={lr.id} lr={lr} onEdit={handleEdit} onDelete={handleDelete} onView={handleViewFinal} isDraft />
                  ))
                )}
                {activeTab === 'final' && (
                  filteredFinal.length === 0 ? (
                    <div className="text-sm text-gray-400 text-center py-8">
                      {searchFinal ? 'No finalized LRs match your search' : 'No finalized LRs yet'}
                    </div>
                  ) : filteredFinal.map(lr => (
                    <LRCard key={lr.id} lr={lr} onView={handleViewFinal} isDraft={false} />
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* EDITOR VIEW — always side by side */}
        {view === 'editor' && activeLR && (() => {
          const copyTypes = Array.isArray(activeLR.copyType) ? activeLR.copyType : (activeLR.copyType ? [activeLR.copyType] : []);
          const copyCount = copyTypes.length > 0 ? copyTypes.length : 1;
          return (
          <div className="flex gap-4 items-start">
            {/* Form */}
            <div className="w-[380px] flex-shrink-0">
              <LRForm lr={activeLR} onChange={setActiveLR} />
            </div>

            {/* Live Preview — always visible */}
            <div className="sticky top-20 flex-1 min-w-0 overflow-hidden" ref={previewPanelRef}>
              <div className="bg-white rounded-2xl border border-gray-200 shadow-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Live Preview</span>
                  {copyCount > 1 && (
                    <span className="text-xs font-medium text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">
                      {copyCount} copies will print
                    </span>
                  )}
                </div>
                <div style={{ transform: `scale(${previewScale})`, transformOrigin: 'top left', width: '148mm', height: `calc(${previewScale} * (105mm * ${copyCount} + ${(copyCount - 1) * 12}px))` }}>
                  <LRPreview lr={activeLR} id="lr-preview-inline" />
                </div>
                <div className="mt-3 flex gap-2">
                  <button
                    onClick={handleFullPreview}
                    className="flex-1 flex items-center justify-center gap-1.5 border border-gray-300 hover:bg-gray-50 text-gray-600 text-xs py-1.5 rounded-lg transition"
                  >
                    <Eye size={12} /> Full Preview
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-gray-100 hover:bg-gray-200 text-gray-600 text-xs py-1.5 rounded-lg transition"
                  >
                    <Download size={12} /> Save PDF
                  </button>
                  <button
                    onClick={handlePrint}
                    className="flex-1 flex items-center justify-center gap-1.5 bg-orange-500 hover:bg-orange-600 text-white text-xs py-1.5 rounded-lg transition"
                  >
                    <Printer size={12} /> Print
                  </button>
                </div>
              </div>
            </div>
          </div>
          );
        })()}

        {/* FULL PREVIEW VIEW */}
        {view === 'fullPreview' && activeLR && (
          <div className="flex flex-col items-center">
            <div className="bg-white rounded-2xl shadow-xl p-6 border border-gray-200">
              <LRPreview lr={activeLR} id="lr-preview" />
            </div>
          </div>
        )}

        {/* SAVED LISTS VIEW */}
        {view === 'savedLists' && (
          <SavedLists />
        )}

      </main>
    </div>
  );
}

function LRCard({ lr, onEdit, onDelete, onView, isDraft }) {
  return (
    <div
      onClick={!isDraft ? () => onView(lr) : undefined}
      className={`bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-3 hover:shadow-sm transition group ${!isDraft ? 'cursor-pointer hover:border-green-300' : 'hover:border-orange-200'}`}
    >
      <div className={`p-2 rounded-lg flex-shrink-0 ${isDraft ? 'bg-yellow-50' : 'bg-green-50'}`}>
        {isDraft
          ? <Clock size={16} className="text-yellow-500" />
          : <CheckCircle size={16} className="text-green-500" />
        }
      </div>

      <div className="flex-1 min-w-0">
        {/* Row 1: LR# + badge + freight */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="font-bold text-gray-800 text-sm flex-shrink-0">
              {lr.lrNumber || <span className="text-gray-400 font-normal italic">No LR#</span>}
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full font-medium flex-shrink-0 ${isDraft ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
              {isDraft ? 'Draft' : 'Final'}
            </span>
            <span className="text-xs text-gray-400 truncate">{lr.date}</span>
          </div>
        </div>
        {/* Row 2: Route + vehicle */}
        <div className="flex items-center gap-2 mt-0.5 text-xs text-gray-500 truncate">
          <span className="truncate">{[lr.from, lr.to].filter(Boolean).join(' → ') || 'No route'}</span>
          {lr.vehicleNumber && <><span className="text-gray-300">·</span><span className="flex-shrink-0 font-medium text-gray-600">{lr.vehicleNumber}</span></>}
        </div>
        {/* Row 3: Consignor → Consignee */}
        {(lr.consignorName || lr.consigneeName) && (
          <div className="text-xs text-gray-400 mt-0.5 truncate">
            {[lr.consignorName, lr.consigneeName].filter(Boolean).join(' → ')}
            {lr.issuingOffice && <><span className="mx-1 text-gray-300">·</span>{lr.issuingOffice}</>}
          </div>
        )}
      </div>

      {isDraft && (
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition flex-shrink-0">
          <button
            onClick={() => onView(lr)}
            title="View"
            className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 hover:text-blue-700 transition"
          >
            <Eye size={15} />
          </button>
          {onEdit && (
            <button
              onClick={() => onEdit(lr)}
              title="Edit"
              className="p-2 rounded-lg hover:bg-orange-50 text-orange-500 hover:text-orange-700 transition"
            >
              <Edit2 size={15} />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(lr.id)}
              title="Delete"
              className="p-2 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition"
            >
              <Trash2 size={15} />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
