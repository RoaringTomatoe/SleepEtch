"""Check the actual packaged icon and MAIN/LAUNCHER defaults, including round icons."""
import os, re, subprocess, sys
from pathlib import Path

bt=Path(os.getenv("BT",os.getenv("ANDROID_HOME","")+"/build-tools/35.0.0"))
styles=["moon","tide","dawn","fox","orbit"]
def dump(*args):
    return subprocess.check_output([bt/"aapt2","dump",*args],text=True)
def icon(part):
    ids=re.findall(r'android:(?:roundIcon|icon)\([^)]*\)=@(0x\w+)',part)
    assert len(ids)==2 and ids[0]==ids[1],ids
    return ids[0]
def check(apk):
    data=dump("badging",apk)
    style=next(s for s in styles if re.search("application: .*icon='res/[^/]+/"+s+r"\.xml'",data))
    xml=dump("xmltree",apk,"--file","AndroidManifest.xml")
    app,*entries=xml.split("E: activity-alias ")
    assert len(entries)==len(styles)
    active=[]
    resources=dump("resources",apk)
    for i,entry in enumerate(entries):
        assert f'"cn.yeji.night.Launch{i}"' in entry
        assert '"android.intent.action.MAIN"' in entry and '"android.intent.category.LAUNCHER"' in entry
        assert re.search(icon(entry)+r" (?:drawable|mipmap)/"+styles[i]+r"\b",resources)
        if re.search(r"android:enabled\(.*?\)=true",entry):
            active.append(i)
            assert icon(entry)==icon(app)
    assert active==[styles.index(style)],active
    print(apk,style,active)
for path in sys.argv[1:] or ["build/local/SleepEtch.apk"]:
    check(path)
