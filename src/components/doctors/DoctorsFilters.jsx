import { Plus, RotateCcw, Search } from 'lucide-react';

// شريط الفلاتر: بحث بالاسم/العنوان + فلتر المحافظة (govId) + فلتر التخصص (specialtyId).
// اللستتين بتيجي من /api/Governorates و /api/Specialties — نفس الجداول اللي فلاتر التطبيق بتقرا منها.
export default function DoctorsFilters({ value, onChange, governorates, specialties, total, shown, onAdd }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const dirty = value.search || value.govId || value.specialtyId;

  return (
    <div className="doc-bar">
      <label className="doc-bar__search">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          value={value.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="Search by doctor name or address..."
          aria-label="Search doctors"
        />
      </label>

      <select
        className="doc-bar__select"
        value={value.govId}
        onChange={(e) => set({ govId: e.target.value })}
        aria-label="Filter by governorate"
      >
        <option value="">All governorates</option>
        {governorates.map((g) => <option key={g.id} value={g.id}>{g.name}</option>)}
      </select>

      <select
        className="doc-bar__select"
        value={value.specialtyId}
        onChange={(e) => set({ specialtyId: e.target.value })}
        aria-label="Filter by specialty"
      >
        <option value="">All specialties</option>
        {specialties.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
      </select>

      {dirty ? (
        <button type="button" className="doc-bar__reset" onClick={() => onChange({ search: '', govId: '', specialtyId: '' })}>
          <RotateCcw size={15} aria-hidden="true" /> Clear
        </button>
      ) : null}

      <span className="doc-bar__count">{shown} of {total} doctors</span>

      <button type="button" className="doc-btn" onClick={onAdd}>
        <Plus size={18} aria-hidden="true" /> Add Doctor
      </button>
    </div>
  );
}
