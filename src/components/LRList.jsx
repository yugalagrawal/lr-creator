import { FileText, Trash2, Eye, Edit, Clock, CheckCircle } from 'lucide-react';

export default function LRList({ records, onEdit, onPreview, onDelete, onNew }) {
  if (records.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-gray-400">
        <FileText size={48} className="mb-4 opacity-40" />
        <p className="text-lg font-medium">No LRs yet</p>
        <p className="text-sm mt-1 mb-6">Create your first Lorry Receipt</p>
        <button
          onClick={onNew}
          className="bg-orange-500 hover:bg-orange-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold transition"
        >
          + Create LR
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {records.map(lr => {
        const isDraft = lr.status === 'draft';
        return (
          <div
            key={lr.id}
            className="bg-white rounded-xl border border-gray-200 px-4 py-3 flex items-center gap-4 hover:border-orange-300 hover:shadow-sm transition group"
          >
            <div className={`p-2 rounded-lg ${isDraft ? 'bg-yellow-100' : 'bg-green-100'}`}>
              {isDraft
                ? <Clock size={18} className="text-yellow-600" />
                : <CheckCircle size={18} className="text-green-600" />
              }
            </div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <span className="font-bold text-gray-800 text-sm">
                  {lr.lrNumber || <span className="text-gray-400 italic">No LR#</span>}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${isDraft ? 'bg-yellow-100 text-yellow-700' : 'bg-green-100 text-green-700'}`}>
                  {isDraft ? 'Draft' : 'Final'}
                </span>
              </div>
              <div className="text-xs text-gray-500 mt-0.5 truncate">
                {[lr.from, lr.to].filter(Boolean).join(' → ') || 'No route'}
                {lr.consignorName && <> &nbsp;·&nbsp; {lr.consignorName}</>}
                {lr.consigneeName && <> → {lr.consigneeName}</>}
              </div>
              <div className="text-xs text-gray-400 mt-0.5">
                {lr.date && <span>{lr.date}</span>}
                {lr.updatedAt && <span className="ml-2">Saved {new Date(lr.updatedAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</span>}
              </div>
            </div>
            <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
              <button
                onClick={() => onPreview(lr)}
                title="Preview"
                className="p-2 rounded-lg hover:bg-blue-50 text-blue-500 hover:text-blue-700 transition"
              >
                <Eye size={16} />
              </button>
              <button
                onClick={() => onEdit(lr)}
                title="Edit"
                className="p-2 rounded-lg hover:bg-orange-50 text-orange-500 hover:text-orange-700 transition"
              >
                <Edit size={16} />
              </button>
              <button
                onClick={() => onDelete(lr.id)}
                title="Delete"
                className="p-2 rounded-lg hover:bg-red-50 text-red-400 hover:text-red-600 transition"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
