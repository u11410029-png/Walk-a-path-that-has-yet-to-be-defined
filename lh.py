import json
p = r"C:\Users\User\.cache\opencode\browser-exports\4127765dd60513e5574914eade1a409df91b6be274e2a8df5204bea810a07437\014e6b32-0a87-4bb3-94da-efe40f89a3c4\0\lighthouse.json"
d = json.load(open(p, encoding="utf-8"))
for key in ["color-contrast", "label-content-name-mismatch", "target-size"]:
    a = d["audits"][key]
    print("===", key)
    items = a.get("details", {}).get("items", [])
    for it in items[:12]:
        node = it.get("node", {})
        print("-", node.get("selector"), "|", node.get("snippet", "")[:160])
        if it.get("explanation"):
            print("  ", it["explanation"][:200])
