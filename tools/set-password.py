#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""ساختِ فایلِ data/auth.json برای پنلِ استادِ اصولیار.

اجرا:  python3 tools/set-password.py
"""
import getpass
import hashlib
import json
import os
import secrets
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, "data", "auth.json")
ITERATIONS = 210_000


def main() -> int:
    print("— تعیینِ نامِ کاربری و رمزِ پنلِ استاد (اصولیار) —\n")
    user = input("نامِ کاربری (لاتین، بدونِ فاصله): ").strip()
    if not user or " " in user:
        print("نامِ کاربری نامعتبر است.")
        return 1
    pw1 = getpass.getpass("رمز (هنگامِ تایپ دیده نمی‌شود): ")
    if len(pw1) < 8:
        print("رمز باید دست‌کم ۸ نویسه باشد.")
        return 1
    pw2 = getpass.getpass("تکرارِ رمز: ")
    if pw1 != pw2:
        print("دو رمز یکسان نیستند.")
        return 1

    salt = secrets.token_bytes(16)
    digest = hashlib.pbkdf2_hmac("sha256", pw1.encode("utf-8"), salt, ITERATIONS, dklen=32)
    data = {
        "user": user,
        "salt": salt.hex(),
        "iterations": ITERATIONS,
        "hash": digest.hex(),
        "updatedAt": __import__("datetime").datetime.utcnow().isoformat() + "Z",
    }
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    with open(OUT, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=1)

    print(f"\n✅ فایل ساخته شد: {OUT}")
    print(f"   نامِ کاربری: {user}")
    print("   رمز: همان که وارد کردید (این‌جا نوشته نمی‌شود).")
    print("\nیادتان باشد این فایل را در مخزن Commit کنید تا روی سایتِ منتشرشده هم اعمال شود.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
