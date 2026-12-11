"""Generate a crisp pixel-art Miami icon for the EXE and repository."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path("assets")
OUT.mkdir(parents=True, exist_ok=True)
S = 64
im = Image.new("RGB", (S, S), (19, 12, 46))
d = ImageDraw.Draw(im)

# Sunset sky bands and sun.
for y, color in [(0,(35,18,85)),(8,(91,24,117)),(16,(181,35,126)),(24,(245,83,108)),(32,(255,139,76))]:
    d.rectangle((0,y,63,y+8), fill=color)
d.rectangle((22,18,41,37), fill=(255,218,112))
d.rectangle((19,25,44,31), fill=(255,218,112))
d.rectangle((23,34,40,38), fill=(255,218,112))

# Water and horizon.
d.rectangle((0,39,63,51), fill=(30,31,105))
for y in (41,44,47,50):
    d.rectangle((4,y,59,y+1), fill=(246,80,145) if y != 47 else (255,180,91))

# Skyline blocks.
buildings = [
    (2,31,9,42),(10,27,17,42),(19,34,24,42),(27,25,35,42),
    (38,30,44,42),(47,26,54,42),(56,33,62,42)
]
for x1,y1,x2,y2 in buildings:
    d.rectangle((x1,y1,x2,y2), fill=(21,19,61))
    for wx in range(x1+2,x2,3):
        for wy in range(y1+3,y2-1,4):
            d.rectangle((wx,wy,wx+1,wy+1), fill=(83,220,255))

# Palm silhouettes.
d.rectangle((8,14,10,43), fill=(12,13,32))
d.polygon([(9,15),(1,9),(2,7),(10,12),(14,4),(16,5),(12,14),(21,9),(22,11),(12,16)], fill=(12,13,32))
d.rectangle((53,15,55,43), fill=(12,13,32))
d.polygon([(54,16),(46,10),(47,8),(55,13),(59,5),(61,6),(57,15),(63,11),(63,13),(56,18)], fill=(12,13,32))

# Foreground boulevard and front-facing lowrider.
d.rectangle((0,52,63,63), fill=(13,11,31))
d.polygon([(15,54),(21,48),(43,48),(50,54),(54,60),(10,60)], fill=(8,14,32))
d.rectangle((19,50,45,56), fill=(10,26,57))
d.rectangle((23,48,41,52), fill=(15,38,78))
d.rectangle((24,49,40,51), fill=(255,104,173))
d.rectangle((12,54,18,56), fill=(255,207,113))
d.rectangle((46,54,52,56), fill=(255,207,113))
d.rectangle((18,57,46,59), fill=(5,8,20))
d.rectangle((16,59,22,62), fill=(3,4,14))
d.rectangle((42,59,48,62), fill=(3,4,14))
d.rectangle((0,61,63,62), fill=(36,26,83))

# Integer nearest-neighbor enlargement keeps the pixel edges crisp.
im = im.resize((256,256), Image.Resampling.NEAREST)
im.save(OUT / "miami-icon.png")
im.save(OUT / "miami.ico", sizes=[(16,16),(32,32),(48,48),(64,64),(128,128),(256,256)])
print("Generated assets/miami-icon.png and assets/miami.ico")
