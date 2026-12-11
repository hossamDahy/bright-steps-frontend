import { Bell } from 'lucide-react';
import { Link } from 'react-router-dom';
import UserNavbar from '../components/layout/UserNavbar.jsx';
import MaterialsSection from '../components/user/MaterialsSection.jsx';
import '../components/user/userhome.css';

// كروت الوصول السريع: بيانات في مصفوفة وmap، فإضافة كارت جديد = سطر واحد (زي ما أضفنا Child's Assessment).
// tint = لون خلفية الكارت (معرّف في الـ CSS).
const QUICK_LINKS = [
  { title: 'Child’s Profile', text: 'Track the child’s condition and development', img: '/images/user-child.png', tint: 'blue', to: '/child-profile' },
  { title: 'Doctors', text: 'Choose your suitable doctor', img: '/images/user-doctor.png', tint: 'pink' },
  { title: 'Games', text: 'Interactive games to develop communication skills', img: '/images/user-games.png', tint: 'cream' },
  { title: 'Child’s Assessment', text: 'Easily assess your child’s skills', img: '/images/user-assessment.png', tint: 'lavender' },
];

export default function UserHomePage() {
  return (
    <div className="uhome">
      <UserNavbar />
      <main className="container uhome__main">
        <section className="uhome__welcome">
          {/* مجموعة اليسار: اللوجو + الولد، زي التصميم الجديد */}
          <div className="uhome__brand">
            <img className="uhome__logo" src="/images/logo.png" alt="Bright Steps" />
            <img className="uhome__kid" src="/images/user-welcome-kid.png" alt="" />
          </div>
          <div className="uhome__text">
            <h1>Welcome</h1>
            <p>“Together, we give every child a chance to communicate and express themselves.”</p>
          </div>
          {/* النقطة الحمرا = إشعارات جديدة (هتتحكم فيها بيانات الـ API بعدين) */}
          <button type="button" className="uhome__bell" aria-label="Notifications">
            <Bell size={34} aria-hidden="true" /><span className="uhome__dot" />
          </button>
        </section>

        <section className="uhome__panel">
          <div className="uhome__cards">
            {QUICK_LINKS.map((q) => (q.to ? (
              <Link key={q.title} to={q.to} className={`uhome__card uhome__card--${q.tint}`}>
                <img src={q.img} alt="" />
                <strong>{q.title}</strong>
                <span>{q.text}</span>
              </Link>
            ) : (
              <button key={q.title} type="button" className={`uhome__card uhome__card--${q.tint}`}>
                <img src={q.img} alt="" />
                <strong>{q.title}</strong>
                <span>{q.text}</span>
              </button>
            )))}
          </div>
          <div className="uhome__promo">
            <img src="/images/user-promo.png" alt="" />
            <p>Every word ....is a big step because communication is the key to their world</p>
          </div>
        </section>
        <MaterialsSection />
      </main>
    </div>
  );
}
