import pymupdf, io
out = []
for path in ["20261125走一條沒被定義的路演講.pdf", "王禹翔老師演講心得.PDF"]:
    doc = pymupdf.open(path)
    out.append("="*30 + f" {path} pages: {len(doc)}")
    for i, page in enumerate(doc):
        out.append(f"\n--- page {i+1} ---")
        out.append(page.get_text())
    doc.close()
open("extracted.txt","w",encoding="utf-8").write("\n".join(out))
print("ok")
