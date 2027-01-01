#!/usr/bin/env python3
"""Generate narration via Google AI (Gemini TTS) using a saved key and matched voice profile.

Reads:
  - API key from GEMINI_API_KEY env var or ~/.config/gemini/key  (never printed)
  - Voice profile from ~/.config/gemini/voice.json  (voice, model, style)

Usage:
  python audio/gemini_speak.py SCENE_DIR [--voice Fenrir] [--style "..."] [--out take.wav]
  python audio/gemini_speak.py --text "Stop waiting and start winning!" --out test.wav
"""
import argparse, base64, json, os, pathlib, re, sys, urllib.error, urllib.request, wave

KEY_FILE = pathlib.Path.home() / '.config/gemini/key'
PROFILE_FILE = pathlib.Path.home() / '.config/gemini/voice.json'
DEFAULT_PROFILE = {
    'model': 'gemini-2.5-flash-preview-tts',
    'voice': 'Fenrir',
    'style': (
        'Speak as a bold, energetic, fast-paced American male storyteller: '
        'crisp articulation, deep confident punch, exciting momentum, '
        'dramatic emphasis on key words and punchlines, zero monotone'
    ),
    'sample_rate': 24000,
}

def load_key():
    k = os.environ.get('GEMINI_API_KEY') or os.environ.get('GOOGLE_API_KEY')
    if not k and KEY_FILE.exists():
        k = KEY_FILE.read_text(encoding='utf-8').strip()
    if not k:
        sys.exit(f'No Google AI API key found. Set GEMINI_API_KEY or save it to {KEY_FILE}')
    return k

def load_profile():
    if PROFILE_FILE.exists():
        return {**DEFAULT_PROFILE, **json.loads(PROFILE_FILE.read_text(encoding='utf-8-sig'))}
    return dict(DEFAULT_PROFILE)

def text_of(script_path):
    raw = '\n'.join(l for l in pathlib.Path(script_path).read_text(encoding='utf-8').splitlines() if not l.lstrip().startswith('#')).strip()
    raw = re.sub(r'\[(?:long )?pause\]', ' ... ', raw, flags=re.I)
    return re.sub(r'\s+', ' ', re.sub(r'\[[^\]]*\]', ' ', raw)).strip()

def synthesize(text, out_wav, voice=None, model=None, style=None):
    prof = load_profile()
    key = load_key()
    voice = voice or prof['voice']
    model = model or prof['model']
    style = style if style is not None else prof['style']
    prompt = f'{style}:\n\n{text}' if style else text

    url = f'https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent'
    payload = json.dumps({
        'contents': [{'parts': [{'text': prompt}]}],
        'generationConfig': {
            'responseModalities': ['AUDIO'],
            'speechConfig': {
                'voiceConfig': {
                    'prebuiltVoiceConfig': {'voiceName': voice}
                }
            },
        },
    }).encode('utf-8')
    req = urllib.request.Request(
        url,
        data=payload,
        headers={'x-goog-api-key': key, 'Content-Type': 'application/json'},
        method='POST',
    )
    try:
        with urllib.request.urlopen(req, timeout=180) as r:
            data = json.loads(r.read().decode('utf-8'))
    except urllib.error.HTTPError as e:
        msg = e.read().decode('utf-8', errors='ignore')[:600]
        sys.exit(f'Gemini TTS HTTP {e.code}: {msg}')

    part = data['candidates'][0]['content']['parts'][0]['inlineData']
    pcm = base64.b64decode(part['data'])
    mime = part.get('mimeType', '')
    m = re.search(r'rate=(\d+)', mime)
    sr = int(m.group(1)) if m else int(prof.get('sample_rate', 24000))

    out_path = pathlib.Path(out_wav)
    out_path.parent.mkdir(parents=True, exist_ok=True)
    if pcm[:4] == b'RIFF':
        out_path.write_bytes(pcm)
    else:
        with wave.open(str(out_path), 'wb') as w:
            w.setnchannels(1)
            w.setsampwidth(2)
            w.setframerate(sr)
            w.writeframes(pcm)
    print(f'gemini_tts ({voice}, {model}, {sr} Hz): {out_path}')

def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument('scene', nargs='?', help='Scene folder containing script.txt')
    ap.add_argument('--text', help='Direct text to speak instead of scene/script.txt')
    ap.add_argument('--voice')
    ap.add_argument('--model')
    ap.add_argument('--style')
    ap.add_argument('--out', default='take.wav')
    a = ap.parse_args()
    if a.text:
        text, out = a.text, a.out
    elif a.scene:
        sd = pathlib.Path(a.scene)
        text = text_of(sd / 'script.txt')
        out = str(sd / a.out) if not pathlib.Path(a.out).is_absolute() else a.out
    else:
        ap.error('Provide either SCENE_DIR or --text')
    synthesize(text, out, voice=a.voice, model=a.model, style=a.style)

if __name__ == '__main__':
    main()
