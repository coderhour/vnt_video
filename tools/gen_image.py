"""Generate one still with Gemini's image model (GOOGLE_API_KEY): python3 tools/gen_image.py <out.jpg> <aspect e.g. 9:16> "<prompt>" [ref.png ...]
Reference images (same family, same room) keep the characters consistent across a video's stills.
Used for the family scenes of the parent series (no real family footage exists). Every still is AI-generated: declare it on posting."""
import base64, json, os, sys, urllib.request

MODEL = 'gemini-3-pro-image'
out, aspect, prompt, *refs = sys.argv[1:]
parts = [{'inlineData': {'mimeType': 'image/png' if r.endswith('.png') else 'image/jpeg', 'data': base64.b64encode(open(r, 'rb').read()).decode()}} for r in refs]
body = {'contents': [{'parts': parts + [{'text': prompt}]}],
        'generationConfig': {'responseModalities': ['IMAGE'], 'imageConfig': {'aspectRatio': aspect, 'imageSize': '2K'}}}
req = urllib.request.Request(f'https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent',
                             json.dumps(body).encode(), {'Content-Type': 'application/json', 'x-goog-api-key': os.environ['GOOGLE_API_KEY']})
res = json.load(urllib.request.urlopen(req, timeout=300))
for p in res['candidates'][0]['content']['parts']:
    if 'inlineData' in p:
        open(out, 'wb').write(base64.b64decode(p['inlineData']['data']))
        print(out)
        break
else:
    sys.exit(f'no image: {json.dumps(res)[:500]}')
