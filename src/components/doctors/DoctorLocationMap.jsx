import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import './doctor-map.css';

// خريطة اختيار مكان العيادة: بتظهر في نافذة إضافة الدكتور ونافذة التعديل (نفس الفورم).
// تدوس على المكان بالظبط على الخريطة → الإحداثيات تتحط لوحدها في خانتي Latitude و Longitude
// اللي فوق، والاتنين بيتحفظوا مع باقي الفورم زي أي حقل تاني.
const EGYPT_CENTER = [26.8206, 30.8025]; // وسط مصر: نقطة بداية معقولة قبل ما تختار
const DEFAULT_ZOOM = 6;
const PIN_ZOOM = 17;

// 6 أرقام عشرية ≈ 11 سم على الأرض: أدق من أي اختيار بالماوس، ومن غير أرقام زيادة بلا معنى
const toCoord = (v) => String(Number(Number(v).toFixed(6)));

const num = (v) => {
  if (v === '' || v === null || v === undefined) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
};

// الدبوس مرسوم بالـ CSS: ملفات أيقونات Leaflet الافتراضية بتتكسر مع Vite
const pinIcon = L.divIcon({
  className: 'docmap__pinwrap',
  html: '<span class="docmap__pin"></span>',
  iconSize: [26, 26],
  iconAnchor: [13, 13],
});

export default function DoctorLocationMap({ latitude, longitude, onChange }) {
  const boxRef = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  useEffect(() => {
    const box = boxRef.current;
    if (!box || mapRef.current) return;

    const lat0 = num(latitude);
    const lng0 = num(longitude);
    const hasPin = lat0 !== null && lng0 !== null;

    const map = L.map(box, {
      center: hasPin ? [lat0, lng0] : EGYPT_CENTER,
      zoom: hasPin ? PIN_ZOOM : DEFAULT_ZOOM,
      scrollWheelZoom: true,
      worldCopyJump: true,
    });

    // بلاطات OpenStreetMap: مفتوحة ومجانية ومحتاجة نت (لو النت وقع الخريطة بتفضل شغالة والنقر بيسجل)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap',
    }).addTo(map);

    const marker = L.marker(hasPin ? [lat0, lng0] : EGYPT_CENTER, {
      draggable: true,
      icon: pinIcon,
      keyboard: false,
      autoPan: true,
    });
    if (hasPin) marker.addTo(map);

    map.on('click', (e) => {
      marker.setLatLng([e.latlng.lat, e.latlng.lng]);
      if (!map.hasLayer(marker)) marker.addTo(map);
      onChangeRef.current({ latitude: toCoord(e.latlng.lat), longitude: toCoord(e.latlng.lng) });
    });

    marker.on('dragend', () => {
      const p = marker.getLatLng();
      onChangeRef.current({ latitude: toCoord(p.lat), longitude: toCoord(p.lng) });
    });

    mapRef.current = map;
    markerRef.current = marker;

    // الخريطة جوه مودال: بنحسب مقاسها بعد ما الـ layout يستقر، وبعد أي تغيير في مقاس النافذة
    const fix = () => map.invalidateSize();
    const t = setTimeout(fix, 150);
    window.addEventListener('resize', fix);
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(fix) : null;
    if (ro) ro.observe(box);

    return () => {
      clearTimeout(t);
      window.removeEventListener('resize', fix);
      if (ro) ro.disconnect();
      map.remove();
      mapRef.current = null;
      markerRef.current = null;
    };
    // مرة واحدة عند الفتح. القيم بعد كده بتتزامن في الـ effect التاني تحت.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // لو المستخدم كتب الإحداثيات بإيده في الخانتين، الدبوس بيتحرك معاهم
  useEffect(() => {
    const map = mapRef.current;
    const marker = markerRef.current;
    if (!map || !marker) return;
    const lat = num(latitude);
    const lng = num(longitude);
    if (lat === null || lng === null) return;
    const cur = marker.getLatLng();
    if (Math.abs(cur.lat - lat) < 1e-7 && Math.abs(cur.lng - lng) < 1e-7) return;
    marker.setLatLng([lat, lng]);
    if (!map.hasLayer(marker)) marker.addTo(map);
    map.panTo([lat, lng]);
  }, [latitude, longitude]);

  return (
    <div className="docmap">
      <div className="docmap__canvas" ref={boxRef} role="application" aria-label="Map: click the clinic location" />
      <p className="docmap__help">
        Click the exact clinic spot on the map, or drag the pin to adjust. Latitude and Longitude above fill in
        automatically, and both are saved with the rest of the form.
      </p>
    </div>
  );
}
