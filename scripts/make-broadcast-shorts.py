import subprocess, os, sys
from PIL import Image, ImageDraw, ImageFont
# 月1配信の縦型ショート（1080x1920）を作る。毎月 SRC・OUT・clips を書きかえて使う。
#   python scripts/make-broadcast-shorts.py   （作業ファイルは一時フォルダ、完成品は OUT）
import tempfile
S=tempfile.mkdtemp(prefix="shorts-")
SRC=r"C:\Users\skawa\Downloads\シーケンス 01_1.mp4"
OUT=r"C:\dev\_outputs\claft-HP\shorts-2027-01"
os.makedirs(OUT,exist_ok=True)
FB="C:/Windows/Fonts/BIZ-UDGothicB.ttc"
clips=[
 dict(name="01-wakaru-tte-iu", start=588, end=652,
  title=["「わかる〜！」って","言っちゃうとき。"], sub="正直に言うだけが、正解じゃない",
  cues=[(588,594,"みんなが「それ、わかる〜！」|ってなること、ないですか？"),
        (594,605,"「別に、そこまで言わんでいいのに」|みたいなことがある"),
        (605,611,"そういう悪口って|結構、盛り上がると思う"),
        (611,616,"そんなに思ってなくても|そのほうが、輪に入れるから"),
        (616,623,"でも「わかる」って言ってる自分に|ちょっと罪悪感が生まれたり"),
        (623,629,"正直に言うことだけが|正解じゃない"),
        (629,634,"合わせることが|あってもいい"),
        (634,639,"そのあと、ちょっと方向転換|「いいところもあるんじゃない？」"),
        (639,643,"いろんなやり方が|あると思う"),
        (643,652,"そうやって、自分なりに考える経験が|Yononakaで身につく")]),
 dict(name="02-hanabusa-kotsukotsu", start=737, end=808,
  title=["2027年を漢字1字で。","ぼくは「英」。"], sub="小さな「できた！」を積み重ねる",
  cues=[(737,743,"「英」っていう字は|「はなぶさ」とも読むみたいです"),
        (743,751,"小さな花が、房のようになって|まとまって咲く花のこと"),
        (751,759,"ちなみに、たんぽぽの漢字|「蒲公英」にも入ってる"),
        (759,770,"見たことはあるけど|めっちゃ難しい！"),
        (770,779,"毎日コツコツ|話したり、読んだりしながら"),
        (779,783,"「できた！」っていう実感を|積み重ねていく"),
        (783,790,"今の気持ちで「頑張るぞ」|ってやるのは、いいと思う"),
        (790,796,"でも、ずっと続けていかないと|今日1日では終わらないから"),
        (796,808,"1年間モチベーションを保って|コツコツ頑張りたい")]),
]
def ts(t):
    h=int(t//3600); m=int(t%3600//60); s=t%60
    return f"{h}:{m:02d}:{s:05.2f}"
for c in clips:
    W,H=1080,1920
    ov=Image.new("RGBA",(W,H),(0,0,0,0)); d=ImageDraw.Draw(ov)
    # top panel
    d.rounded_rectangle((60,170,1020,560),radius=36,fill=(255,250,240,245))
    f1=ImageFont.truetype(FB,82); f2=ImageFont.truetype(FB,40); f3=ImageFont.truetype(FB,36)
    y=220
    for line in c["title"]:
        w=d.textlength(line,font=f1); d.text(((W-w)/2,y),line,font=f1,fill=(34,34,34)); y+=108
    w=d.textlength(c["sub"],font=f2); d.text(((W-w)/2,y+14),c["sub"],font=f2,fill=(232,93,60))
    foot1="キープオンスクール｜1月のスクール配信"; foot2="▶ 本編は YouTube で"
    d.rounded_rectangle((150,1672,930,1828),radius=30,fill=(34,34,34,170))  # 背景が明るくても読めるように
    for t,yy,ff in ((foot1,1700,f3),(foot2,1760,f3)):
        w=d.textlength(t,font=ff); d.text(((W-w)/2,yy),t,font=ff,fill=(255,255,255))
    ovp=os.path.join(S,c["name"]+"-ov.png"); ov.save(ovp)
    ass=["[Script Info]","ScriptType: v4.00+","PlayResX: 1080","PlayResY: 1920","",
         "[V4+ Styles]","Format: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding",
         "Style: Cap,BIZ UDGothic,62,&H00FFFFFF,&H00FFFFFF,&H00222222,&H80000000,1,0,0,0,100,100,0,0,1,6,0,8,60,60,1330,1","",
         "[Events]","Format: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text"]
    for a,b,t in c["cues"]:
        ass.append(f"Dialogue: 0,{ts(a-c['start'])},{ts(b-c['start'])},Cap,,0,0,0,,{t.replace(chr(124), chr(92)+chr(78))}")
    assp=os.path.join(S,c["name"]+".ass"); open(assp,"w",encoding="utf-8-sig").write(chr(10).join(ass))
    dur=c["end"]-c["start"]
    fc=("[0:v]split[a][b];[a]scale=-2:1920,crop=1080:1920,boxblur=30:2,eq=brightness=-0.25[bg];"
        "[b]scale=1080:-2[fg];[bg][fg]overlay=(W-w)/2:620[v1];[v1][1:v]overlay=0:0[v2];"
        f"[v2]subtitles={c['name']}.ass,fade=t=in:st=0:d=0.4,fade=t=out:st={dur-0.6}:d=0.6[v];"
        f"[0:a]afade=t=in:st=0:d=0.3,afade=t=out:st={dur-0.6}:d=0.6[aout]")
    out=os.path.join(OUT,f"short-{c['name']}.mp4")
    cmd=["ffmpeg","-y","-ss",str(c["start"]),"-t",str(dur),"-i",SRC,"-i",ovp,"-filter_complex",fc,
         "-map","[v]","-map","[aout]","-c:v","libx264","-preset","medium","-crf","20","-pix_fmt","yuv420p",
         "-c:a","aac","-b:a","160k","-movflags","+faststart",out]
    r=subprocess.run(cmd,cwd=S,capture_output=True,text=True,encoding="utf-8",errors="replace")
    print(c["name"], r.returncode, r.stderr[-600:] if r.returncode else "ok")
    subprocess.run(["ffmpeg","-y","-ss","8","-i",out,"-frames:v","1",os.path.join(S,c["name"]+"-thumb.png")],capture_output=True)
