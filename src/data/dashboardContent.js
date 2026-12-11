// الفئات العمرية: key هي اللي بتظهر في الرابط /dashboard/3-5 وهي نفسها اللي بتتبعت للـ API.
// theme = مجموعة ألوان الكروت (a أو b)، pageTitle = العنوان في الشريط العلوي.
export const AGE_GROUPS = [
  { key: '3-5', label: 'Dashboard 3-5', title: '3-5', pageTitle: 'Dashboard 3-5', theme: 'a',
    hero: '/images/dash-boy-3-5.png', welcome: 'Welcome to Bright Steps', tagline: 'Always stay updated in your student portal' },
  { key: '5-8', label: 'Dashboard 6-8', title: '6-8', pageTitle: 'Dashboard 6-8', theme: 'b',
    hero: '/images/dash-girl-5-8.png', welcome: 'Welcome to Bright Steps', tagline: 'Always stay updated in your student portal' },
  { key: '8-12', label: 'Dashboard 9-12', title: '9-12', pageTitle: 'Dashboard 9-12', theme: 'a',
    hero: '/images/dash-boy-8-12.png', welcome: 'Welcome to Bright Steps', tagline: 'Always stay updated in your student portal' },
  { key: 'special-needs', label: 'Special Needs', title: 'Special Needs', pageTitle: 'Dashboard Special Needs', theme: 'a',
    hero: '/images/dash-special-needs.png', welcome: 'Welcome to Special Needs Dashboard', tagline: 'Always stay updated with your student portal statistics' },
];
