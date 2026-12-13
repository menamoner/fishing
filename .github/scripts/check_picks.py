"""Weekly: check Amazon products that have a specific ASIN/url, pause only on a clear 404,
and write this week's picks to a message file for the ntfy push."""
import json, re, time, urllib.request, urllib.error, datetime, sys
from zoneinfo import ZoneInfo

UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/124.0 Mobile Safari/537.36")

def domain():
    try:
        m = re.search(r'amazonDomain:\s*"([^"]+)"', open("config.js", encoding="utf-8").read())
        return m.group(1) if m else "www.amazon.eg"
    except Exception:
        return "www.amazon.eg"

def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "ar,en;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            body = r.read(400000).decode("utf-8", "ignore")
            return r.status, body
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception:
        return 0, ""

def check(item, dom):
    if item.get("asin"):
        url = f"https://{dom}/dp/{item['asin']}"
    elif item.get("url"):
        url = item["url"]
    else:
        return "search"  # search links never disappear
    st, body = fetch(url)
    if st == 404:
        time.sleep(6)
        st2, _ = fetch(url)
        return "dead" if st2 == 404 else "unknown"
    if st == 200:
        low = body.lower()
        if "captcha" in low or "api-services-support" in low or "robot check" in low:
            return "unknown"
        if "currently unavailable" in low or "غير متوفر حاليا" in body or "غير متوفر حالياً" in body:
            return "unavailable"
        return "ok"
    return "unknown"

def week_index():
    now = datetime.datetime.now(ZoneInfo("Africa/Cairo"))
    days = (datetime.date(now.year, now.month, now.day) - datetime.date(1970, 1, 1)).days
    return (days + 3) // 7

def main():
    data = json.load(open("picks.json", encoding="utf-8"))
    dom = domain()
    dead, unavailable, unknown, changed = [], [], [], False
    for it in data["items"]:
        r = check(it, dom)
        if r == "dead" and not it.get("paused"):
            it["paused"] = True
            it["pausedNote"] = "404 on " + datetime.date.today().isoformat()
            dead.append(it["title"]); changed = True
        elif r == "unavailable":
            unavailable.append(it["title"])
        elif r == "unknown" and (it.get("asin") or it.get("url")):
            unknown.append(it["title"])
    per = max(1, min(4, int(data.get("perWeek", 2))))
    pool = [x for x in data["items"] if not x.get("paused")]
    picks = []
    if len(pool) >= per:
        start = (week_index() * per) % len(pool)
        picks = [pool[(start + k) % len(pool)]["title"] for k in range(per)]
    if changed:
        json.dump(data, open("picks.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    lines = ["ترشيح الأسبوع: " + " + ".join(picks) if picks else "تنبيه: مفيش منتجات كفاية في picks.json"]
    if dead: lines.append("اتوقفت (404): " + "، ".join(dead))
    if unavailable: lines.append("غير متوفر حاليًا: " + "، ".join(unavailable))
    if unknown: lines.append("مقدرتش أتأكد منها: " + "، ".join(unknown))
    if not (dead or unavailable or unknown): lines.append("كل المنتجات المحددة تمام.")
    open("/tmp/ntfy_msg.txt", "w", encoding="utf-8").write("\n".join(lines))
    print("\n".join(lines))
    print("CHANGED=" + ("1" if changed else "0"))

main()
