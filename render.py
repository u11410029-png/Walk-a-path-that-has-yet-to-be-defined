import pymupdf
doc = pymupdf.open("王禹翔老師演講心得.PDF")
print(len(doc))
for i, page in enumerate(doc):
    pix = page.get_pixmap(dpi=200)
    pix.save(f"reflection_p{i+1}.png")
print("done")
