"""셰도우 앱 아이콘 PNG 생성 (192 / 512)."""
from PIL import Image, ImageDraw, ImageFilter

SIZE = 512
img = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
d = ImageDraw.Draw(img)

# 배경: 둥근 사각형 + 대각선 그라데이션
bg = Image.new("RGBA", (SIZE, SIZE), (11, 14, 20, 255))
grad = Image.new("RGBA", (SIZE, SIZE), (0, 0, 0, 0))
gd = ImageDraw.Draw(grad)
for i in range(SIZE * 2):
    t = i / (SIZE * 2)
    r = int(124 * (1 - t) + 34 * t)
    g = int(108 * (1 - t) + 211 * t)
    b = int(255 * (1 - t) + 238 * t)
    gd.line([(i, 0), (0, i)], fill=(r, g, b, 46))
grad = grad.filter(ImageFilter.GaussianBlur(90))
bg.alpha_composite(grad)

mask = Image.new("L", (SIZE, SIZE), 0)
ImageDraw.Draw(mask).rounded_rectangle([0, 0, SIZE - 1, SIZE - 1], radius=110, fill=255)
img.paste(bg, (0, 0), mask)
d = ImageDraw.Draw(img)

# 사운드 웨이브(막대 5개)
cx, cy = SIZE / 2, SIZE / 2
heights = [70, 130, 190, 130, 70]
widths = 26
gap = 30
total = len(heights) * widths + (len(heights) - 1) * gap
x = cx - total / 2
for h in heights:
    d.rounded_rectangle([x, cy - h / 2, x + widths, cy + h / 2], radius=13, fill=(255, 255, 255, 235))
    x += widths + gap

# 아래 점 3개 (말하기 표시)
dot_y = cy + 128
for k in range(3):
    dx = cx - 56 + k * 56
    d.ellipse([dx - 11, dot_y - 11, dx + 11, dot_y + 11], fill=(34, 211, 238, 230))

img.save("icons/icon-512.png")
img.resize((192, 192), Image.LANCZOS).save("icons/icon-192.png")
print("ok")
