/* اصولیار — پیکربندیِ ثابت‌ها */
window.OS = window.OS || {};
OS.config = {
  version: '1.19.0',
  dataRoot: 'data/',
  chartsRoot: 'assets/charts/',
  pdf: {
    original: 'assets/pdf/original.pdf',
    sharh: 'assets/pdf/sharh.pdf'
  },
  downloads: [
    { file: 'assets/pdf/mujaz.pdf', title: 'مطالب از زبانِ الموجز', note: 'PDF · توضیحِ موضوع‌به‌موضوع با لینکِ منبع', kind: 'pdf' },
    { file: 'assets/pdf/mabsut.pdf', title: 'از زبانِ المبسوط', note: 'PDF · توضیحِ موضوع‌به‌موضوع با لینکِ منبع', kind: 'pdf' },
    { file: 'assets/pdf/questions-v1.pdf', title: 'نمونه سؤالات جلد اول', note: 'PDF · ۲۲۰ تشریحی + ۵۰ تستی', kind: 'pdf' },
    { file: 'assets/pdf/questions-v2.pdf', title: 'نمونه سؤالات جلد دوم', note: 'PDF · ۲۲۰ تشریحی + ۵۰ تستی', kind: 'pdf' },
    { file: 'assets/pdf/kholase-j1.pdf', title: 'خلاصهٔ الوسیط — جلد یکم', note: 'PDF · خوش‌خط و راست‌چین', kind: 'pdf' },
    { file: 'assets/pdf/kholase-j2.pdf', title: 'خلاصهٔ الوسیط — جلد دوم', note: 'PDF · خوش‌خط و راست‌چین', kind: 'pdf' },
    { file: 'assets/pdf/sharh-full.pdf', title: 'شرحِ کاملِ فارسی — دو جلد', note: 'PDF · خوش‌خط و راست‌چین', kind: 'pdf' },
    { file: 'assets/pdf/original.pdf', title: 'متنِ اصلیِ عربی (اسکنِ کتاب)', note: 'PDF · ۵۲۱ صفحه', kind: 'pdf' },
    { file: 'assets/pdf/sharh.pdf', title: 'نسخهٔ PDFِ شرحِ فارسی (چاپی)', note: 'PDF · ۴۹۰ صفحه', kind: 'pdf' },
    { file: 'assets/pdf/kholase-j1.docx', title: 'خلاصهٔ جلد یکم — Word', note: 'DOCX · برای ویرایش', kind: 'docx' },
    { file: 'assets/pdf/kholase-j2.docx', title: 'خلاصهٔ جلد دوم — Word', note: 'DOCX · برای ویرایش', kind: 'docx' },
    { file: 'assets/pdf/sharh-full.docx', title: 'شرحِ کامل — Word', note: 'DOCX · برای ویرایش', kind: 'docx' }
  ],
  eshia: { bookId: 13080, base: 'https://lib.eshia.ir/13080' },
  /* انتشارِ یک‌کلیکی — مخزن به‌طورِ خودکار از آدرسِ سایت تشخیص داده می‌شود */
  publish: { repo: '', branch: 'main', token: '', path: 'data/edits.json' },
  credits: { builder: 'آقای امیرعباس اردکانی',
    teacher: 'استاد علی‌اکبر دهقانی اشکذری و استاد امیرحسین حسنعلی تفتی',
    teachers: [
      { key: 'dehghani', name: 'استاد علی‌اکبر دهقانی اشکذری' },
      { key: 'hasanali', name: 'استاد امیرحسین حسنعلی تفتی' }
    ] },
  storage: {
    settings: 'osolyaar:settings',
    edits: 'osolyaar:edits',
    marks: 'osolyaar:marks',
    session: 'osolyaar:session',
    attempts: 'osolyaar:attempts',
    github: 'osolyaar:gh',
    lock: 'osolyaar:lock'
  },
  sessionMinutes: 45,
  maxAttempts: 5,
  lockSeconds: 90,
  tabs: [
    { id: 'dual',     title: 'متنِ عربی و ترجمهٔ همان صفحه', short: 'متن + ترجمه' },
    { id: 'arabic',   title: 'متن کامل (عربی)', short: 'متن عربی' },
    { id: 'pdf',      title: 'صفحه در PDF اصل', short: 'PDF اصل' },
    { id: 'pdfsharh', title: 'صفحه در PDF شرح', short: 'PDF شرح' },
    { id: 'notes',    title: 'نکاتِ استاد حسنعلی تفتی', short: 'استاد حسنعلی' },
    { id: 'notesdeh', title: 'نکاتِ استاد علی‌اکبر دهقانی اشکذری', short: 'استاد دهقانی' },
    { id: 'translation', title: 'ترجمه', short: 'ترجمه' },
    { id: 'terms',    title: 'لغات و اصطلاحات کلیدی', short: 'اصطلاحات' },
    { id: 'chart',    title: 'نمودار', short: 'نمودار' },
    { id: 'mujaz',    title: 'این مبحث در الموجز و المبسوط', short: 'الموجز' },
    { id: 'kharej',   title: 'این مبحث در درسِ خارج (المحصول)', short: 'المحصول' }
  ]
};
