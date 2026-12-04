/* Kalima — prayer times, Qibla and calendar alerts. Calculated on the phone with adhan (MIT). */
(function (root) {
  'use strict';
  const A = root.adhan;
  const KAABA = { lat: 21.4225, lng: 39.8262 };
  const CITIES = [
    ['Ajman', 25.4052, 55.5136, 'Asia/Dubai'], ['Dubai', 25.2048, 55.2708, 'Asia/Dubai'], ['Sharjah', 25.3463, 55.4209, 'Asia/Dubai'],
    ['Abu Dhabi', 24.4539, 54.3773, 'Asia/Dubai'], ['Al Ain', 24.2075, 55.7447, 'Asia/Dubai'], ['Umm Al Quwain', 25.5647, 55.5552, 'Asia/Dubai'],
    ['Ras Al Khaimah', 25.8007, 55.9762, 'Asia/Dubai'], ['Fujairah', 25.1288, 56.3265, 'Asia/Dubai'],
    ['Makkah', 21.3891, 39.8579, 'Asia/Riyadh'], ['Madinah', 24.5247, 39.5692, 'Asia/Riyadh'], ['Riyadh', 24.7136, 46.6753, 'Asia/Riyadh'], ['Jeddah', 21.4858, 39.1925, 'Asia/Riyadh'],
    ['Doha', 25.2854, 51.531, 'Asia/Qatar'], ['Kuwait City', 29.3759, 47.9774, 'Asia/Kuwait'], ['Manama', 26.2285, 50.586, 'Asia/Bahrain'], ['Muscat', 23.588, 58.3829, 'Asia/Muscat'],
    ['Cairo', 30.0444, 31.2357, 'Africa/Cairo'], ['Khartoum', 15.5007, 32.5599, 'Africa/Khartoum'], ['Amman', 31.9454, 35.9284, 'Asia/Amman'], ['Jerusalem', 31.7683, 35.2137, 'Asia/Jerusalem'],
    ['Gaza', 31.5017, 34.4668, 'Asia/Gaza'], ['Istanbul', 41.0082, 28.9784, 'Europe/Istanbul'], ['London', 51.5072, -0.1276, 'Europe/London'],
    ['Berlin', 52.52, 13.405, 'Europe/Berlin'], ['Hamburg', 53.5511, 9.9937, 'Europe/Berlin'], ['Hannover', 52.3759, 9.732, 'Europe/Berlin'], ['Munich', 48.1351, 11.582, 'Europe/Berlin'],
    ['Frankfurt', 50.1109, 8.6821, 'Europe/Berlin'], ['Cologne', 50.9375, 6.9603, 'Europe/Berlin'], ['Paris', 48.8566, 2.3522, 'Europe/Paris'],
    ['New York', 40.7128, -74.006, 'America/New_York'], ['Toronto', 43.6532, -79.3832, 'America/Toronto'], ['Karachi', 24.8607, 67.0011, 'Asia/Karachi'],
    ['Lahore', 31.5204, 74.3587, 'Asia/Karachi'], ['Delhi', 28.6139, 77.209, 'Asia/Kolkata'], ['Dhaka', 23.8103, 90.4125, 'Asia/Dhaka'],
    ['Kuala Lumpur', 3.139, 101.6869, 'Asia/Kuala_Lumpur'], ['Jakarta', -6.2088, 106.8456, 'Asia/Jakarta']
  ].map(([name, lat, lng, tz]) => ({ name, lat, lng, tz }));

  const METHODS = [
    ['auto', 'Automatic for your location'], ['uae', 'UAE (IACAD Dubai)'], ['UmmAlQura', 'Umm al-Qura, Makkah'], ['MuslimWorldLeague', 'Muslim World League'],
    ['Egyptian', 'Egyptian General Authority'], ['Karachi', 'University of Karachi'], ['Qatar', 'Qatar'], ['Kuwait', 'Kuwait'],
    ['MoonsightingCommittee', 'Moonsighting Committee'], ['NorthAmerica', 'ISNA (North America)'], ['Turkey', 'Diyanet (Turkey)'], ['Singapore', 'Singapore']
  ];
  const NAMES = { fajr: 'Fajr', sunrise: 'Sunrise', dhuhr: 'Dhuhr', asr: 'Asr', maghrib: 'Maghrib', isha: 'Isha' };
  const AR = { fajr: 'الفجر', sunrise: 'الشروق', dhuhr: 'الظهر', asr: 'العصر', maghrib: 'المغرب', isha: 'العشاء' };
  const ORDER = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
  const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  const rad = (d) => d * Math.PI / 180;
  function distanceKm(a, b) { const R = 6371, dLat = rad(b.lat - a.lat), dLng = rad(b.lng - a.lng); const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(dLng / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); }
  function nearestCity(lat, lng) { let best = null, bd = 1e9; for (const c of CITIES) { const d = distanceKm({ lat, lng }, c); if (d < bd) { bd = d; best = c; } } return { city: best, km: bd }; }
  function autoMethod(lat, lng) {
    if (lat > 24.4 && lat < 26.3 && lng > 50.7 && lng < 51.65) return 'Qatar';
    if (lat > 22 && lat < 26.6 && lng >= 51.65 && lng < 56.6) return 'uae';
    if (lat > 16 && lat < 32.5 && lng > 34.5 && lng < 55.7) return 'UmmAlQura';
    if (lat > 28.5 && lat < 30.2 && lng > 46.5 && lng < 48.5) return 'Kuwait';
    if (lat > 22 && lat < 31.7 && lng > 24.7 && lng < 35) return 'Egyptian';
    if (lat > 23.5 && lat < 37.1 && lng > 60.8 && lng < 77.9) return 'Karachi';
    if (lat > 35.8 && lat < 42.2 && lng > 25.6 && lng < 44.9) return 'Turkey';
    if (lng < -50 && lat > 15) return 'NorthAmerica';
    return 'MuslimWorldLeague';
  }
  function params(loc, opts) {
    const m = opts.method && opts.method !== 'auto' ? opts.method : autoMethod(loc.lat, loc.lng);
    let p;
    if (m === 'uae') { // adhan's Dubai method, nudged to match IACAD's published times
      p = A.CalculationMethod.Dubai();
      p.adjustments = { fajr: -1, sunrise: -1, dhuhr: -1, asr: -2, maghrib: 1, isha: 0 };
    } else p = A.CalculationMethod[m]();
    p.madhab = opts.madhab === 'hanafi' ? A.Madhab.Hanafi : A.Madhab.Shafi;
    if (Math.abs(loc.lat) > 48) p.highLatitudeRule = A.HighLatitudeRule.recommended(new A.Coordinates(loc.lat, loc.lng));
    const adj = opts.adjust || {};
    for (const k of ORDER) if (adj[k]) p.adjustments[k] = (p.adjustments[k] || 0) + adj[k];
    return { p, method: m };
  }
  function times(loc, date, opts) {
    const { p, method } = params(loc, opts || {});
    const t = new A.PrayerTimes(new A.Coordinates(loc.lat, loc.lng), date, p);
    const out = {}; for (const k of ORDER) out[k] = t[k];
    return { times: out, method };
  }
  // the next prayer (not sunrise) from now, looking into tomorrow if needed
  function next(loc, opts, now = new Date()) {
    const today = times(loc, now, opts).times;
    for (const k of PRAYERS) if (today[k] > now) return { key: k, at: today[k] };
    const tm = new Date(now); tm.setDate(tm.getDate() + 1);
    return { key: 'fajr', at: times(loc, tm, opts).times.fajr };
  }
  function current(loc, opts, now = new Date()) {
    const t = times(loc, now, opts).times; let cur = null;
    for (const k of PRAYERS) if (t[k] <= now) cur = k;
    if (cur === 'fajr' && t.sunrise <= now) cur = null; // between sunrise and dhuhr there is no current prayer
    return cur;
  }
  function qibla(loc) { return A.Qibla(new A.Coordinates(loc.lat, loc.lng)); }
  function hijri(date = new Date()) {
    try { return new Intl.DateTimeFormat('en-GB-u-ca-islamic-umalqura', { day: 'numeric', month: 'long', year: 'numeric' }).format(date); }
    catch (e) { return ''; }
  }
  function hijriAr(date = new Date()) {
    try { return new Intl.DateTimeFormat('ar-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'long', year: 'numeric' }).format(date); }
    catch (e) { return ''; }
  }

  // Calendar file: one event per prayer with an alert at the exact time
  function ics(loc, opts, startDate, days, label) {
    const pad = (n) => String(n).padStart(2, '0');
    const utc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const stamp = utc(new Date());
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kalima//Prayer times//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:Prayer times (${label})`, 'REFRESH-INTERVAL;VALUE=DURATION:P7D', 'X-PUBLISHED-TTL:P7D'];
    const d0 = new Date(startDate); d0.setHours(12, 0, 0, 0);
    for (let i = 0; i < days; i++) {
      const day = new Date(d0); day.setDate(d0.getDate() + i);
      const t = times(loc, day, opts).times;
      for (const k of PRAYERS) {
        const s = t[k], e = new Date(s.getTime() + 10 * 60000);
        lines.push('BEGIN:VEVENT', `UID:kalima-${k}-${utc(s)}-${loc.lat.toFixed(2)}${loc.lng.toFixed(2)}`, `DTSTAMP:${stamp}`, `DTSTART:${utc(s)}`, `DTEND:${utc(e)}`,
          `SUMMARY:${NAMES[k]} (${AR[k]})`, `LOCATION:${label}`, 'TRANSP:TRANSPARENT',
          'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${NAMES[k]} prayer time`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
      }
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  // Daily reminders for the morning adhkar (20 min after Fajr) and evening adhkar (15 min after Asr)
  function icsAdhkar(loc, opts, startDate, days, label) {
    const pad = (n) => String(n).padStart(2, '0');
    const utc = (d) => `${d.getUTCFullYear()}${pad(d.getUTCMonth() + 1)}${pad(d.getUTCDate())}T${pad(d.getUTCHours())}${pad(d.getUTCMinutes())}00Z`;
    const stamp = utc(new Date());
    const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kalima//Adhkar reminders//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH', `X-WR-CALNAME:Adhkar reminders (${label})`, 'REFRESH-INTERVAL;VALUE=DURATION:P7D', 'X-PUBLISHED-TTL:P7D'];
    const d0 = new Date(startDate); d0.setHours(12, 0, 0, 0);
    for (let i = 0; i < days; i++) {
      const day = new Date(d0); day.setDate(d0.getDate() + i);
      const t = times(loc, day, opts).times;
      for (const [k, at, title, desc] of [['m', new Date(t.fajr.getTime() + 20 * 60000), 'Morning adhkar', 'Time for the morning adhkar, until sunrise'], ['e', new Date(t.asr.getTime() + 15 * 60000), 'Evening adhkar', 'Time for the evening adhkar, until sunset']]) {
        const e = new Date(at.getTime() + 15 * 60000);
        lines.push('BEGIN:VEVENT', `UID:kalima-adhkar-${k}-${utc(at)}-${loc.lat.toFixed(2)}${loc.lng.toFixed(2)}`, `DTSTAMP:${stamp}`, `DTSTART:${utc(at)}`, `DTEND:${utc(e)}`,
          `SUMMARY:${title}`, `LOCATION:${label}`, 'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${desc}`, 'TRIGGER:PT0M', 'END:VALARM', 'END:VEVENT');
      }
    }
    lines.push('END:VCALENDAR');
    return lines.join('\r\n') + '\r\n';
  }

  const Prayer = { CITIES, METHODS, NAMES, AR, ORDER, PRAYERS, KAABA, times, next, current, qibla, hijri, hijriAr, nearestCity, distanceKm, autoMethod, ics, icsAdhkar };
  if (typeof module !== 'undefined') module.exports = Prayer; else root.Prayer = Prayer;
})(typeof window !== 'undefined' ? window : globalThis);
