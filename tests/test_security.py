# -*- coding: utf-8 -*-
"""آزمونِ امنیتیِ اصولیار — تلاش برای نفوذ و سوءاستفاده."""
import sys, json
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8080"
FAILS = []

def check(name, cond, extra=""):
    print(("✅ " if cond else "❌ ") + name + (("  ← " + str(extra)) if (extra and not cond) else ""))
    if not cond: FAILS.append(name)

PAYLOADS = [
    "<script>window.__p=1</script>",
    "<img src=x onerror=window.__p=2>",
    "\"><svg onload=window.__p=3>",
    "javascript:window.__p=4",
    "'-alert(1)-'",
    "<iframe src=javascript:window.__p=5>",
    "<body onload=window.__p=6>",
    "${window.__p=7}",
    "{{constructor.constructor('window.__p=8')()}}",
]

def run():
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={"width":1280,"height":900})
        pg = ctx.new_page()
        alerts = []
        pg.on("dialog", lambda d: (alerts.append(d.message), d.dismiss()))

        # ۱) حملهٔ XSS در آدرس — همهٔ مسیرها
        for pl in PAYLOADS:
            enc = pl.replace(" ", "%20").replace("#", "%23")
            for route in ["#/p/1/1/" + enc, "#/search?q=" + enc, "#/p/" + enc + "/1/arabic", "#/summary/" + enc, "#/admin/page/" + enc + "/1"]:
                pg.goto(BASE + "/index.html" + route, wait_until="domcontentloaded")
                pg.wait_for_timeout(220)
                p1 = pg.evaluate("window.__p")
                if p1 is not None:
                    check("XSS در " + route[:42], False, p1)
        check("هیچ XSS از راهِ آدرس اجرا نشد", pg.evaluate("window.__p") is None)
        check("هیچ alert/دیالوگی باز نشد", len(alerts) == 0, alerts[:2])

        # ۲) صفحهٔ ناموجود / عددهای بیرون از بازه
        pg.goto(BASE + "/index.html#/p/1/99999/translation", wait_until="domcontentloaded")
        pg.wait_for_timeout(900)
        body = pg.inner_text("body")
        check("صفحهٔ بیرون از بازه → پیام و پرش به صفحهٔ موجود", "نیست؛ صفحهٔ" in body or "در داده‌ها نیست" in body, body[:120])
        pg.goto(BASE + "/index.html#/p/0/0/x", wait_until="domcontentloaded")
        pg.wait_for_timeout(700)
        check("جلد/صفحهٔ صفر کرش نمی‌کند", pg.locator("#view-page").count() > 0)

        # ۳) پنل: بدونِ ورود، مستقیم روی آدرسِ ویرایش
        ctx2 = br.new_context()
        p2 = ctx2.new_page()
        p2.goto(BASE + "/index.html#/admin/page/1/49", wait_until="domcontentloaded")
        p2.wait_for_timeout(1200)
        check("آدرسِ عمیقِ پنل بدونِ ورود → فرمِ ورود", p2.locator("#login-pass").count() == 1)
        check("ویرایشگر بدونِ ورود بارگذاری نمی‌شود", p2.locator(".admin-toolbar").count() == 0)
        check("نکاتِ محلی بدونِ ورود قابلِ خواندن نیست", p2.locator(".block textarea").count() == 0)

        # ۴) جعلِ نشست با sessionStorage
        p2.evaluate("sessionStorage.setItem('osolyaar:session', JSON.stringify({user:'hasanali', at: Date.now()}))")
        p2.reload(wait_until="domcontentloaded")
        p2.wait_for_timeout(1000)
        fake_ok = p2.locator(".admin-toolbar").count() == 1
        check("نشستِ جعلی در sessionStorage پذیرفته نمی‌شود", not fake_ok)

        # ۵) قفلِ تلاشِ ناموفق: ماندگاری پس از رفرش
        p3 = ctx2.new_page()
        p3.goto(BASE + "/index.html#/admin", wait_until="domcontentloaded")
        p3.wait_for_selector("#login-pass")
        for i in range(5):
            p3.fill("#login-user", "hasanali"); p3.fill("#login-pass", "bad" + str(i))
            p3.click(".login-card button[type=submit]"); p3.wait_for_timeout(400)
        p3.reload(wait_until="domcontentloaded")
        p3.wait_for_selector("#login-pass")
        p3.fill("#login-user", "hasanali"); p3.fill("#login-pass", "Hasanali@1404-Osol")
        p3.click(".login-card button[type=submit]"); p3.wait_for_timeout(800)
        locked = p3.locator(".admin-toolbar").count() == 0
        check("قفل پس از رفرش هم مانعِ ورود می‌شود", locked)
        p3.evaluate("localStorage.removeItem('osolyaar:attempts')")

        # ۶) رمزِ درست پذیرفته می‌شود (کنترلِ مثبت)
        p3.reload(wait_until="domcontentloaded")
        p3.wait_for_selector("#login-pass")
        p3.fill("#login-user", "hasanali"); p3.fill("#login-pass", "Hasanali@1404-Osol")
        p3.click(".login-card button[type=submit]")
        p3.wait_for_selector(".admin-toolbar", timeout=10000)
        check("رمزِ درست وارد می‌شود", p3.locator(".admin-toolbar").count() == 1)

        # ۷) XSS در نکات (متنی که استاد وارد می‌کند)
        p3.goto(BASE + "/index.html#/admin/page/2/10", wait_until="domcontentloaded")
        p3.wait_for_selector(".admin-toolbar")
        p3.click("text=＋ متن"); p3.wait_for_timeout(200)
        p3.fill(".block textarea[data-f='text']", "<img src=x onerror=window.__p=9><script>window.__p=10</script>")
        p3.click("text=💾 ذخیرهٔ نکاتِ این صفحه"); p3.wait_for_timeout(400)
        p4 = ctx2.new_page()
        p4.goto(BASE + "/index.html#/p/2/10/notes", wait_until="domcontentloaded")
        p4.wait_for_selector(".notes-body"); p4.wait_for_timeout(700)
        check("نکتهٔ مخرب به‌صورتِ متنِ ساده نمایش داده می‌شود", p4.evaluate("window.__p") is None and p4.locator(".notes-body img").count() == 0)

        # ۸) ورودیِ بسیار بزرگ در جست‌وجو
        p5 = ctx.new_page()
        p5.goto(BASE + "/index.html#/search", wait_until="domcontentloaded")
        p5.wait_for_selector("#view-search input")
        p5.fill("#view-search input", "ا" * 5000)
        p5.click("#view-search .btn-primary")
        p5.wait_for_timeout(2500)
        check("جست‌وجوی بسیار بزرگ کرش/هنگ نمی‌کند", p5.locator("#view-search .result, #view-search .empty").count() > 0)

        # ۹) تلاش برای تزریق به لینکِ فقاهت
        p5.goto(BASE + "/index.html#/p/1/49/arabic", wait_until="domcontentloaded")
        p5.wait_for_timeout(900)
        hrefs = p5.eval_on_selector_all("a[href]", "els=>els.map(e=>e.href)")
        bad = [h for h in hrefs if h.strip().lower().startswith(("javascript:", "data:text/html"))]
        check("هیچ لینکِ خطرناکی در صفحه نیست", len(bad) == 0, bad[:2])

        # ۱۰) CSP اعمال شده است
        csp = pg.evaluate("document.querySelector('meta[http-equiv=\"Content-Security-Policy\"]')?.content || ''")
        check("CSP تعریف شده و script-src محدود است", "script-src 'self'" in csp and "unsafe-eval" not in csp, csp[:80])
        inline = pg.evaluate("document.querySelectorAll('script:not([src])').length")
        check("هیچ اسکریپتِ درون‌خطی وجود ندارد", inline == 0, inline)

        br.close()
    print("\n" + ("🛡 همهٔ آزمون‌های امنیتی موفق بود." if not FAILS else "⚠️ " + " | ".join(FAILS)))
    return 1 if FAILS else 0

if __name__ == "__main__":
    sys.exit(run())
