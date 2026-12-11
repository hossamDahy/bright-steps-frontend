import { Check } from 'lucide-react';
import { AVATARS } from './avatars.js';

// شبكة "Choose Your account picture": 6 صور دائرية، المختارة عليها علامة صح كحلي (زي التصميم).
export default function AvatarPicker({ value, onChange }) {
  return (
    <div className="cp-picker__grid" role="radiogroup" aria-label="Choose your account picture">
      {AVATARS.map((a) => {
        const selected = Number(a.id) === Number(value);
        return (
          <button
            key={a.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={a.label}
            className={`cp-av${selected ? ' is-selected' : ''}`}
            onClick={() => onChange(a.id)}
          >
            <img src={a.src} alt="" />
            {selected && (
              <span className="cp-av__check" aria-hidden="true"><Check size={15} strokeWidth={3} /></span>
            )}
          </button>
        );
      })}
    </div>
  );
}
