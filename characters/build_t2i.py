"""Kimlik kartından GPU görsel isteği (RealVisXL V5, aday seçimi CLIP ile; ref varsa IP-Adapter ile aynı karakter).
python3 characters/build_t2i.py <istek_adı> <karakter>:<sahne>[:aday_sayısı] ...  → requests/i2v/<istek_adı>.json"""
import json, sys
B = json.load(open("characters/characters.json"))
WHO = {"m": "a man", "f": "a woman", "mf": "a man and a woman", "?": "a mysterious figure", "ff4": "a girl group of four young women standing together in formation", "mm4": "a boy band of four young men standing together in formation"}
SCENE = {"aday": ("full body, standing at the center of the stage of an abandoned grand opera theatre, facing the viewer", [832, 1216]),
         "yakin": ("close-up portrait from chest up, the mask in sharp focus, shallow depth of field", [832, 1216]),
         "sahne": ("singing on the theatre stage under a spotlight, one hand reaching toward the dark audience", [832, 1216])}
items, ip = [], False
for k, arg in enumerate(sys.argv[2:]):
    p = arg.split(":"); cid, sc = p[0], p[1]; n = int(p[2]) if len(p) > 2 else 3
    c = B["characters"][cid]; desc, size = SCENE[sc]
    prompt = (f"{WHO[c['gender']]} wearing {c['mask']}, the face is completely hidden behind the mask, {c['costume']}, {desc}, "
              f"color palette of {c['palette']}, {c['light']}, {B['style']}, realistic photo, shot on 35mm film, high detail")
    it = {"id": f"{cid}_{sc}", "model": "t2i", "size": size, "cands": n, "seed": 4100 + 131 * k, "steps": 32, "cfg": 5.0,
          "action": f"{WHO[c['gender']]} wearing {c['mask'].split(',')[0]}", "prompt": prompt, "negative": B["negative"]}
    if c.get("ref"): it["ref"] = c["ref"]; it["ip_scale"] = 0.6; ip = True
    items.append(it)
req = {"name": sys.argv[1], "t2i_model": "SG161222/RealVisXL_V5.0", "items": items}
if ip: req["ip_adapter"] = True
json.dump(req, open(f"requests/i2v/{sys.argv[1]}.json", "w"), ensure_ascii=False, indent=1)
print(sys.argv[1], len(items), "kare ×", [i["cands"] for i in items])
