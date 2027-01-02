import base64, hashlib, io, itertools, json, zipfile, xml.etree.ElementTree as ET
from pathlib import Path
f=json.loads((Path(__file__).parent.parent/'scripts/fixtures/m61-word.json').read_text())
ns={'w':'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}
W='{'+ns['w']+'}'
checks=0
def check(v):
    global checks
    assert v
    checks+=1
sets=set()
for v in [f['prompt'], *f['variants']]:
    b=base64.b64decode(v['content_base64'],validate=True)
    check(hashlib.sha256(b).hexdigest()==v['checksum_sha256'])
    check(v['checksum_sha256'] not in sets);sets.add(v['checksum_sha256'])
    with zipfile.ZipFile(io.BytesIO(b)) as z:
        check(z.testzip() is None)
        check(set(z.namelist())=={'[Content_Types].xml','_rels/.rels','word/document.xml'})
        check(len(z.namelist())==3)
        check(all(i.file_size<16000 and not(i.flag_bits&1) for i in z.infolist()))
        rel=ET.fromstring(z.read('_rels/.rels'));check(len(rel)==1)
        check(rel[0].get('Target')=='word/document.xml' and rel[0].get('TargetMode') is None)
        ct=ET.fromstring(z.read('[Content_Types].xml'));check(any(x.get('ContentType')=='application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml' for x in ct))
        root=ET.fromstring(z.read('word/document.xml'));pars=root.findall('w:body/w:p',ns)
        t=[''.join(x.itertext()) for p in pars for x in p.findall('w:r/w:t',ns)]
        check(all(x.tag in {W+y for y in ['document','body','p','pPr','jc','r','rPr','rFonts','sz','b','t','sectPr','pgSz','pgMar']} for x in root.iter()))
        if 'title' in v:
            check(t==[v['title'],*v['order'].split(', ')])
            centered=v['style']=='Căn giữa · đậm · 16'
            check(pars[0].find('w:pPr/w:jc',ns).get(W+'val')==('center' if centered else 'left'))
            check((pars[0].find('w:r/w:rPr/w:b',ns) is not None)==centered)
            check(pars[0].find('w:r/w:rPr/w:sz',ns).get(W+'val')==('32' if centered else '24'))
            check(len(pars)==4)
        else: check(t[1:]==f['instruction'])
check(len(sets)==9)
check(len({(v['title'],v['style'],v['order']) for v in f['variants']})==8)
print(json.dumps({'status':'PASS','OOXML_checks':checks,'files':9}))
