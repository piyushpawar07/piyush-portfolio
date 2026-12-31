"""Render the supplied single-page credential locally. No PDF text is exported."""
import pymupdf
from PIL import Image

with pymupdf.open("source-assets/azure-certificate.pdf") as document:
    page = document[0]
    bitmap = page.get_pixmap(matrix=pymupdf.Matrix(2, 2), alpha=False)
    image = Image.frombytes("RGB", (bitmap.width, bitmap.height), bitmap.samples)
    image.save("public/certificates/azure-certificate.webp", quality=91, method=5)
