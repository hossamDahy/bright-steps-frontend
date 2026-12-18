import { useEffect, useMemo, useState } from 'react';
import { CalendarClock, Clock, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { slotsService } from '../../api/slotsService.js';

// مواعيد الدكتور المتاحة: بتفتح من صف الدكتور في نفس شاشة الأطباء، مفيش صفحة ولا route جديد.
// الأدمن بيختار تاريخ ويضيف ميعاد واحد أو كذا ميعاد مرة واحدة، والشاشة بتعرض المحفوظ
// مقسّم بالتاريخ زي تصميم الأبلكيشن: "Saturday 26 October 2026" وتحتها الأوقات.

const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const tomorrow = () => {
  const d = new Date();
  d.setDate(d.getDate() + 1);
  return ymd(d);
};

const parseDate = (value) => {
  const [y, m, d] = String(value).split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
};

// "Saturday 26 October 2026" — نفس شكل التصميم
const longDate = (value) => {
  const d = parseDate(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }).replace(',', '');
};

// "09:00" → "9:00 AM"
const clock12 = (value) => {
  const [h, m] = String(value || '').split(':').map(Number);
  if (Number.isNaN(h)) return String(value || '');
  const d = new Date();
  d.setHours(h, Number.isNaN(m) ? 0 : m, 0, 0);
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
};

// اختيار الوقت من قوائم: ساعة 1-12، دقايق كل 5، و AM/PM. مفيش كتابة وقت بإيدك.
const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1));
const MINUTES = Array.from({ length: 12 }, (_, i) => String(i * 5).padStart(2, '0'));
const MERIDIEMS = ['AM', 'PM'];

// { hour: '9', minute: '30', mer: 'PM' } → "21:30" (نفس اللي الـ API بياخده)
const to24 = ({ hour, minute, mer }) => {
  const h12 = Number(hour) || 12;
  const h24 = (h12 % 12) + (mer === 'PM' ? 12 : 0);
  return `${String(h24).padStart(2, '0')}:${minute}`;
};

export default function DoctorSlots({ doctor, onClose }) {
  const [state, setState] = useState({ loading: true, error: '', missing: null, items: [] });
  const [form, setForm] = useState({ date: tomorrow(), time: { hour: '9', minute: '00', mer: 'AM' }, duration: 30 });
  const [note, setNote] = useState({ kind: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    let alive = true;
    setState((prev) => ({ ...prev, loading: true, error: '', missing: null }));
    (async () => {
      try {
        const items = await slotsService.list(doctor.id);
        if (!alive) return;
        setState({ loading: false, error: '', missing: null, items });
      } catch (err) {
        if (!alive) return;
        if (err.code === 'SLOTS_ENDPOINTS_MISSING') {
          setState({ loading: false, error: '', missing: err.routes, items: [] });
        } else {
          setState({ loading: false, error: err.message || 'Could not load the slots.', missing: null, items: [] });
        }
      }
    })();
    return () => { alive = false; };
  }, [doctor.id, tick]);

  const reload = () => setTick((t) => t + 1);
  const blocked = Boolean(state.missing);

  const groups = useMemo(() => {
    const map = new Map();
    [...state.items]
      .sort((a, b) => (a.date === b.date ? String(a.startTime).localeCompare(String(b.startTime)) : String(a.date).localeCompare(String(b.date))))
      .forEach((slot) => {
        if (!map.has(slot.date)) map.set(slot.date, []);
        map.get(slot.date).push(slot);
      });
    return [...map.entries()].map(([date, items]) => ({ date, items }));
  }, [state.items]);

  const add = async (e) => {
    e.preventDefault();
    setNote({ kind: '', text: '' });
    if (!form.date) return setNote({ kind: 'err', text: 'Pick a date first.' });
    const startTime = to24(form.time);
    setBusy(true);
    try {
      const durationMinutes = Number(form.duration) || 30;
      await slotsService.create({ doctorId: doctor.id, date: form.date, startTime, durationMinutes });
      // بنسيب الوقت المختار زي ما هو عشان يضيف اللي بعده بسرعة
      setNote({ kind: 'ok', text: 'Time added.' });
      reload();
    } catch (err) {
      if (err.code === 'SLOTS_ENDPOINTS_MISSING') {
        setState((prev) => ({ ...prev, missing: err.routes, items: [] }));
      }
      setNote({ kind: 'err', text: err.message || 'Could not add the time.' });
    } finally {
      setBusy(false);
    }
  };

  const remove = async (slot) => {
    if (!window.confirm(`Delete ${clock12(slot.startTime)} on ${longDate(slot.date)}?`)) return;
    setNote({ kind: '', text: '' });
    try {
      await slotsService.remove(slot.id);
      setNote({ kind: 'ok', text: 'Time deleted.' });
      reload();
    } catch (err) {
      setNote({ kind: 'err', text: err.message || 'Could not delete the time.' });
    }
  };

  return (
    <div className="doc-modal" role="dialog" aria-modal="true" aria-label={`Available slots for ${doctor.fullName || 'this doctor'}`}>
      <button type="button" className="doc-modal__backdrop" aria-label="Close" onClick={onClose} />
      <div className="doc-slots">
        <header className="doc-slots__head">
          <div>
            <h3><CalendarClock size={18} aria-hidden="true" /> Available slots</h3>
            <p>
              {doctor.fullName || 'Doctor'}
              {doctor.specialty ? ` · ${doctor.specialty}` : ''}
            </p>
          </div>
          <button type="button" className="doc-modal__x" onClick={onClose} aria-label="Close"><X size={20} /></button>
        </header>

        {state.missing && (
          <div className="doc-slots__missing">
            <strong>The slots endpoints are not on the server yet.</strong>
            <p>The screen is ready and calls these three routes. Until they exist, nothing can be saved:</p>
            <ul>
              {state.missing.map((route) => <li key={route}><code>{route}</code></li>)}
            </ul>
            <p>
              The table and the full contract are in the zip: <code>db/doctor-slots.sql</code> and
              {' '}<code>docs/doctor-slots-api.md</code>.
            </p>
          </div>
        )}

        <form className="doc-slots__form" onSubmit={add}>
          <label className="doc-field">
            <span>Date</span>
            <input type="date" value={form.date} min={ymd(new Date())} onChange={(e) => setForm((p) => ({ ...p, date: e.target.value }))} disabled={blocked} />
          </label>

          <div className="doc-field doc-slots__times">
            <span>Time</span>
            <div className="doc-time">
              <select
                value={form.time.hour}
                onChange={(e) => setForm((p) => ({ ...p, time: { ...p.time, hour: e.target.value } }))}
                disabled={blocked}
                aria-label="Hour"
              >
                {HOURS.map((h) => <option key={h} value={h}>{h}</option>)}
              </select>
              <span className="doc-time__sep" aria-hidden="true" />
              <select
                value={form.time.minute}
                onChange={(e) => setForm((p) => ({ ...p, time: { ...p.time, minute: e.target.value } }))}
                disabled={blocked}
                aria-label="Minutes"
              >
                {MINUTES.map((m) => <option key={m} value={m}>{m}</option>)}
              </select>
              <span className="doc-time__sep" aria-hidden="true" />
              <select
                className="doc-time__mer"
                value={form.time.mer}
                onChange={(e) => setForm((p) => ({ ...p, time: { ...p.time, mer: e.target.value } }))}
                disabled={blocked}
                aria-label="AM or PM"
              >
                {MERIDIEMS.map((x) => <option key={x} value={x}>{x}</option>)}
              </select>
            </div>
            <small className="doc-field__hint">Pick the hour, the minutes and AM or PM.</small>
          </div>

          <label className="doc-field doc-slots__dur">
            <span>Minutes</span>
            <input type="number" min="5" max="480" step="5" value={form.duration} onChange={(e) => setForm((p) => ({ ...p, duration: e.target.value }))} disabled={blocked} />
          </label>

          <button type="submit" className="doc-btn doc-slots__add" disabled={busy || blocked}>
            <Plus size={15} aria-hidden="true" /> {busy ? 'Adding...' : 'Add time'}
          </button>
        </form>

        {note.text && (
          <p className={`doc-msg ${note.kind === 'err' ? 'doc-msg--err' : 'doc-msg--ok'}`} role={note.kind === 'err' ? 'alert' : undefined}>
            {note.text}
          </p>
        )}

        {state.loading && <p className="doc-slots__state">Loading slots...</p>}

        {!state.loading && state.error && (
          <div className="doc-slots__state doc-slots__state--err">
            <p>{state.error}</p>
            <button type="button" className="doc-appt__retry" onClick={reload}>
              <RefreshCw size={14} aria-hidden="true" /> Try again
            </button>
          </div>
        )}

        {!state.loading && !state.error && !blocked && !state.items.length && (
          <p className="doc-slots__state">No slots yet for this doctor. Pick a date and add times.</p>
        )}

        {!state.loading && groups.map((group) => (
          <section key={group.date} className="doc-slots__day">
            <h4>{longDate(group.date)}</h4>
            <ul>
              {group.items.map((slot) => (
                <li key={slot.id ?? `${slot.date}-${slot.startTime}`} className={`doc-slots__chip${slot.isBooked ? ' is-booked' : ''}`}>
                  <Clock size={14} aria-hidden="true" />
                  <span className="doc-slots__chip-time">{clock12(slot.startTime)}</span>
                  <small>{slot.durationMinutes} min</small>
                  {slot.isBooked && <span className="doc-slots__chip-booked">Booked</span>}
                  <button type="button" className="doc-slots__chip-x" onClick={() => remove(slot)} aria-label={`Delete ${clock12(slot.startTime)} on ${longDate(slot.date)}`}>
                    <Trash2 size={13} aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>
          </section>
        ))}

        <p className="doc-slots__foot">
          Booking state is read-only here: a slot turns Booked when the app takes it. Deleting a time removes it
          from what the app can offer.
        </p>
      </div>
    </div>
  );
}
