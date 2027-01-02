"""Generate a small closed Scratch 3 sample family with original SVG assets."""
import base64, hashlib, io, itertools, json, zipfile
from pathlib import Path
def compact(v):return json.dumps(v,ensure_ascii=False,separators=(',',':')).encode()
def asset(svg,name,cx,cy):
    raw=svg.encode();h=hashlib.md5(raw).hexdigest()
    return dict(assetId=h,name=name,md5ext=h+'.svg',dataFormat='svg',rotationCenterX=cx,rotationCenterY=cy),raw
back,back_bytes=asset('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360"><rect width="480" height="360" fill="#eaf5f3"/><path d="M0 180H480M240 0V360" stroke="#aac9c8" stroke-width="2"/><path d="M120 120V240M200 120V240" stroke="#287a88" stroke-width="2" stroke-dasharray="4 6"/><circle cx="200" cy="180" r="17" fill="#f1ca70" opacity=".7"/></svg>','Lưới đường đi',240,180)
robot,robot_bytes=asset('<svg xmlns="http://www.w3.org/2000/svg" width="44" height="32" viewBox="0 0 44 32"><rect x="2" y="3" width="32" height="26" rx="7" fill="#155d73"/><circle cx="15" cy="12" r="3" fill="#fff"/><circle cx="15" cy="21" r="3" fill="#fff"/><path d="M28 8L42 16L28 24Z" fill="#f0b44d"/></svg>','Robot',22,16)
def block(op,parent,next,inputs=None,top=False):
    v=dict(opcode=op,next=next,parent=parent,inputs=inputs or {},fields={},shadow=False,topLevel=top)
    if top:v.update(x=40,y=40)
    return v
def num(v):return [1,[4,str(v)]]
def sample(repeats,steps,angle,starter=False):
    blocks={
      'flag':block('event_whenflagclicked',None,'home',top=True),
      'home':block('motion_gotoxy','flag','heading',{'X':num(-120),'Y':num(0)}),
      'heading':block('motion_pointindirection','home','loop',{'DIRECTION':[1,[8,'90']]}),
      'loop':block('control_repeat','heading','turn',{'TIMES':[1,[6,str(repeats)]],'SUBSTACK':[2,'move']}),
      'move':block('motion_movesteps','loop',None,{'STEPS':num(steps)}),
      'turn':block('motion_turnright','loop',None,{'DEGREES':num(angle)})}
    stage=dict(isStage=True,name='Stage',variables={},lists={},broadcasts={},blocks={},comments={},currentCostume=0,costumes=[back],sounds=[],volume=100,layerOrder=0,tempo=60,videoTransparency=50,videoState='off',textToSpeechLanguage=None)
    sprite=dict(isStage=False,name='Robot mẫu' if starter else 'Robot',variables={},lists={},broadcasts={},blocks=blocks,comments={},currentCostume=0,costumes=[robot],sounds=[],volume=100,layerOrder=1,visible=True,x=-120,y=0,size=100,direction=90,draggable=False,rotationStyle='all around')
    project=compact(dict(targets=[stage,sprite],monitors=[],extensions=[],meta=dict(semver='3.0.0',vm='0.2.0',agent='Tram Phong Tin synthetic fixture')))
    out=io.BytesIO()
    with zipfile.ZipFile(out,'w',compression=zipfile.ZIP_DEFLATED) as z:
        for name,b in [('project.json',project),(back['md5ext'],back_bytes),(robot['md5ext'],robot_bytes)]:
            info=zipfile.ZipInfo(name,(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,b)
    b=out.getvalue()
    return dict(content_base64=base64.b64encode(b).decode(),checksum_sha256=hashlib.sha256(b).hexdigest())
instruction=['Robot bắt đầu tại x = -120, y = 0, hướng 90°.', 'Bấm cờ xanh: lặp đúng 4 lần, mỗi lần đi 20 bước.', 'Sau khi lặp, quay phải 90° đúng một lần.', 'Mục tiêu: x = -40, y = 0, hướng 180°. Giữ khối khởi tạo.', 'Chỉ thử các mẫu cố định, chưa phải Scratch editor.']
variants=[dict(repeat=str(r),steps=str(s),angle=str(a),**sample(r,s,a)) for r,s,a in itertools.product([4,3],[20,10],[90,45])]
Path(__file__).with_name('fixtures').joinpath('m62-scratch.json').write_text(json.dumps(dict(prompt=sample(3,10,45,True),instruction=instruction,variants=variants),ensure_ascii=False,indent=2)+'\n')
