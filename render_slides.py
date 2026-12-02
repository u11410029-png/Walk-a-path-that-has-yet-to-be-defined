import pymupdf
doc = pymupdf.open("20261125走一條沒被定義的路演講.pdf")
for i in [0,1,2,3,4,8,12,14,15,16,17,18,19,20]:
    page = doc[i]
    pix = page.get_pixmap(dpi=100)
    pix.save(f"slide_{i+1:02d}.png")
print("done")
