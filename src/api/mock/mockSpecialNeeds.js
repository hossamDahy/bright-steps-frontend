// محتوى تجريبي (Autism كامل بنص التصميم، والباقي مختصر). التعديلات بتتحفظ في localStorage.
const delay = (ms = 300) => new Promise((r) => setTimeout(r, ms));
const KEY = 'bs_mock_special_needs';

const SEED = {
  autism: {
    about: 'Autism Spectrum Disorder (ASD) is a developmental condition that affects communication, social interaction, and behavior. It can appear in early childhood and may vary from one child to another.',
    signs: '- Limited eye contact or lack of response to their name.\n- Difficulty with social interaction (e.g., not interested in other children).\n- Repetitive behaviors (e.g., hand flapping, lining up toys).\n- Delayed speech or unusual language (e.g., repeating words).\n- Difficulty understanding emotions or expressing feelings.',
    challenges: '- Communication difficulties.\n- Social interaction challenges.\n- Sensory sensitivities.\n- Learning differences.',
    tips: '- Use simple and clear language.\n- Encourage social play.\n- Create a calm and structured routine.\n- Celebrate small achievements.',
  },
  'down-syndrome': { about: 'Down syndrome is a genetic condition caused by an extra copy of chromosome 21. Every child has their own strengths and pace.' },
  adhd: { about: 'ADHD affects attention, activity level, and impulse control. It can continue with the right support over time.' },
  'speech-delay': { about: 'A speech delay means a child is not using words or sounds at the level expected for their age.' },
};

const readEdits = () => { try { return JSON.parse(localStorage.getItem(KEY)) ?? {}; } catch { return {}; } };

export const mockSpecialNeeds = {
  async get(condition) {
    await delay();
    const merged = { ...(SEED[condition] ?? {}), ...(readEdits()[condition] ?? {}) };
    return Object.entries(merged).map(([section, body]) => ({ section, body, updatedAt: new Date().toISOString() }));
  },
  async save(condition, section, body) {
    await delay();
    const edits = readEdits();
    edits[condition] = { ...(edits[condition] ?? {}), [section]: body };
    localStorage.setItem(KEY, JSON.stringify(edits));
  },
};
