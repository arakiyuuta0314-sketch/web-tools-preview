"""Build a simple internal-use link hub from known working public previews.
Only the app names, current preview links, and small state labels are shown.
No historical/comparison links, promotional copy, or release policy.
"""
from pathlib import Path
from urllib.parse import urlsplit
from html import escape
import json, re, subprocess

root=Path(__file__).resolve().parent
catalog=json.loads((root/"app-catalog.json").read_text(encoding="utf-8"))
apps=catalog["entries"]
assert catalog["schemaVersion"]==1 and apps
ids=set()
local_previews=[]
for app in apps:
    key=app["id"]
    assert re.fullmatch(r"[a-z0-9-]+",key) and key not in ids
    ids.add(key)
    u=app["url"]
    if u.startswith("./"):
        rel=urlsplit(u).path
        destination=(root/rel).resolve()
        assert destination.is_relative_to(root) and ".." not in Path(rel).parts
        if destination.is_dir(): destination=destination/"index.html"
        assert destination.is_file(),destination
        local_previews.append({"id":key, "entry":destination.relative_to(root).as_posix(),
                               "version":app.get("version", "")})
    else:
        x=urlsplit(u)
        assert x.scheme=="https" and x.hostname=="arakiyuuta0314-sketch.github.io",u

# Generate registered previews and reject unregistered new local entries before
# writing the portal. ASCII JSON keeps the subprocess input portable on Windows.
subprocess.run(["node", str(root/"build-preview-versions.mjs")],
               input=json.dumps(local_previews), text=True, check=True)

def e(t):return escape(str(t),quote=True)
items=[]
for app in apps:
    status=app["stage"] if app["stage"] in ("開発中", '保留・中断') else "Web版"
    items.append('''<a class="app" href="{url}">
      <span class="emoji" aria-hidden="true">{emoji}</span>
      <span class="body"><strong>{name}</strong><small>{status}</small><small class="version">{version}</small></span>
      <span class="arrow" aria-hidden="true">→</span>
    </a>'''.format(url=e(app["url"]),emoji=e(app["emoji"]),name=e(app["name"]),status=e(status),version=e(app.get("version", ""))))

html='''<!doctype html>
<html lang="ja"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow,noarchive">
<meta name="theme-color" content="#f7faf7">
<title>アプリ一覧</title>
<link rel="stylesheet" href="app-index.css">
</head><body>
<main><header><h1>アプリ一覧</h1><p>開発中・確認用のWeb版をまとめています。</p></header>
<nav class="apps" aria-label="アプリ一覧">
{items}
</nav>
<p class="note">開発用のリンク集です。Web版の今後の扱いは未定です。</p>
</main></body></html>
'''.format(items="\n".join(items))
(root/"index.html").write_text(html,encoding="utf-8")
print("SIMPLE_HUB_BUILT",len(apps),"APPS")
