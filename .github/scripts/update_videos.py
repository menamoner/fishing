"""Weekly: pull the newest videos from the curated foreign fishing channels (YouTube RSS, no API key),
keep only embeddable non-Shorts, merge into videos.json, and write a short report for the ntfy push.

Channels are found by NAME and accepted only if the feed's author name matches, so a wrong guess is skipped
(and reported) instead of ever putting a stranger's channel on the page."""
import json, re, sys, time, datetime, urllib.request, urllib.error, urllib.parse
import xml.etree.ElementTree as ET

UA = ("Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/124.0 Mobile Safari/537.36")
MAX_ITEMS = 80          # keep the newest N videos in videos.json
PER_CHANNEL = 6         # newest videos taken from each channel per run
NS = {"a": "http://www.w3.org/2005/Atom", "yt": "http://www.youtube.com/xml/schemas/2015"}


def get(url, accept_codes=(200,)):
    req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept-Language": "en-US,en;q=0.8"})
    try:
        with urllib.request.urlopen(req, timeout=25) as r:
            return r.status, r.read(1500000).decode("utf-8", "ignore")
    except urllib.error.HTTPError as e:
        return e.code, ""
    except Exception:
        return 0, ""


def norm(s):
    return re.sub(r"[^a-z0-9]", "", (s or "").lower())


def feed(channel_id):
    st, body = get("https://www.youtube.com/feeds/videos.xml?channel_id=" + channel_id)
    if st != 200 or not body:
        return None, []
    try:
        root = ET.fromstring(body)
    except ET.ParseError:
        return None, []
    author = root.findtext("a:author/a:name", default="", namespaces=NS)
    items = []
    for e in root.findall("a:entry", NS)[:PER_CHANNEL]:
        vid = e.findtext("yt:videoId", default="", namespaces=NS)
        title = e.findtext("a:title", default="", namespaces=NS)
        pub = e.findtext("a:published", default="", namespaces=NS)[:10]
        if re.fullmatch(r"[A-Za-z0-9_-]{11}", vid) and title:
            items.append({"id": vid, "title": title.strip(), "published": pub})
    return author, items


def find_channel_id(name):
    """Look the channel up by name (handle guess first, then YouTube search); the caller verifies the author."""
    cands = []
    handle = re.sub(r"[^A-Za-z0-9]", "", name)
    if handle:
        st, body = get("https://www.youtube.com/@" + handle)
        if st == 200:
            for m in re.finditer(r'https://www\.youtube\.com/channel/(UC[A-Za-z0-9_-]{22})', body):
                cands.append(m.group(1)); break
            if not cands:
                m = re.search(r'"(?:channelId|externalId)":"(UC[A-Za-z0-9_-]{22})"', body)
                if m: cands.append(m.group(1))
    st, body = get("https://www.youtube.com/results?search_query=" + urllib.parse.quote(name) + "&sp=EgIQAg%253D%253D")
    if st == 200:
        for m in re.finditer(r'"channelId":"(UC[A-Za-z0-9_-]{22})"', body):
            if m.group(1) not in cands:
                cands.append(m.group(1))
            if len(cands) >= 4:
                break
    return cands


def resolve(ch):
    """Return (channel_id, items) for a channel entry, verifying the name; None if it cannot be verified."""
    want = norm(ch["name"])
    ids = [ch["id"]] if ch.get("id") else find_channel_id(ch["name"])
    for cid in ids:
        author, items = feed(cid)
        if author is None:
            continue
        got = norm(author)
        if got == want or want in got or got in want:
            return cid, items
    return None, []


def embeddable(vid):
    url = "https://www.youtube.com/oembed?format=json&url=" + urllib.parse.quote("https://www.youtube.com/watch?v=" + vid, safe="")
    st, _ = get(url)
    if st == 200:
        return "ok"
    if st in (401, 403, 404):
        return "no"
    return "unknown"


def is_short(vid, title):
    if "#short" in title.lower():
        return True
    # a Short's /shorts/ URL answers 200; a normal video redirects to /watch
    class NoRedirect(urllib.request.HTTPRedirectHandler):
        def redirect_request(self, *a, **k):
            return None
    opener = urllib.request.build_opener(NoRedirect)
    req = urllib.request.Request("https://www.youtube.com/shorts/" + vid, headers={"User-Agent": UA})
    try:
        with opener.open(req, timeout=20) as r:
            return r.status == 200
    except urllib.error.HTTPError as e:
        return False  # redirect (normal video) or error: not a Short
    except Exception:
        return False


def main():
    cfg = json.load(open("channels.json", encoding="utf-8"))
    data = json.load(open("videos.json", encoding="utf-8"))
    old = {v["id"]: v for v in data.get("items", [])}
    added, dropped, failed = [], [], []

    # 1) re-validate what we already have (a removed/private video disappears from the page)
    for vid, v in list(old.items()):
        if embeddable(vid) == "no":
            dropped.append(v["title"]); del old[vid]
        time.sleep(0.3)

    # 2) pull new ones
    for ch in cfg["channels"]:
        cid, items = resolve(ch)
        if not cid:
            failed.append(ch["name"]); continue
        ch["id"] = cid
        for it in items:
            if it["id"] in old:
                continue
            if is_short(it["id"], it["title"]):
                continue
            if embeddable(it["id"]) != "ok":
                continue
            rec = {"id": it["id"], "title": it["title"], "channel": ch["name"], "cat": ch["cat"], "published": it["published"]}
            old[it["id"]] = rec
            added.append(rec["title"])
            time.sleep(0.3)

    items = sorted(old.values(), key=lambda v: v.get("published", ""), reverse=True)[:MAX_ITEMS]
    out = {"updated": datetime.date.today().isoformat(), "items": items}
    json.dump(out, open("videos.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)
    json.dump(cfg, open("channels.json", "w", encoding="utf-8"), ensure_ascii=False, indent=2)

    lines = [f"فيديوهات الصفحة: {len(items)} فيديو، اتضاف {len(added)}، اتشال {len(dropped)}."]
    if failed:
        lines.append("قنوات مقدرتش أتأكد منها: " + "، ".join(failed))
    open("/tmp/videos_msg.txt", "w", encoding="utf-8").write("\n".join(lines))
    print("\n".join(lines))


if __name__ == "__main__":
    main()
