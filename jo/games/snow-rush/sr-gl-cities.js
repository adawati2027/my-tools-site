/* Snow Rush — city data (names, house style, landmarks, palette). Add a city = add one line. */
(function (SR) {
'use strict';
var CITY_SECONDS = 60;
var D = SR.cityData = { SEC: CITY_SECONDS, EDGE: 0.55, TILT_H: 0.3, TILT_L: 0.22 };
/* landmark metrics: d = half depth (toward/away from the road), w = half width (along the road) — world units */
D.LM = {
  arc: { d: 1.8, w: 2.8 }, towerbridge: { d: 1.2, w: 9 }, londoneye: { d: 2, w: 4.6 }, pantheon: { d: 3.4, w: 3.8 }, cairotower: { d: 2, w: 2 }, alalam: { d: 3, w: 6 }, faisaliah: { d: 2.2, w: 2.2 }, capitol: { d: 3, w: 7.3 }, fernsehturm: { d: 1.5, w: 1.5 }, kamosque: { d: 4, w: 6.2 }, merlion: { d: 3, w: 2.8 }, burjalarab: { d: 2.2, w: 4 },
  romanTheatre: { d: 5, w: 7 }, petra: { d: 4, w: 7 }, jerash: { d: 2.5, w: 9 }, hercules: { d: 3, w: 4.5 }, qaboos: { d: 7, w: 8 }, kingdom: { d: 2.5, w: 3.5 }, zayed: { d: 8, w: 10 }, burj: { d: 2.5, w: 2.5 },
  kuwait: { d: 2.2, w: 3 }, aspire: { d: 2.2, w: 2.2 }, bwtc: { d: 2.5, w: 6 }, pyramids: { d: 7, w: 9 }, shaheed: { d: 5, w: 5 }, umayyad: { d: 8, w: 9 },
  alamin: { d: 6, w: 6 }, domerock: { d: 5, w: 5 }, hassan: { d: 3, w: 3 }, maqam: { d: 3.5, w: 3.5 }, babbahr: { d: 1.5, w: 4 }, marcus: { d: 2.5, w: 3.5 },
  palace: { d: 5, w: 8 }, babyemen: { d: 1.5, w: 5 }, anitkabir: { d: 6, w: 9 }, azadi: { d: 3.5, w: 5 }, faisal: { d: 7, w: 8 }, indiagate: { d: 2.5, w: 4 },
  ahsan: { d: 4, w: 7 }, boudha: { d: 5, w: 5 }, lotus: { d: 2.5, w: 2.5 }, tvtower: { d: 2.5, w: 2.5 }, templeheaven: { d: 5, w: 5 }, nseoul: { d: 2.2, w: 2.2 },
  tokyotower: { d: 3, w: 3 }, watarun: { d: 4, w: 4 }, petronas: { d: 2.5, w: 5.5 }, monas: { d: 3, w: 3 }, onepillar: { d: 2.5, w: 2.5 }, mbs: { d: 2.5, w: 6 },
  colosseum: { d: 6, w: 7 }, eiffel: { d: 4, w: 4 }, bigben: { d: 1.8, w: 1.8 }, brandenburg: { d: 2, w: 6 }, stbasil: { d: 4, w: 4 }, parthenon: { d: 4, w: 7 },
  washmon: { d: 1.8, w: 1.8 }, angel: { d: 2, w: 2 }, obelisco: { d: 1.8, w: 1.8 }, brasilia: { d: 4.5, w: 4.5 }, kicc: { d: 3, w: 3 }
};
D.LMN = {
  arc: ['Arc de Triomphe', 'قوس النصر'], towerbridge: ['Tower Bridge', 'جسر البرج'], londoneye: ['London Eye', 'عين لندن'], pantheon: ['Pantheon', 'البانثيون'], cairotower: ['Cairo Tower', 'برج القاهرة'], alalam: ['Al Alam Palace', 'قصر العلم'], faisaliah: ['Faisaliah Tower', 'برج الفيصلية'], capitol: ['US Capitol', 'مبنى الكابيتول'], fernsehturm: ['Berlin TV Tower', 'برج التلفزيون ببرلين'], kamosque: ['King Abdullah I Mosque', 'مسجد الملك عبدالله الأول'], merlion: ['Merlion', 'تمثال الميرليون'], burjalarab: ['Burj Al Arab', 'برج العرب'],
  romanTheatre: ['Roman Theatre', 'المدرج الروماني'], petra: ['Petra – The Treasury', 'البتراء – الخزنة'], jerash: ['Jerash – Hadrian’s Arch', 'جرش – قوس هادريان'], hercules: ['Temple of Hercules', 'معبد هرقل'],
  qaboos: ['Sultan Qaboos Grand Mosque', 'جامع السلطان قابوس الأكبر'], kingdom: ['Kingdom Centre', 'برج المملكة'], zayed: ['Sheikh Zayed Grand Mosque', 'جامع الشيخ زايد الكبير'], burj: ['Burj Khalifa', 'برج خليفة'],
  kuwait: ['Kuwait Towers', 'أبراج الكويت'], aspire: ['Aspire Tower', 'برج أسباير'], bwtc: ['Bahrain World Trade Center', 'مركز البحرين التجاري العالمي'], pyramids: ['Pyramids of Giza', 'أهرامات الجيزة'],
  shaheed: ['Al-Shaheed Monument', 'نصب الشهيد'], umayyad: ['Umayyad Mosque', 'الجامع الأموي'], alamin: ['Mohammad Al-Amin Mosque', 'مسجد محمد الأمين'], domerock: ['Dome of the Rock', 'قبة الصخرة'],
  hassan: ['Hassan Tower', 'صومعة حسان'], maqam: ['Maqam Echahid', 'مقام الشهيد'], babbahr: ['Bab el Bhar', 'باب البحر'], marcus: ['Arch of Marcus Aurelius', 'قوس ماركوس أوريليوس'],
  palace: ['Presidential Palace', 'القصر الجمهوري'], babyemen: ['Bab al-Yaman', 'باب اليمن'], anitkabir: ['Anıtkabir', 'أنيتكابير'], azadi: ['Azadi Tower', 'برج آزادي'],
  faisal: ['Faisal Mosque', 'مسجد فيصل'], indiagate: ['India Gate', 'بوابة الهند'], ahsan: ['Ahsan Manzil', 'قصر أحسن منزل'], boudha: ['Boudhanath Stupa', 'ستوبا بوداناث'],
  lotus: ['Lotus Tower', 'برج اللوتس'], tvtower: ['Tashkent TV Tower', 'برج طشقند التلفزيوني'], templeheaven: ['Temple of Heaven', 'معبد السماء'], nseoul: ['N Seoul Tower', 'برج إن سيول'],
  tokyotower: ['Tokyo Tower', 'برج طوكيو'], watarun: ['Wat Arun', 'وات أرون'], petronas: ['Petronas Towers', 'برجا بتروناس'], monas: ['National Monument (Monas)', 'النصب الوطني (موناس)'],
  onepillar: ['One Pillar Pagoda', 'باغودا العمود الواحد'], mbs: ['Marina Bay Sands', 'مارينا باي ساندز'], colosseum: ['Colosseum', 'الكولوسيوم'], eiffel: ['Eiffel Tower', 'برج إيفل'],
  bigben: ['Big Ben', 'بيغ بن'], brandenburg: ['Brandenburg Gate', 'بوابة براندنبورغ'], stbasil: ['St Basil’s Cathedral', 'كاتدرائية القديس باسيل'], parthenon: ['Parthenon', 'البارثينون'],
  washmon: ['Washington Monument', 'نصب واشنطن'], angel: ['Angel of Independence', 'نصب الاستقلال'], obelisco: ['Obelisco', 'المسلة'], brasilia: ['Brasília Cathedral', 'كاتدرائية برازيليا'],
  kicc: ['Kenyatta Conference Centre', 'مركز كينياتا للمؤتمرات']
};
/* k key, en, ar, cc (ISO code of the country this is the capital of), hs house style, lm landmarks, tr trees (pine|mix|bare|palm), ac sign accent colour */
var L = [
  ['amman', 'Amman', 'عمّان', 'JO', 'limestone', ['romanTheatre', 'petra', 'jerash', 'hercules', 'kamosque'], 'mix', '#2d7a55'],
  ['muscat', 'Muscat', 'مسقط', 'OM', 'omani', ['qaboos', 'alalam'], 'palm', '#b3262e'],
  ['riyadh', 'Riyadh', 'الرياض', 'SA', 'najdi', ['kingdom', 'faisaliah'], 'palm', '#1f7a4a'],
  ['abudhabi', 'Abu Dhabi', 'أبوظبي', 'AE', 'glass', ['zayed'], 'palm', '#1f6f8b'],
  ['dubai', 'Dubai', 'دبي', 'AE', 'glass', ['burj', 'burjalarab'], 'palm', '#c27a1a'],
  ['kuwait', 'Kuwait City', 'مدينة الكويت', 'KW', 'glass', ['kuwait'], 'palm', '#1f5fa8'],
  ['doha', 'Doha', 'الدوحة', 'QA', 'glass', ['aspire'], 'palm', '#8a1f4a'],
  ['manama', 'Manama', 'المنامة', 'BH', 'glass', ['bwtc'], 'palm', '#b02a2a'],
  ['cairo', 'Cairo', 'القاهرة', 'EG', 'cairo', ['pyramids', 'cairotower'], 'palm', '#c28a1a'],
  ['baghdad', 'Baghdad', 'بغداد', 'IQ', 'adobe', ['shaheed'], 'palm', '#1f7a6a'],
  ['damascus', 'Damascus', 'دمشق', 'SY', 'levant', ['umayyad'], 'mix', '#7a2a2a'],
  ['beirut', 'Beirut', 'بيروت', 'LB', 'redroof', ['alamin'], 'mix', '#b02a2a'],
  ['jerusalem', 'Jerusalem', 'القدس', 'PS', 'jerusalem', ['domerock'], 'mix', '#1f5f8a'],
  ['rabat', 'Rabat', 'الرباط', 'MA', 'maghreb', ['hassan'], 'palm', '#a8301f'],
  ['algiers', 'Algiers', 'الجزائر', 'DZ', 'maghreb', ['maqam'], 'mix', '#1f7a4a'],
  ['tunis', 'Tunis', 'تونس', 'TN', 'maghreb', ['babbahr'], 'palm', '#b02a2a'],
  ['tripoli', 'Tripoli', 'طرابلس', 'LY', 'maghreb', ['marcus'], 'palm', '#2a6a3a'],
  ['khartoum', 'Khartoum', 'الخرطوم', 'SD', 'weathered', ['palace'], 'palm', '#2a5f9a'],
  ['sanaa', 'Sanaa', 'صنعاء', 'YE', 'sanaa', ['babyemen'], 'bare', '#8a2a2a'],
  ['ankara', 'Ankara', 'أنقرة', 'TR', 'redroof', ['anitkabir'], 'mix', '#c0262e'],
  ['tehran', 'Tehran', 'طهران', 'IR', 'adobe', ['azadi'], 'bare', '#1f7a4a'],
  ['islamabad', 'Islamabad', 'إسلام آباد', 'PK', 'indian', ['faisal'], 'mix', '#1f6a3a'],
  ['delhi', 'New Delhi', 'نيودلهي', 'IN', 'indian', ['indiagate'], 'palm', '#e07a1a'],
  ['dhaka', 'Dhaka', 'دكا', 'BD', 'weathered', ['ahsan'], 'palm', '#1f7a4a'],
  ['kathmandu', 'Kathmandu', 'كاتماندو', 'NP', 'newari', ['boudha'], 'mix', '#b0262e'],
  ['colombo', 'Colombo', 'كولومبو', 'LK', 'tropic', ['lotus'], 'palm', '#8a1f2a'],
  ['tashkent', 'Tashkent', 'طشقند', 'UZ', 'slab', ['tvtower'], 'bare', '#1f6fa8'],
  ['beijing', 'Beijing', 'بكين', 'CN', 'china', ['templeheaven'], 'bare', '#c0262e'],
  ['seoul', 'Seoul', 'سيول', 'KR', 'glass', ['nseoul'], 'mix', '#2a5fa8'],
  ['tokyo', 'Tokyo', 'طوكيو', 'JP', 'japan', ['tokyotower'], 'mix', '#c0262e'],
  ['bangkok', 'Bangkok', 'بانكوك', 'TH', 'tropic', ['watarun'], 'palm', '#c28a1a'],
  ['kualalumpur', 'Kuala Lumpur', 'كوالالمبور', 'MY', 'glass', ['petronas'], 'palm', '#1f6a8a'],
  ['jakarta', 'Jakarta', 'جاكرتا', 'ID', 'weathered', ['monas'], 'palm', '#c0262e'],
  ['hanoi', 'Hanoi', 'هانوي', 'VN', 'tube', ['onepillar'], 'palm', '#c0262e'],
  ['singapore', 'Singapore', 'سنغافورة', 'SG', 'glass', ['mbs', 'merlion'], 'palm', '#c0262e'],
  ['rome', 'Rome', 'روما', 'IT', 'redroof', ['colosseum', 'pantheon'], 'mix', '#8a2a2a'],
  ['paris', 'Paris', 'باريس', 'FR', 'mansard', ['eiffel', 'arc'], 'bare', '#2a4a8a'],
  ['london', 'London', 'لندن', 'GB', 'brickrow', ['bigben', 'towerbridge', 'londoneye'], 'bare', '#b0262e'],
  ['berlin', 'Berlin', 'برلين', 'DE', 'euro', ['brandenburg', 'fernsehturm'], 'mix', '#2a2a2a'],
  ['moscow', 'Moscow', 'موسكو', 'RU', 'euro', ['stbasil'], 'pine', '#b0262e'],
  ['athens', 'Athens', 'أثينا', 'GR', 'maghreb', ['parthenon'], 'mix', '#1f5fa8'],
  ['washington', 'Washington', 'واشنطن', 'US', 'brickrow', ['washmon', 'capitol'], 'bare', '#1f3f8a'],
  ['mexico', 'Mexico City', 'مكسيكو سيتي', 'MX', 'weathered', ['angel'], 'mix', '#1f7a4a'],
  ['buenosaires', 'Buenos Aires', 'بوينس آيرس', 'AR', 'euro', ['obelisco'], 'mix', '#2a8ab8'],
  ['brasilia', 'Brasilia', 'برازيليا', 'BR', 'weathered', ['brasilia'], 'palm', '#1f7a4a'],
  ['nairobi', 'Nairobi', 'نيروبي', 'KE', 'weathered', ['kicc'], 'mix', '#1f6a3a']
];
D.list = L.map(function (a) { return { k: a[0], en: a[1], ar: a[2], cc: a[3], hs: a[4], lm: a[5], tr: a[6], ac: a[7] }; });
D.startIdx = function () {
  var cc = ''; try { cc = (sessionStorage.getItem('adawati_country') || '').toUpperCase(); } catch (e) {}
  if (cc === 'UK') cc = 'GB';
  for (var i = 0; i < D.list.length; i++) if (D.list[i].cc === cc) return i;
  return 0;
};
D.devIdx = function () { var m = /[?&]city=(\d+)/.exec(location.search); return m ? +m[1] % D.list.length : -1; };
})(window.SR = window.SR || {});
