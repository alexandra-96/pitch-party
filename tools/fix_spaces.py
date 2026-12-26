"""Add word breaks to UltraStar charts whose syllables carry no spaces.
For each lyric line, choose where words start by joining syllables into the
most likely words (English + Spanish word frequencies). Writes the chart back
with a leading space on each word-start syllable (UltraStar convention)."""
import re,sys,functools
from wordfreq import zipf_frequency
NOTE=re.compile(r'^([:*FRG])(\s+-?\d+\s+\d+\s+-?\d+)\s?(.*?)(\r?\n?)$')
@functools.lru_cache(None)
def cost(w):
    k=re.sub(r"[^\w']+","",w.lower()).replace("'","'")
    if not k: return 0.5
    z=max(zipf_frequency(k,'en'),zipf_frequency(k,'es'))
    if z<=0: return 12+len(k)
    return 8-z
def segment(syls):
    n=len(syls);best=[0]+[1e9]*n;back=[0]*(n+1)
    for j in range(1,n+1):
        for i in range(max(0,j-6),j):
            w=''.join(s.strip() for s in syls[i:j])
            if j-i>1 and any(re.search(r"[,.!?;:]$",syls[k].strip()) for k in range(i,j-1)): continue  # punctuation ends a word
            c=best[i]+cost(w)
            if c<best[j]: best[j]=c;back[j]=i
    starts=set();j=n
    while j>0: i=back[j];starts.add(i);j=i
    return starts
def fix(path):
    lines=open(path,encoding='utf-8-sig').read().splitlines(keepends=True)
    groups=[[]]
    for idx,l in enumerate(lines):
        if l.startswith('-'): groups.append([]);continue
        m=NOTE.match(l)
        if m: groups[-1].append(idx)
    out=list(lines);changed=0;sample=[]
    for g in groups:
        syl=[NOTE.match(lines[i]).group(3) for i in g]
        real=[k for k,s in enumerate(syl) if s.strip() and s.strip()!='~']
        if not real: continue
        starts=segment([syl[k] for k in real])
        words=[]
        for pos,k in enumerate(real):
            if pos in starts and pos>0:
                m=NOTE.match(lines[g[k]]);out[g[k]]=f"{m.group(1)}{m.group(2)}  {m.group(3).lstrip()}{m.group(4)}";changed+=1
            if pos in starts: words.append('')
            words[-1]+=syl[k].strip()
        if len(sample)<4: sample.append(' '.join(words))
    open(path,'w',encoding='utf-8').write(''.join(out))
    return changed,sample
for p in sys.argv[1:]:
    c,s=fix(p);print(f"{c:4d} word breaks  {p.split('/')[-1]}");[print('   ',re.sub(r'[A-Za-zÀ-ÿ]{3,}',lambda m:m.group(0)[0]+'·'*(len(m.group(0))-1),x)) for x in s[:2]]
