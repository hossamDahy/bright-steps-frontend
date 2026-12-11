// صور الحساب الستة اللي في فريم "Kids Profile" — AvatarId في جدول Children بيشاور على واحد منهم.
// الترتيب هنا = ترتيب الشبكة في التصميم (صف أول: روبوت، بنت، ولد / صف تاني: أسد، أرنب، سلحفاة).
export const AVATARS = [
  { id: 1, label: 'Robot', src: '/images/avatars/robot.png' },
  { id: 2, label: 'Girl', src: '/images/avatars/girl.png' },
  { id: 3, label: 'Boy', src: '/images/avatars/boy.png' },
  { id: 4, label: 'Lion', src: '/images/avatars/lion.png' },
  { id: 5, label: 'Rabbit', src: '/images/avatars/rabbit.png' },
  { id: 6, label: 'Turtle', src: '/images/avatars/turtle.png' },
];

// لو AvatarId مش موجود أو غريب، نرجع صورة افتراضية (الولد) بدل ما الصورة تبقى مكسورة
export const avatarSrc = (id) => (AVATARS.find((a) => Number(a.id) === Number(id)) ?? AVATARS[2]).src;
