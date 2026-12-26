/* اصولیار — پیکربندیِ ثابت‌ها */
window.OS = window.OS || {};
OS.config = {
  version: '1.2.0',
  dataRoot: 'data/',
  chartsRoot: 'assets/charts/',
  pdf: {
    original: 'assets/pdf/original.pdf',
    sharh: 'assets/pdf/sharh.pdf'
  },
  downloads: [
    { file: 'assets/pdf/kholase-j1.docx', title: 'خلاصهٔ الوسیط — جلد یکم', note: 'DOCX · ۱٫۲ مگابایت' },
    { file: 'assets/pdf/kholase-j2.docx', title: 'خلاصهٔ الوسیط — جلد دوم', note: 'DOCX · ۱ مگابایت' },
    { file: 'assets/pdf/sharh-full.docx', title: 'شرحِ کاملِ فارسی — دو جلد', note: 'DOCX · ۶ مگابایت' },
    { file: 'assets/pdf/original.pdf', title: 'متنِ اصلیِ عربی (PDF)', note: 'PDF · ۵۲۱ صفحه' },
    { file: 'assets/pdf/sharh.pdf', title: 'نسخهٔ PDFِ شرحِ فارسی', note: 'PDF · ۴۹۰ صفحه' }
  ],
  eshia: { bookId: 13080, base: 'https://lib.eshia.ir/13080' },
  credits: { builder: 'امیرعباس اردکانی', teacher: 'استاد امیرحسین حسنعلی تفتی' },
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
    { id: 'arabic',   title: 'متن کامل (عربی)', short: 'متن عربی' },
    { id: 'pdf',      title: 'صفحه در PDF اصل', short: 'PDF اصل' },
    { id: 'pdfsharh', title: 'صفحه در PDF شرح', short: 'PDF شرح' },
    { id: 'notes',    title: 'نکات تکمیلی استاد', short: 'نکات استاد' },
    { id: 'sharh',    title: 'شرح کامل', short: 'شرح' },
    { id: 'kholase',  title: 'خلاصهٔ کامل', short: 'خلاصه' },
    { id: 'translation', title: 'ترجمه', short: 'ترجمه' },
    { id: 'terms',    title: 'لغات و اصطلاحات کلیدی', short: 'اصطلاحات' },
    { id: 'chart',    title: 'نمودار', short: 'نمودار' }
  ]
};
