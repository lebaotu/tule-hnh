"""Independent parsing of exact authored fixtures, not a Scratch VM."""
import base64, hashlib, io, json, math, zipfile, xml.etree.ElementTree as ET
from pathlib import Path
f=json.loads((Path(__file__).parent.parent/'scripts/fixtures/m62-scratch.json').read_text())
count=0
def check(v):
    global count
    assert v
    count+=1
seen=set()
for v in [f['prompt'],*f['variants']]:
    raw=base64.b64decode(v['content_base64'],validate=True);h=hashlib.sha256(raw).hexdigest()
    check(h==v['checksum_sha256']);check(h not in seen);seen.add(h)
    with zipfile.ZipFile(io.BytesIO(raw)) as z:
        check(z.testzip() is None);check(len(z.namelist())==3);check(all(i.file_size<16000 and not(i.flag_bits&1) for i in z.infolist()))
        p=json.loads(z.read('project.json'));check(p['extensions']==[] and p['monitors']==[] and p['meta']['semver']=='3.0.0')
        check(len(p['targets'])==2);stage,sprite=p['targets'];check(stage['isStage'] and not sprite['isStage'])
        names={'project.json'}
        for t in p['targets']:
            check(not(t['variables'] or t['lists'] or t['broadcasts'] or t['sounds'] or t['comments']))
            check(len(t['costumes'])==1 and t['currentCostume']==0)
            c=t['costumes'][0];asset=z.read(c['md5ext']);check(c['assetId']==hashlib.md5(asset).hexdigest() and c['md5ext']==c['assetId']+'.svg')
            names.add(c['md5ext']);check(c['dataFormat']=='svg')
            svg=ET.fromstring(asset);check(all(e.tag.split('}')[-1] in {'svg','path','circle','rect'} and not any(k.lower().endswith('href') or k.lower().startswith('on') for k in e.attrib) for e in svg.iter()))
        check(set(z.namelist())==names);check(stage['blocks']=={})
        B=sprite['blocks'];check(len(B)==6)
        heads=[k for k,b in B.items() if b['topLevel']];check(len(heads)==1)
        top=heads[0];check(B[top]['opcode']=='event_whenflagclicked' and B[top]['parent'] is None)
        visited=set();state=[None,None,None];trace=[]
        def n(b,key):
            inp=b['inputs'][key];check(inp[0]==1 and inp[1][0] in [4,6,8]);return int(inp[1][1])
        def run(k,parent):
            while k is not None:
                b=B[k];check(b['parent']==parent and not b['shadow'] and not b['fields'])
                check(b['opcode'] in {'event_whenflagclicked','motion_gotoxy','motion_pointindirection','control_repeat','motion_movesteps','motion_turnright'})
                visited.add(k);o=b['opcode']
                if o=='motion_gotoxy':state[:2]=[n(b,'X'),n(b,'Y')]
                elif o=='motion_pointindirection':state[2]=n(b,'DIRECTION');trace.append(tuple(state))
                elif o=='control_repeat':
                    r=n(b,'TIMES');check(r in [3,4]);sub=b['inputs']['SUBSTACK'];check(sub[0]==2)
                    for _ in range(r):run(sub[1],k)
                elif o=='motion_movesteps':
                    d=n(b,'STEPS');check(d in [10,20]);state[0]+=round(d*math.sin(math.radians(state[2])),8);state[1]+=round(d*math.cos(math.radians(state[2])),8);trace.append(tuple(state))
                elif o=='motion_turnright':
                    a=n(b,'DEGREES');check(a in [45,90]);state[2]+=a;trace.append(tuple(state))
                parent,k=k,b['next']
        run(top,None);check(visited==set(B));check(trace[0]==(-120,0,90))
        r,d,a=(int(v[k]) for k in ('repeat','steps','angle')) if 'repeat' in v else (3,10,45)
        check(trace==[(-120+i*d,0,90) for i in range(r+1)]+[(-120+r*d,0,90+a)])
        check(tuple(state)==(-120+r*d,0,90+a))
check(len(seen)==9);check(len({(v['repeat'],v['steps'],v['angle']) for v in f['variants']})==8)
print(json.dumps({'status':'PASS','SB3_checks':count,'files':9}))
