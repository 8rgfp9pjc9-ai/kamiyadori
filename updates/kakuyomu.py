"""カクヨムの作品ページから、公開済みの話の一覧を読み、kakuyomu.json に書く。
GitHub Actions（.github/workflows/kakuyomu.yml）が数時間おきに動かす。手元でも python3 updates/kakuyomu.py で動く。
読むのは作品ページ1枚だけ。本文は読まない。"""
import json, pathlib, re, sys, urllib.request

WORK = '2912051606250347865'
KEEP = 60   # 新しいほうから残す数（サイトに出すのは過去3か月ぶんだけ）
OUT = pathlib.Path(__file__).with_name('kakuyomu.json')

req = urllib.request.Request(f'https://kakuyomu.jp/works/{WORK}', headers={'User-Agent': 'Mozilla/5.0 (compatible; episode-list/1.0)'})
html = urllib.request.urlopen(req, timeout=30).read().decode('utf-8')
m = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html, re.S)
if not m: sys.exit('作品ページの作りが変わったようです（__NEXT_DATA__ がない）')
state = json.loads(m[1])['props']['pageProps']['__APOLLO_STATE__']
eps = [{'id': e['id'], 'title': e['title'], 'date': e['publishedAt']} for e in state.values()
       if e.get('__typename') == 'Episode' and e.get('publishedAt') and e['id'].isdigit()]
if not eps: sys.exit('話の一覧を読めませんでした')   # 空で上書きしない
eps.sort(key=lambda e: e['date'], reverse=True)
new = json.dumps({'work': WORK, 'episodes': eps[:KEEP]}, ensure_ascii=False, indent=1) + '\n'
if OUT.exists() and OUT.read_text(encoding='utf-8') == new: print('変わりなし')
else: OUT.write_text(new, encoding='utf-8'); print('更新：', eps[0]['title'])
