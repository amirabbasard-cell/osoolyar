# -*- coding: utf-8 -*-
"""آزمونِ خودکارِ اصولیار با مرورگرِ واقعی (Playwright)."""
import json, sys, time
from playwright.sync_api import sync_playwright

BASE = "http://127.0.0.1:8080"
FAILS = []
LOGS = []


def check(name, cond, extra=""):
    print(("✅ " if cond else "❌ ") + name + (("  ← " + str(extra)) if (extra and not cond) else ""))
    if not cond:
        FAILS.append(name + ((" ← " + str(extra)) if extra else ""))


def run():
    with sync_playwright() as p:
        br = p.chromium.launch()
        ctx = br.new_context(viewport={"width": 1366, "height": 900}, locale="fa-IR")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: (errors.append(m.text) if m.type == "error" else None))
        page.on("pageerror", lambda e: errors.append(str(e)))

        # ---------- خانه ----------
        page.goto(BASE + "/index.html", wait_until="domcontentloaded")
        page.wait_for_selector("#view-home h1", timeout=15000)
        check("خانه بارگذاری شد", page.locator("#view-home h1").inner_text().strip() == "اصولیار")
        check("پوستهٔ پیش‌فرض سفید است", page.evaluate("document.documentElement.dataset.theme") == "white")
        check("اعتبار (نام سازنده) در پانویس", "امیرعباس اردکانی" in page.locator("footer").inner_text())
        check("نام استاد در پانویس", "امیرحسین حسنعلی تفتیه" in page.locator("footer").inner_text())
        check("کارت‌های دسترسی سریع", page.locator(".quick-card").count() >= 5)

        # ---------- صفحه و ۹ تب ----------
        page.goto(BASE + "/index.html#/p/1/49/translation", wait_until="domcontentloaded")
        page.wait_for_selector(".tabs .tab", timeout=15000)
        tabs = page.locator(".tabs .tab")
        check("۹ تب ساخته شد", tabs.count() == 9, tabs.count())
        labels = [tabs.nth(i).inner_text() for i in range(tabs.count())]
        expect = ["متن عربی", "PDF اصل", "PDF شرح", "نکات استاد", "شرح", "خلاصه", "ترجمه", "اصطلاحات", "نمودار"]
        check("عنوان تب‌ها درست است", all(e in " ".join(labels) for e in expect), labels)
        check("تب ترجمه محتوا دارد", page.locator("#tab-panel .reading p").count() > 2)
        check("تیتر صفحه درست است", "معانی حرفیه" in page.locator(".page-head h2").inner_text())
        check("لینک فقاهت هست", "lib.eshia.ir/13080/1/49" in page.locator(".page-actions a").first.get_attribute("href"))

        for tid, sel in [("arabic", ".arabic-text"), ("pdf", "iframe.pdf-frame"), ("pdfsharh", "iframe.pdf-frame"),
                         ("notes", ".notes-body"), ("sharh", ".reading"), ("kholase", ".reading"),
                         ("terms", ".terms, .empty"), ("chart", ".chart-wrap img")]:
            page.goto(BASE + "/index.html#/p/1/49/" + tid, wait_until="domcontentloaded")
            page.wait_for_timeout(120)
            ok = page.locator("#tab-panel " + sel).count() > 0
            check("تبِ " + tid + " رندر شد", ok)
        page.goto(BASE + "/index.html#/p/1/49/pdf", wait_until="domcontentloaded")
        src = page.locator("iframe.pdf-frame").get_attribute("src")
        check("iframe PDF به صفحهٔ درست اشاره می‌کند", "original.pdf#page=74" in src, src)

        # ---------- پیمایش ----------
        page.goto(BASE + "/index.html#/p/1/49/translation", wait_until="domcontentloaded")
        page.click("#btn-next")
        page.wait_for_timeout(500)
        check("صفحهٔ بعد کار می‌کند", page.url.endswith("#/p/1/50"))
        page.fill("#page-num", "200")
        page.press("#page-num", "Enter")
        page.wait_for_timeout(600)
        check("پرش با شمارهٔ صفحه", "#/p/1/200" in page.url, page.url)
        page.click(".vol-switch .chip[data-vol='2']")
        page.wait_for_timeout(700)
        check("تغییرِ جلد", "#/p/2/" in page.url, page.url)

        # ---------- پوسته و فونت ----------
        page.click("#btn-appearance")
        page.click("#theme-swatches button[data-theme='green']")
        page.wait_for_timeout(200)
        check("تغییرِ پوسته", page.evaluate("document.documentElement.dataset.theme") == "green")
        before = page.evaluate("getComputedStyle(document.body).fontSize")
        page.click("[data-fs='+']")
        page.wait_for_timeout(150)
        after = page.evaluate("getComputedStyle(document.body).fontSize")
        check("بزرگ‌کردنِ فونت", float(after.replace("px", "")) > float(before.replace("px", "")), (before, after))
        page.click("#font-seg button[data-font='lotusc']")
        page.wait_for_timeout(150)
        check("تغییرِ فونت", page.evaluate("document.documentElement.dataset.font") == "lotusc")

        # ---------- فهرست و جست‌وجو ----------
        page.click("#btn-toc")
        page.wait_for_timeout(500)
        check("کشوی فهرست باز شد", page.locator("#toc-body .toc-item").count() > 40)
        page.click("#btn-toc-close")

        page.goto(BASE + "/index.html#/search", wait_until="domcontentloaded")
        page.wait_for_selector("#view-search input", timeout=15000)
        page.fill("#view-search input", "استصحاب")
        page.click("#view-search .btn-primary")
        page.wait_for_selector(".result", timeout=60000)
        check("جست‌وجو نتیجه داد", page.locator(".result").count() > 3, page.locator(".result").count())

        # ---------- خلاصه و کتابخانه ----------
        page.goto(BASE + "/index.html#/summary", wait_until="domcontentloaded")
        page.wait_for_timeout(600)
        page.wait_for_selector(".chapter")
        check("خلاصهٔ جلد ۱ رندر شد", page.locator(".chapter").count() >= 5)
        check("دکمهٔ دانلودِ خلاصه", page.locator("a[href='assets/pdf/kholase-j1.docx']").count() >= 1)
        page.goto(BASE + "/index.html#/library", wait_until="domcontentloaded")
        check("کتابخانه فایل‌ها را فهرست می‌کند", page.locator(".lib-card").count() >= 4)

        # ---------- امنیت: بدونِ ورود ----------
        page.goto(BASE + "/index.html#/admin", wait_until="domcontentloaded")
        page.wait_for_selector("#login-pass", timeout=15000)
        check("پنل بدونِ ورود قفل است", page.locator("#login-pass").count() == 1)
        check("ویرایشگر نکات بدونِ ورود نیست", page.locator(".blocks").count() == 0)

        # ---------- ورودِ اشتباه × ۵ → قفل ----------
        for i in range(6):
            page.fill("#login-user", "hasanali")
            page.fill("#login-pass", "wrong-pass")
            page.click(".login-card button[type=submit]")
            page.wait_for_timeout(450)
        msg = page.locator(".login-card p").first.inner_text() + " " + page.locator(".login-card p.small").last.inner_text()
        check("قفلِ تلاشِ ناموفق فعال شد", ("قفل" in page.locator(".login-card").inner_text() or "صبر" in page.locator(".login-card").inner_text()), page.locator(".login-card").inner_text()[:120])

        # ---------- ورودِ درست (پاک‌کردنِ قفل) ----------
        page.evaluate("localStorage.removeItem('osolyaar:attempts')")
        page.reload(wait_until="domcontentloaded")
        page.wait_for_selector("#login-pass", timeout=15000)
        page.fill("#login-user", "hasanali")
        page.fill("#login-pass", "Hasanali@1404-Osol")
        page.click(".login-card button[type=submit]")
        page.wait_for_selector(".admin-toolbar", timeout=15000)
        check("ورودِ درست انجام شد", page.locator(".admin-toolbar").count() == 1)

        # ---------- نوشتنِ نکته و ذخیره ----------
        page.goto(BASE + "/index.html#/admin/page/1/49", wait_until="domcontentloaded")
        page.wait_for_selector(".admin-toolbar")
        page.click("text=＋ متن")
        page.wait_for_timeout(200)
        page.fill(".block textarea[data-f='text']", "نکتهٔ آزمایشی استاد: تفاوتِ معنای حرفی و اسمی در مثالِ «کتاب در کیف است».")
        page.click("text=💾 ذخیرهٔ نکاتِ این صفحه")
        page.wait_for_timeout(400)
        page.goto(BASE + "/index.html#/p/1/49/notes", wait_until="domcontentloaded")
        page.wait_for_selector(".notes-body", timeout=15000)
        page.wait_for_timeout(400)
        check("نکتهٔ استاد در صفحه نمایش داده شد", "نکتهٔ آزمایشی استاد" in page.locator(".notes-body").inner_text())

        # ---------- XSS در نکات ----------
        page.goto(BASE + "/index.html#/admin/page/1/49", wait_until="domcontentloaded")
        page.wait_for_selector(".block textarea[data-f='text']")
        page.fill(".block textarea[data-f='text']", "<script>window.__xss=1</script><img src=x onerror=\"window.__xss=2\">")
        page.click("text=💾 ذخیرهٔ نکاتِ این صفحه")
        page.wait_for_timeout(400)
        page.goto(BASE + "/index.html#/p/1/49/notes", wait_until="domcontentloaded")
        page.wait_for_selector(".notes-body", timeout=15000)
        page.wait_for_timeout(400)
        check("XSS در نکات اجرا نشد", page.evaluate("window.__xss") is None, page.evaluate("window.__xss"))

        # ---------- XSS در آدرس ----------
        page.goto(BASE + "/index.html#/p/1/%3Cscript%3Ewindow.__xss3=1%3C/script%3E", wait_until="domcontentloaded")
        page.wait_for_timeout(400)
        check("XSS در آدرس اجرا نشد", page.evaluate("window.__xss3") is None)

        # ---------- پشتیبان ----------
        page.goto(BASE + "/index.html#/admin", wait_until="domcontentloaded")
        page.wait_for_selector(".admin-toolbar", timeout=15000)
        with page.expect_download() as dl:
            page.click("text=⬇ پشتیبان")
        d = dl.value
        check("پشتیبان دانلود شد", d.suggested_filename.startswith("osolyaar-backup"), d.suggested_filename)

        # ---------- انتشار (ساختِ فایل) ----------
        page.click("text=🚀 انتشار")
        page.wait_for_timeout(300)
        with page.expect_download() as dl2:
            page.click("text=دانلودِ data/edits.json")
        d2 = dl2.value
        check("خروجیِ انتشار ساخته شد", d2.suggested_filename == "edits.json", d2.suggested_filename)
        page.click("text=بستن")

        # ---------- موبایل ----------
        mob = br.new_context(viewport={"width": 360, "height": 740}, locale="fa-IR", is_mobile=True)
        mp = mob.new_page()
        mp.goto(BASE + "/index.html#/p/1/49/translation", wait_until="domcontentloaded")
        mp.wait_for_selector(".tabs .tab")
        w = mp.evaluate("document.documentElement.scrollWidth")
        check("بدونِ سرریزیِ افقی در موبایل", w <= 380, w)
        check("تب‌ها در موبایل قابلِ اسکرول", mp.locator(".tabs-scroll").count() == 1)
        mp.click("#btn-menu")
        mp.wait_for_timeout(400)
        check("منوی کشویی در موبایل", mp.locator("#toc-body .toc-item").count() > 40)
        mob.close()

        # ---------- خطاهای کنسول ----------
        real_errors = [e for e in errors if "favicon" not in e and "Failed to load resource" not in e]
        check("بدونِ خطای جاوااسکریپت", len(real_errors) == 0, real_errors[:3])

        br.close()

    print("\n" + ("🎉 همهٔ آزمون‌ها موفق بود." if not FAILS else "⚠️ خطاها: " + " | ".join(FAILS)))
    return 1 if FAILS else 0


if __name__ == "__main__":
    sys.exit(run())
