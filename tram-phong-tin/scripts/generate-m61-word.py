"""Generate deterministic, benign DOCX fixtures. No external dependencies or inputs."""
import base64, hashlib, io, itertools, json, zipfile
from pathlib import Path
from xml.sax.saxutils import escape
W='http://schemas.openxmlformats.org/wordprocessingml/2006/main'
CT='http://schemas.openxmlformats.org/package/2006/content-types'
REL='http://schemas.openxmlformats.org/package/2006/relationships'
def doc(title, centered, order, prompt=False):
    def para(text, align='left', bold=False, size=24):
        return f'<w:p><w:pPr><w:jc w:val="{align}"/></w:pPr><w:r><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial"/><w:sz w:val="{size}"/>'+('<w:b/>' if bold else '')+f'</w:rPr><w:t>{escape(text)}</w:t></w:r></w:p>'
    body=para(title,'center' if centered else 'left',centered,32 if centered else 24)
    for line in order: body+=para(line)
    files={
      '[Content_Types].xml':f'<Types xmlns="{CT}"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
      '_rels/.rels':f'<Relationships xmlns="{REL}"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
      'word/document.xml':f'<w:document xmlns:w="{W}"><w:body>{body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:body></w:document>'
    }
    b=io.BytesIO()
    with zipfile.ZipFile(b,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for name,xml in files.items():
            info=zipfile.ZipInfo(name,(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED
            z.writestr(info, '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'+xml)
    raw=b.getvalue()
    return dict(content_base64=base64.b64encode(raw).decode(),checksum_sha256=hashlib.sha256(raw).hexdigest())
instruction=['Gõ tiêu đề: Góc đọc sách.','Tiêu đề căn giữa, in đậm, cỡ 16.','Gõ ba dòng theo thứ tự: An, Bình, Chi.','Tệp thử có sẵn; không phải bài Word tự soạn.']
prompt=doc('PHIẾU WORD MẪU',True,instruction)
variants=[]
for title,style,order in itertools.product(['Góc đọc sách','Góc sân trường'],['Căn giữa · đậm · 16','Căn trái · thường · 12'],['An, Bình, Chi','Chi, Bình, An']):
    variants.append(dict(title=title,style=style,order=order,**doc(title,style.startswith('Căn giữa'),order.split(', '))))
Path(__file__).with_name('fixtures').joinpath('m61-word.json').write_text(json.dumps(dict(prompt=prompt,instruction=instruction,variants=variants),ensure_ascii=False,indent=2)+'\n')
