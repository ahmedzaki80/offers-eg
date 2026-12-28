#!/usr/bin/env python3
"""Weekly offer collector for offers-eg.

Two jobs, both run from a scheduled agent:

  probe     fetch the chain pages that answer over plain HTTP, print what each
            one shows, so the agent can judge which chains are worth reading
            and which need the cloud browser.
  apply     take candidates (from a JSON file the agent builds after reading a
            chain, by fetch or by browser) and insert the ones that survive
            validation: real source URL, real title, and either a future end
            date or a stated discount. Everything lands as status=collected.
            Nothing is ever published by this script.

Credentials: SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment
(the vault item "Supabase — offers-eg" holds a token that works too, see the
runbook). Never commit either.

Usage
  python3 collector/collect.py probe
  python3 collector/collect.py apply --candidates /tmp/candidates.json [--dry-run]
"""

import argparse
import datetime as dt
import json
import os
import re
import sys
import urllib.error
import urllib.parse
import urllib.request

UA = ("Mozilla/5.0 (Linux; Android 13) AppleWebKit/537.36 (KHTML, like Gecko) "
      "Chrome/120.0 Mobile Safari/537.36")

# Chains that answer over plain HTTP. Order matters: these are read first every
# week because they cost nothing. Anything else needs the cloud browser.
PROBE_TARGETS = [
    ("Carrefour Egypt", "https://www.carrefouregypt.com/mafegy/ar"),
    ("B.TECH", "https://www.btech.com"),
    ("El Ezaby", "https://www.elezabypharmacy.com"),
    ("Breadfast", "https://breadfast.com"),
    ("McDonald's Egypt", "https://www.mcdonalds.eg/ar"),
    ("Domino's Egypt", "https://www.dominos.com.eg"),
    ("Max Fashion", "https://www.maxfashion.com/eg/ar"),
]

SIGNAL = re.compile(r"خصم|تخفيض|عرض|عروض|discount|offer|%", re.I)
DATEISH = re.compile(r"\b\d{1,2}[/-]\d{1,2}([/-]\d{2,4})?\b|\b20\d{2}-\d{2}-\d{2}\b")


def supabase():
    url = os.environ.get("SUPABASE_URL", "").rstrip("/")
    key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "")
    if not url or not key:
        sys.exit("SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY must be set")
    return url, key


def api(url, key, path, params=None, method="GET", body=None):
    full = f"{url}/rest/v1{path}"
    if params:
        full += "?" + urllib.parse.urlencode(params)
    headers = {"apikey": key, "Authorization": "Bearer " + key,
               "Content-Type": "application/json", "Prefer": "return=representation"}
    data = json.dumps(body, ensure_ascii=False).encode() if body is not None else None
    req = urllib.request.Request(full, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=60) as r:
        raw = r.read()
        return json.loads(raw) if raw else []


def probe():
    for name, target in PROBE_TARGETS:
        try:
            req = urllib.request.Request(target, headers={"User-Agent": UA})
            with urllib.request.urlopen(req, timeout=25) as r:
                html = r.read().decode("utf-8", "replace")
            text = re.sub(r"<[^>]+>", " ", html)
            text = re.sub(r"\s+", " ", text)
            signals = len(SIGNAL.findall(text))
            dates = DATEISH.findall(text)
            print(f"{name:<18} {len(text):>7} chars | offer words {signals:>3} | dates {len(dates):>2} | {target}")
        except Exception as e:
            print(f"{name:<18} FAILED | {type(e).__name__} | {target}")


def parse_date(value):
    if not value:
        return None
    for fmt in ("%Y-%m-%d", "%d/%m/%Y", "%d-%m-%Y"):
        try:
            return dt.datetime.strptime(str(value)[:10], fmt).date()
        except ValueError:
            continue
    return None


def apply(candidates_path, dry_run):
    url, key = supabase()
    today = dt.date.today()

    # 1. retire what has already run out, so the queue never grows stale
    expired = api(url, key, "/offers", {"status": "eq.collected", "ends_at": f"lt.{today.isoformat()}"},
                  method="PATCH", body={"status": "expired"})
    print(f"expired {len(expired)} collected offers that were past their end date")

    candidates = json.load(open(candidates_path))
    businesses = {b["name_ar"]: b["id"] for b in api(url, key, "/businesses", {"select": "id,name_ar"})}
    recent = api(url, key, "/offers", {"select": "source_url,title_ar,created_at",
                                       "created_at": f"gte.{(today - dt.timedelta(days=21)).isoformat()}"})
    seen_urls = {o.get("source_url") for o in recent if o.get("source_url")}
    seen_titles = {(o.get("title_ar") or "").strip() for o in recent}

    inserted, rejected = 0, []
    for c in candidates:
        name = (c.get("business_name_ar") or "").strip()
        title = (c.get("title_ar") or "").strip()
        src = (c.get("source_url") or "").strip()
        ends = parse_date(c.get("ends_at"))
        discount = c.get("discount_percent")

        if name not in businesses:
            rejected.append((name, title, "business not in the database"))
            continue
        if not title or not src.startswith("http"):
            rejected.append((name, title, "missing title or source url"))
            continue
        if src in seen_urls or title in seen_titles:
            rejected.append((name, title, "duplicate of something collected in the last 21 days"))
            continue
        if not (ends and ends >= today) and not discount:
            rejected.append((name, title, "no future end date and no stated discount"))
            continue

        row = {
            "business_id": businesses[name],
            "title_ar": title,
            "description_ar": (c.get("description_ar") or None),
            "discount_percent": discount,
            "original_price": c.get("original_price"),
            "offer_price": c.get("offer_price"),
            "ends_at": ends.isoformat() if ends else (today + dt.timedelta(days=14)).isoformat(),
            "status": "collected",
            "source_url": src,
            "source_captured_at": dt.datetime.now(dt.timezone.utc).isoformat(),
            "attribution_text": c.get("attribution_text") or "من الموقع الرسمي للعلامة",
        }
        if not dry_run:
            created = api(url, key, "/offers", method="POST", body=[row])
            offer_id = created[0]["id"] if created else None
            existing_source = api(url, key, "/sources", {"select": "id", "url": f"eq.{src}"})
            if not existing_source:
                api(url, key, "/sources", method="POST",
                    body=[{"kind": "website", "url": src, "label": c.get("attribution_text") or name,
                           "business_id": businesses[name]}])
            print(f"inserted {offer_id} {name} | {title} | ends {row['ends_at']}")
        inserted += 1
        seen_urls.add(src)
        seen_titles.add(title)

    print(f"\ninserted {inserted}, rejected {len(rejected)}")
    for name, title, why in rejected:
        print(f"  rejected {name} | {title[:50]} | {why}")


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    sub = ap.add_subparsers(dest="cmd", required=True)
    sub.add_parser("probe")
    a = sub.add_parser("apply")
    a.add_argument("--candidates", required=True)
    a.add_argument("--dry-run", action="store_true")
    args = ap.parse_args()

    if args.cmd == "probe":
        probe()
    else:
        apply(args.candidates, args.dry_run)
