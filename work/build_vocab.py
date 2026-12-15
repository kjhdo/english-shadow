# -*- coding: utf-8 -*-
"""data.js의 각 문장에 vocab 배열을 넣고 다시 씀. blank는 expr를 문장에서 ____로 가려 자동 생성."""
import json
import re
import sys

sys.path.insert(0, __file__.rsplit('/', 1)[0])
from vocab_src import VOCAB  # noqa: E402

path = 'data.js'
s = open(path, encoding='utf-8').read()
head = s[:s.index('window.VIDEOS =')]
pre, rest = s[s.index('window.VIDEOS ='):].split('=', 1)
V = json.loads(rest.strip().rstrip(';').strip())

errors = []
used = set()
for vi, v in enumerate(V):
    for si, sent in enumerate(v['sentences']):
        sent.pop('vocab', None)
        key = (v['id'], si)
        rows = VOCAB.get(key)
        if not rows:
            errors.append('missing vocab: %s #%d' % key)
            continue
        used.add(key)
        items = []
        for expr, meaning, pos in rows:
            m = re.search(re.escape(expr), sent['en'], re.I)
            if not m:
                errors.append('expr not in sentence: %s #%d "%s"' % (key[0], si, expr))
                continue
            blank = sent['en'][:m.start()] + '____' + sent['en'][m.end():]
            items.append({'expr': sent['en'][m.start():m.end()], 'meaning': meaning, 'pos': pos, 'blank': blank})
        sent['vocab'] = items

extra = set(VOCAB) - used
if extra:
    errors.append('unused keys: %s' % sorted(extra))
if errors:
    print('\n'.join(errors))
    sys.exit(1)

total = sum(len(x['vocab']) for v in V for x in v['sentences'])
out = head + pre + '= ' + json.dumps(V, ensure_ascii=False, indent=2) + ';\n'
open(path, 'w', encoding='utf-8').write(out)
print('sentences with vocab: %d / %d' % (sum(1 for v in V for x in v['sentences'] if x['vocab']),
                                         sum(len(v['sentences']) for v in V)))
print('vocab items:', total)
