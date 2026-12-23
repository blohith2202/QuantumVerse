import re,sys
import xml.etree.ElementTree as ET
from pathlib import Path
B='https://quantum-verse-hazel.vercel.app/'
d=Path(sys.argv[1] if len(sys.argv)>1 else 'dist')
P=['index','learn','gates','lab','experiments','roadmap']
U=[B if p=='index' else B+p+'.html' for p in P]
bad,titles,descs=[],[],[]
def read(n):
    if (d/n).exists(): return (d/n).read_text(encoding='utf-8-sig',errors='replace')
    bad.append(n+': file missing'); return ''
def attr(tag,a):
    m=re.search(r'\s'+a+r'\s*=\s*(["\'])(.*?)\1',tag,re.I|re.S)
    return m.group(2).strip() if m else ''
for p,u in zip(P,U):
    n=p+'.html'; h=read(n)
    if not h: continue
    h=re.sub(r'<!--.*?-->|<svg\b.*?</svg>|<script\b.*?</script>','',h,flags=re.S|re.I)
    tags=lambda t: re.findall(r'<'+t+r'\b[^>]*>',h,re.I)
    body=lambda t: [re.sub(r'<[^>]+>',' ',x).strip() for x in re.findall(r'<'+t+r'\b[^>]*>(.*?)</'+t+'>',h,re.S|re.I)]
    meta=lambda k: [attr(x,'content') for x in tags('meta') if attr(x,'name').lower()==k]
    t,de,h1=body('title'),meta('description'),body('h1')
    others=[q+'.html' for q in P if q!=p]
    links=[attr(x,'href').split('#')[0] for x in tags('a')]
    checks={
      'one title': len(t)==1 and t[0],
      'one description': len(de)==1 and de[0],
      'correct canonical': [attr(x,'href') for x in tags('link') if attr(x,'rel').lower()=='canonical']==[u],
      'one h1': len(h1)==1 and h1[0],
      'a paragraph of 8+ words': any(len(x.split())>=8 for x in body('p')),
      'link to another page': any(l.split('/')[-1] in others or (l=='/' and p!='index') for l in links),
      'no noindex': not any('noindex' in x.lower() for x in meta('robots')+meta('googlebot')),
      'Google verification tag': p!='index' or meta('google-site-verification'),
      'unique title and description': not (set(t)&set(titles) or set(de)&set(descs))}
    titles+=t; descs+=de
    bad+=[n+': needs '+k for k,ok in checks.items() if not ok]
s=read('sitemap.xml')
if s:
    try:
        locs=[e.text.strip() for e in ET.fromstring((d/'sitemap.xml').read_bytes()).iter() if e.tag.endswith('}loc')]
        if sorted(locs)!=sorted(U): bad.append('sitemap.xml: wrong addresses')
    except Exception: bad.append('sitemap.xml: invalid XML')
r=read('robots.txt').lower().replace(' ','').splitlines()
if r and ('sitemap:'+B+'sitemap.xml' not in r or 'disallow:/' in r): bad.append('robots.txt: wrong content')
print('\n'.join('FAIL  '+x for x in bad) if bad else 'ALL STEP 1-4 CHECKS PASSED. You can deploy now.')
