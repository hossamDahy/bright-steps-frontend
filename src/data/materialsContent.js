// الشروط والفئات العمرية لشاشة المواد: مصدر واحد بدل ما القيم تتكرر في كل صفحة.
// key هو اللي بيتبعت للـ API وهو نفسه اللي في الرابط.
export const MATERIAL_CONDITIONS = [
  {
    key: 'down-syndrome',
    color: '#D7E8FA',
    label: 'Down Syndrome',
    short: 'Materials for children with Down Syndrome.',
    line: 'A genetic condition that causes developmental delays and unique strengths.',
    img: '/images/materials/down.png',
    tone: 'blue',
  },
  {
    key: 'autism',
    color: '#E1DCFA',
    label: 'Autism',
    short: 'Materials for children with autism.',
    line: 'A complex condition that affects communication, social interaction and behavior.',
    img: '/images/materials/autism.png',
    tone: 'pink',
  },
  {
    key: 'adhd',
    color: '#FAF8C7',
    label: 'ADHD',
    short: 'Materials for children with ADHD.',
    line: 'A neurodevelopmental condition that affects attention, impulse control and activity levels.',
    img: '/images/materials/adhd.png',
    tone: 'cream',
  },
  {
    key: 'speech-delay',
    color: '#CEEAF5',
    label: 'Speech Delay',
    short: 'Materials for children with speech delay.',
    line: 'A delay in developing speech and language skills compared to other children.',
    img: '/images/materials/speech.png',
    tone: 'mint',
  },
];

// سطر البانر في شاشة الحالة: نفس سطر الفيجما لكل الحالات.
export const CONDITION_BANNER_LINE = 'Understanding your child. Supporting every step.';

export const MATERIAL_AGE_GROUPS = [
  { key: '3-5', label: '3-5 Years', line: 'Play, learn and grow!', img: '/images/materials/boy35.png' },
  { key: '6-8', label: '6-8 Years', line: 'Build skills and confidence!', img: '/images/materials/girl68.png' },
  { key: '9-12', label: '9-12 Years', line: 'Challenge and achieve more!', img: '/images/materials/boy9.png' },
];

export const findCondition = (key) => MATERIAL_CONDITIONS.find((c) => c.key === key) ?? null;
export const findAgeGroup = (key) => MATERIAL_AGE_GROUPS.find((a) => a.key === key) ?? null;
