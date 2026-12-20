"""Weekly: build ready-to-paste Facebook posts (3 different angles for different groups) from this week's
knot, gear pick and video, write post.html (copy buttons) and a short message for the ntfy push."""
import json, html, datetime
from zoneinfo import ZoneInfo

SITE = "https://menamoner.github.io/fishing/"


def week_index():
    now = datetime.datetime.now(ZoneInfo("Africa/Cairo"))
    days = (datetime.date(now.year, now.month, now.day) - datetime.date(1970, 1, 1)).days
    return (days + 3) // 7


def load(p, default):
    try:
        return json.load(open(p, encoding="utf-8"))
    except Exception:
        return default


def main():
    w = week_index()
    learn = load("learn.json", {"knots": [], "gearTypes": []})
    picks = load("picks.json", {"perWeek": 2, "items": []})
    vids = load("videos.json", {"items": []})

    posts = []

    knots = learn.get("knots", [])
    if knots:
        k = knots[w % len(knots)]
        steps = "\n".join(f"{i+1}. {s}" for i, s in enumerate(k["steps"][:4]))
        posts.append(("ربطة الأسبوع",
            f"🪢 ربطة الأسبوع: {k['title']}\n\n"
            f"بتنفع في: {k['use']}\n\n"
            f"أول الخطوات:\n{steps}\n\n"
            f"الشرح الكامل بكل الخطوات والنصيحة هنا 👇\n{SITE}#knots\n\n"
            f"جرّبتها وقولّي حسّيت بفرق؟"))

    per = max(1, min(4, int(picks.get("perWeek", 2))))
    pool = [x for x in picks.get("items", []) if not x.get("paused")]
    if len(pool) >= per:
        start = (w * per) % len(pool)
        sel = [pool[(start + j) % len(pool)] for j in range(per)]
        body = "\n\n".join(f"{x.get('icon','⭐')} {x['title']}: {x.get('note','')}" for x in sel)
        posts.append(("عدّة الأسبوع",
            f"🎣 عدّة الأسبوع للصياد\n\n{body}\n\n"
            f"لو ناوي تجهّز عدّتك، دليل أنواع الصنانير والبكرات والخيوط والطُعم هنا 👇\n{SITE}#gearguide\n\n"
            f"إنت بتصطاد بأي عدّة؟ احكيلنا في الكومنتات."))

    ok = [v for v in vids.get("items", []) if v.get("cat") == "fight"] or vids.get("items", [])
    if ok:
        v = ok[w % len(ok)]
        posts.append(("فيديو الأسبوع",
            f"🎥 صراع حقيقي مع السمكة، من صيادين في دول تانية\n\n"
            f"https://www.youtube.com/watch?v={v['id']}\n\n"
            f"وفيه فيديوهات جديدة كل أسبوع في صفحة الصيد 👇\n{SITE}#videos\n\n"
            f"إيه رأيك: كنت هتعمل إيه لو مكانه؟"))

    tips = learn.get("tips", [])
    if tips:
        t = tips[w % len(tips)]
        posts.append(("نصيحة الأسبوع",
            f"⚠️ نصيحة صياد لكل الإخوة الصيادين\n\n{t}\n\n"
            f"ولو عايز تعرف حالة البحر والموج وأفضل وقت للصيد في إسكندرية دلوقتي، الصفحة بتتحدّث لوحدها 👇\n{SITE}\n\n"
            f"شاركنا نصيحة من خبرتك في الكومنتات."))

    if not posts:
        open("/tmp/post_msg.txt", "w", encoding="utf-8").write("مفيش محتوى كفاية لتجهيز بوست الأسبوع.")
        print("no posts"); return

    cards = []
    for i, (label, text) in enumerate(posts):
        esc = html.escape(text)
        cards.append(
            f'<section class="c"><h2>{html.escape(label)}</h2>'
            f'<textarea id="t{i}" readonly rows="12">{esc}</textarea>'
            f'<button type="button" onclick="cp({i})">📋 نسخ</button></section>')
    page = f"""<!doctype html>
<html lang="ar" dir="rtl"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<title>بوستات الأسبوع</title>
<style>
body{{margin:0;background:#06222F;color:#EAF7F5;font-family:Cairo,Tahoma,system-ui,sans-serif;line-height:1.7;padding:16px}}
h1{{font-size:1.3rem;color:#E8C873}} h2{{font-size:1.05rem;color:#E8C873;margin:.2rem 0 .5rem}}
.c{{background:#0D3E50;border:1px solid rgba(234,247,245,.14);border-radius:16px;padding:12px;margin:12px 0}}
textarea{{width:100%;box-sizing:border-box;background:#06222F;color:#EAF7F5;border:1px solid rgba(234,247,245,.2);border-radius:10px;padding:10px;font:inherit;font-size:.95rem}}
button{{margin-top:8px;min-height:44px;padding:0 18px;border:0;border-radius:99px;background:#E8C873;color:#20303A;font:inherit;font-weight:700}}
p{{color:#9CC4C7;font-size:.9rem}}
</style></head><body>
<h1>بوستات الأسبوع (جاهزة للنسخ)</h1>
<p><a href="groups.html" style="color:#E8C873">📋 صفحة النشر في الجروبات (قايمة المتابعة)</a></p>
<p>اضغط نسخ وبعدين الصق في الجروب أو الصفحة. بدّل الصيغة من جروب لجروب عشان ما يتحسبش تكرار. لو الجروب بيمنع الروابط، امسح سطر اللينك.</p>
{''.join(cards)}
<script>
function cp(i){{var t=document.getElementById('t'+i);t.select();t.setSelectionRange(0,99999);
var done=function(){{alert('اتنسخ ✅')}};
if(navigator.clipboard&&navigator.clipboard.writeText){{navigator.clipboard.writeText(t.value).then(done,function(){{document.execCommand('copy');done()}})}}
else{{document.execCommand('copy');done()}}}}
</script></body></html>"""
    open("post.html", "w", encoding="utf-8").write(page)
    json.dump([{"label": l, "text": t} for l, t in posts], open("posts.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    msg = "بوستات الأسبوع جاهزة (" + " + ".join(l for l, _ in posts) + "). افتح الإشعار، اضغط نسخ، والصق في الجروب."
    open("/tmp/post_msg.txt", "w", encoding="utf-8").write(msg)
    print(msg)


main()
