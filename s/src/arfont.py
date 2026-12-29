import uharfbuzz as hb, pathops, json
from fontTools.ttLib import TTFont
from fontTools.pens.transformPen import TransformPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
P='node_modules/@expo-google-fonts/alexandria/800ExtraBold/Alexandria_800ExtraBold.ttf'
face=hb.Face(hb.Blob.from_file_path(P)); font=hb.Font(face); U=face.upem; k=1000/U
tt=TTFont(P); gs=tt.getGlyphSet(); order=tt.getGlyphOrder(); out={}
for w in ['هاه','شفتك','فضولي','ها؟']:
    b=hb.Buffer(); b.add_str(w); b.guess_segment_properties(); hb.shape(font,b); path=pathops.Path(); x=0
    for i,p in zip(b.glyph_infos,b.glyph_positions): gs[order[i.codepoint]].draw(TransformPen(path.getPen(glyphSet=gs),(1,0,0,1,x+p.x_offset,p.y_offset))); x+=p.x_advance
    path.simplify(fix_winding=True); x0,y0,x1,y1=path.bounds; rec=DecomposingRecordingPen(None); path.draw(rec); q=[]
    for op,a in rec.value:
        if op=='qCurveTo' and a[-1] is None: # a closed curve with no corner points (dots)
            z=[(m*k,n*k) for m,n in a[:-1]]; md=lambda u,v:((u[0]+v[0])/2,(u[1]+v[1])/2); q.append(['M',*[round(v,1) for v in md(z[-1],z[0])]])
            for i,c in enumerate(z): q.append(['Q',*[round(v,1) for v in (*c,*md(c,z[(i+1)%len(z)]))]])
            continue
        pt=[(round(m*k,1),round(n*k,1)) for m,n in a]
        if op=='moveTo': q.append(['M',*pt[0]])
        elif op=='lineTo': q.append(['L',*pt[0]])
        elif op=='qCurveTo':
            for i in range(len(pt)-1):
                c=pt[i]; e=pt[i+1] if i==len(pt)-2 else ((c[0]+pt[i+1][0])/2,(c[1]+pt[i+1][1])/2); q.append(['Q',*c,*e])
        elif op=='curveTo': q.append(['C',*[v for z in pt for v in z]])
    out[w]={'cx':round((x0+x1)/2*k),'p':q}; print(w,len(q),round((x1-x0)/U,2),round(y0/U,2),round(y1/U,2))
f=json.load(open('font.json')); f['ar']=out; json.dump(f,open('font.json','w'),ensure_ascii=False,separators=(',',':'))
