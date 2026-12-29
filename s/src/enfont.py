# Letters for the big English words. Usage: python3 enfont.py "OH I SEE YOU CURIOUS HUH"
import json,sys
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
f=TTFont('/home/claude/hg/node_modules/@expo-google-fonts/bricolage-grotesque/800ExtraBold/BricolageGrotesque_800ExtraBold.ttf'); g=f.getGlyphSet(); c=f.getBestCmap(); o={}
for ch in sorted(set(sys.argv[1])-{' '}):
    p=DecomposingRecordingPen(g); g[c[ord(ch)]].draw(p); r=[]
    for op,a in p.value:
        if op=='moveTo': r.append(['M',*a[0]])
        elif op=='lineTo': r.append(['L',*a[0]])
        elif op=='qCurveTo':
            pts=list(a)
            for i in range(len(pts)-1):
                q=pts[i]; e=pts[i+1] if i==len(pts)-2 else ((q[0]+pts[i+1][0])/2,(q[1]+pts[i+1][1])/2); r.append(['Q',*q,*e])
        elif op=='curveTo': r.append(['C',*[v for q in a for v in q]])
    o[ch]={'w':g[c[ord(ch)]].width,'p':[[x[0]]+[round(v) for v in x[1:]] for x in r]}
d=json.load(open('font.json')); d['g']=o; json.dump(d,open('font.json','w'),ensure_ascii=False,separators=(',',':'))
