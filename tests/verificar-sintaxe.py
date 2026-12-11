import re,subprocess,sys
for f in sys.argv[1:]:
    h=open(f,encoding='utf-8').read(); bad=0
    for i,m in enumerate(re.finditer(r'<script(?![^>]*\bsrc=)[^>]*>(.*?)</script>',h,re.S)):
        open('/tmp/_s.js','w',encoding='utf-8').write(m.group(1))
        r=subprocess.run(['node','--check','/tmp/_s.js'],capture_output=True,text=True)
        if r.returncode: bad+=1; print(f,'script',i,r.stderr[:300])
    print(f,'scripts com erro:',bad)
