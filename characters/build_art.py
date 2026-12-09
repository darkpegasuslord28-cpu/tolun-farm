"""Karakter kimlik kartından görsel isteği üretir (tutarlılık: maske/kostüm/palet her istekte aynen eklenir).
Kullanım: python3 characters/build_art.py <istek_adı> <karakter_id>:<sahne>:<adet> [...]
sahne: aday | yakin | sahne | sarki  → requests/art/<istek_adı>.json"""
import json, sys
B = json.load(open("characters/characters.json"))
WHO = {"m": "a man", "f": "a woman", "mf": "a man and a woman", "?": "a person"}
SCENE = {"aday": "full body standing center stage of an abandoned grand opera theatre, facing the viewer",
         "yakin": "close portrait from chest up, the mask in sharp focus",
         "sahne": "performing on the stage, singing pose, one hand reaching forward, audience darkness",
         "sarki": "alone in a cinematic scene from the story of the song"}
def card(cid, scene):
    c = B["characters"][cid]
    return (f"{WHO[c['gender']]} wearing {c['mask']}, the face is completely hidden by the mask, {c['costume']}, "
            f"{SCENE[scene]}, color palette {c['palette']}, {c['light']}")
name, shots = sys.argv[1], []
for arg in sys.argv[2:]:
    cid, scene, n = arg.split(":")
    for k in range(int(n)):
        shots.append({"id": f"{cid}_{scene}_{k+1}", "prompt": card(cid, scene), "seed": 7000 + 97 * k + hash(cid) % 1000})
req = {"name": name, "model": "stabilityai/stable-diffusion-xl-base-1.0", "style": B["style"], "negative": B["negative"],
       "width": 768, "height": 1152, "steps": 8, "cfg": 1.5, "shots": shots}
json.dump(req, open(f"requests/art/{name}.json", "w"), ensure_ascii=False, indent=1)
print(name, len(shots), "görsel")
