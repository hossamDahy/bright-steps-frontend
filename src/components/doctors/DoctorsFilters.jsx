import { Plus, RotateCcw, Search } from 'lucide-react';

// شريط الفلاتر: بحث بالاسم/العيادة + فلتر المحافظة + فلتر التخصص.
// المحافظات والتخصصات بتيجي من نفس الجداول اللي فلاتر التطبيق بتقرا منها،
// فأي دكتور نضيفه هنا بيظهر في الفلتر هناك على طول.
export default function DoctorsFilters({ value, onChange, governorates, specialties, total, shown, onAdd }) {
  const set = (patch) => onChange({ ...value, ...patch });
  const dirty = value.search || value.governorateId || value.specialtyId;

  return (
    <div className="doc-bar">
      <label className="doc-bar__search">
        <Search size={20} aria-hidden="true" />
        <input
          type="search"
          value={value.search}
          onChange={(e) => set({ search: e.target.value })}
          placeholder="Search by doctor name or clinic..."
          aria-label="Search doctors"
        />
      </label>

      <select
        className="doc-bar__select"
        value={value.governorateId}
        onChange={(e) => set({ governorateId: e.target.value })}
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
        <button type="button" className="doc-bar__reset" onClick={() => onChange({ search: '', governorateId: '', specialtyId: '' })}>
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
