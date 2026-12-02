import os
from fontTools import subset

files = [r"off-the-map\index.html", r"off-the-map\assets\js\main.js", r"off-the-map\assets\css\style.css"]
text = "".join(open(f, encoding="utf-8").read() for f in files)
# every printable ASCII + common punctuation/symbols, so UI never falls back for Latin
base = "".join(chr(i) for i in range(32, 127))
extra = "①②③④⑤→←↑↓×≠✓✦↗·—…「」『』、。，；：！？（）《》〈〉…　°±≤≥∞★☆"
text += base + extra
chars = sorted(set(text))
print("unique chars:", len(chars))

options = subset.Options()
options.flavor = "woff2"
options.desubroutinize = True
font = subset.load_font(os.path.expandvars(r"%TEMP%\iansui-full.ttf"), options)
subsetter = subset.Subsetter(options)
subsetter.populate(text="".join(chars))
subsetter.subset(font)
out = r"off-the-map\assets\fonts\iansui-subset.woff2"
font.save(out)
print("saved", out, os.path.getsize(out))
