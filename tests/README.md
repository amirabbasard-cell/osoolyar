# آزمون‌های خودکار

دو اسکریپتِ آزمون با مرورگرِ واقعی (Playwright):

```bash
pip install playwright && playwright install chromium
python3 -m http.server 8080          # در ریشهٔ پروژه، ترمینالِ دیگر
python3 tests/test_site.py           # ۴۰ آزمونِ کارکردی
python3 tests/test_security.py       # ۱۵ آزمونِ امنیتی
```

اگر سایت را روی پورتِ دیگری سرو می‌کنید، مقدارِ `BASE` را در ابتدای فایل‌ها تغییر دهید.
