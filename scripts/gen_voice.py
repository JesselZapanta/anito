"""Generate expressive bilingual voiceline packs.

English  : Kokoro-82M local neural TTS (kokoro-onnx) — per-character voice
           casting + emotional pacing, one of the most natural open models.
Tagalog  : Microsoft neural fil-PH voices via edge-tts (native Tagalog voices).
Both are mastered with ffmpeg (hero polish + cinematic monster FX for bosses).
Output:
    public/audio/vo/en/{clip}.mp3
    public/audio/vo/tl/{clip}.mp3

Usage:
    pip install edge-tts imageio-ffmpeg kokoro-onnx soundfile
    python scripts/gen_voice.py
"""

import asyncio
import json
import os
import pathlib
import subprocess
import sys
import time
import urllib.error
import urllib.request

import edge_tts
import imageio_ffmpeg
import soundfile as sf
from kokoro_onnx import Kokoro

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio" / "vo"
TMP = ROOT / "scripts" / "_voice_tmp"
MODELS = ROOT / "scripts" / "_models"
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()

KOKORO_MODEL = MODELS / "kokoro-v1.0.onnx"
KOKORO_VOICES = MODELS / "voices-v1.0.bin"
KOKORO_URLS = {
    KOKORO_MODEL: "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/kokoro-v1.0.onnx",
    KOKORO_VOICES: "https://github.com/thewh1teagle/kokoro-onnx/releases/download/model-files-v1.0/voices-v1.0.bin",
}

HEROES = ["babaylan", "bagani", "albularyo", "mandaragat", "paraluman"]
BOSSES = ["kapre", "haring_tikbalang"]

# English casting: Kokoro voices picked for timbre + personality.
EN_CAST = {
    "babaylan": {"voice": "af_heart", "speed": 0.98},
    "bagani": {"voice": "am_michael", "speed": 1.04},
    "albularyo": {"voice": "af_nicole", "speed": 0.9},
    "mandaragat": {"voice": "am_puck", "speed": 1.08},
    "paraluman": {"voice": "af_bella", "speed": 1.0},
    "kapre": {"voice": "am_onyx", "speed": 0.92},
    "haring_tikbalang": {"voice": "am_fenrir", "speed": 0.96},
}

# Emotional pacing per line for the English Kokoro lines (fallback when no ElevenLabs key).
EN_LINE_SPEED = {
    "start": 1.0,
    "levelup": 1.07,
    "boss": 1.05,
    "victory": 1.09,
    "defeat": 0.88,
}

# ---------------------------------------------------------------------------
# ElevenLabs (primary when ELEVENLABS_API_KEY is in the env or .env.local)
# ---------------------------------------------------------------------------
ELEVEN_MODEL = "eleven_v3"
ELEVEN_ENDPOINT = "https://api.elevenlabs.io/v1/text-to-speech"
ELEVEN_CAST = {
    "babaylan": {"voice_id": "EXAVITQu4vr4xnSDxMaL", "name": "Sarah"},
    "bagani": {"voice_id": "SOYHLrjzK2X1ezoPC6cr", "name": "Harry"},
    "albularyo": {"voice_id": "Xb7hH8MSUJpSbSDYk0k2", "name": "Alice"},
    "mandaragat": {"voice_id": "TX3LPaxmHKxFdv7VOQHJ", "name": "Liam"},
    "paraluman": {"voice_id": "pFZP5JQG7iQjIQuC4Bku", "name": "Lily"},
    "kapre": {"voice_id": "nPczCjzI2devNBz1zQrb", "name": "Brian"},
    "haring_tikbalang": {"voice_id": "pNInz6obpgDQGcFmaJgB", "name": "Adam"},
}
# eleven_v3 audio tags (treated as direction, not spoken). Kept to well-supported tags.
ELEVEN_TAGS = {
    "levelup": "[excited] ",
    "victory": "[excited] ",
    "defeat": "[sighs] ",
}
# Gentle cinematic monster master on top of raw ElevenLabs boss lines.
ELEVEN_BOSS_FX = {
    "kapre": (
        "aresample=24000,asetrate=24000*0.95,aresample=44100,atempo=1.02,"
        "aecho=0.8:0.88:36|82:0.22|0.12,equalizer=f=85:t=q:w=1:g=4,"
        "lowpass=f=5200,volume=1.35"
    ),
    "haring_tikbalang": (
        "aresample=24000,asetrate=24000*0.92,aresample=44100,atempo=1.02,"
        "aecho=0.8:0.9:46|104:0.26|0.15,equalizer=f=70:t=q:w=1:g=5,"
        "equalizer=f=300:t=q:w=1:g=2,lowpass=f=4800,volume=1.35"
    ),
}

# Tagalog casting: native fil-PH neural voices (edge-tts) + per-line direction.
VOICES = {
    "tl": {
        "babaylan": {"voice": "fil-PH-BlessicaNeural", "rate": 6, "pitch": 0},
        "bagani": {"voice": "fil-PH-AngeloNeural", "rate": 5, "pitch": -4},
        "albularyo": {"voice": "fil-PH-BlessicaNeural", "rate": -3, "pitch": -4},
        "mandaragat": {"voice": "fil-PH-AngeloNeural", "rate": 8, "pitch": 3},
        "paraluman": {"voice": "fil-PH-BlessicaNeural", "rate": 2, "pitch": 6},
        "kapre": {"voice": "fil-PH-AngeloNeural", "rate": 2, "pitch": -16},
        "haring_tikbalang": {"voice": "fil-PH-AngeloNeural", "rate": 3, "pitch": -18},
    },
}

# Emotional delivery per line (applied on top of the base voice setting).
LINE_DIRECTION = {
    "start": {"rate": 0, "pitch": 0},
    "levelup": {"rate": 5, "pitch": 3},
    "boss": {"rate": 4, "pitch": 2},
    "victory": {"rate": 6, "pitch": 3},
    "defeat": {"rate": -10, "pitch": -4},
}

# Scripts — expressive punctuation, interjections and emphasis guide the neural voice.
LINES = {
    "en": {
        "babaylan": {
            "start": "The night is long... but my anting-anting will hold!",
            "levelup": "Yes! The spirits are growing stronger within me!",
            "boss": "Back to the dark with you! You will NOT touch this barrio!",
            "victory": "The dawn is ours! We made it... we actually made it!",
            "defeat": "The night... it's taking me... forgive me...",
        },
        "bagani": {
            "start": "Bagani fights! No aswang passes me tonight!",
            "levelup": "Hah! More strength for the battle!",
            "boss": "Face my blade and my gong, monster!",
            "victory": "Victory! The barrio is safe — ha ha!",
            "defeat": "I fall... but another will rise. Fight on...",
        },
        "albularyo": {
            "start": "Herbs, prayers... and a steady hand. I am ready.",
            "levelup": "Ah... the healing light grows brighter.",
            "boss": "Your darkness cannot stand against the light, beast!",
            "victory": "Shh... peace returns to the barrio.",
            "defeat": "Forgive me... my light... is fading...",
        },
        "mandaragat": {
            "start": "The tide is high! Ha! Let's ride it!",
            "levelup": "Stronger than the storm! Bring it on!",
            "boss": "I'll drag you down to the deep, where the sun never shines!",
            "victory": "Haha! The sea is calm again!",
            "defeat": "Swallowed... by the dark... so cold...",
        },
        "paraluman": {
            "start": "The stars will light our way. Shine with me!",
            "levelup": "A new star awakens inside me!",
            "boss": "You cannot hide in darkness! Shine, starlight!",
            "victory": "Listen... the heavens sing with us!",
            "defeat": "My star... is fading...",
        },
        "kapre": {
            "intro": "Who wakes the Kapre? Get off my tree!",
            "death": "My smoke... fades... the roots grow cold...",
        },
        "haring_tikbalang": {
            "intro": "Bow before the storm-crowned king! Feel the thunder!",
            "death": "The thunder... is silenced... how...?",
        },
    },
    "tl": {
        "babaylan": {
            "start": "Mahaba ang gabi... ngunit kakayanin ng aking anting-anting!",
            "levelup": "Aba! Lumalakas ang diwa ko!",
            "boss": "Bumalik ka sa dilim! Hindi mo masisira ang baryong ito!",
            "victory": "Atin ang liwayway! Nakayanan natin... salamat!",
            "defeat": "Ang gabi... nalalamon na ako... patawad...",
        },
        "bagani": {
            "start": "Lalaban si Bagani! Walang aswang na makakalusot ngayong gabi!",
            "levelup": "Hah! Lakas pa para sa laban!",
            "boss": "Harapin mo ang kampilan at kulintang ko, halimaw!",
            "victory": "Tagumpay! Ligtas na ang baryo — ha ha!",
            "defeat": "Bumagsak ako... pero may susunod pa. Ipusha ang laban...",
        },
        "albularyo": {
            "start": "Damo, dasal... at mahinahong kamay. Handa na ako.",
            "levelup": "Aba... lumalaki ang liwanag ng paggaling.",
            "boss": "Hindi uubra ang dilim mo sa liwanag, halimaw!",
            "victory": "Shh... payapa na muli ang baryo.",
            "defeat": "Patawad... lumalabo na... ang liwanag ko...",
        },
        "mandaragat": {
            "start": "Taas na ang alon! Ha! Sakyan natin!",
            "levelup": "Mas malakas pa sa bagyo! Subukan n'yo pa!",
            "boss": "Ilulubog kita sa kalaliman, kung saan hindi umaabot ang araw!",
            "victory": "Haha! Kalmado na ang dagat!",
            "defeat": "Nilamon ako... ng dilim... ang lamig...",
        },
        "paraluman": {
            "start": "Ang mga bituin ang magbibigay-liwanag. Sumikat ka kasama ko!",
            "levelup": "May bagong bituin na gumigising sa loob ko!",
            "boss": "Hindi ka maitatago ng dilim! Sumikat ka, bituin!",
            "victory": "Pakinggan mo... umaawit ang kalangitan!",
            "defeat": "Kumukupas... ang bituin ko...",
        },
        "kapre": {
            "intro": "Sino ang gumising sa Kapre? Layuan mo ang puno ko!",
            "death": "Kumukupas... ang usok ko... nanlalamig ang mga ugat...",
        },
        "haring_tikbalang": {
            "intro": "Yumuko ka sa haring may koronang bagyo! Ramdamin ang kulog!",
            "death": "Natahimik... ang kulog... paano...?",
        },
    },
}

# Boss post-processing chains (cinematic monster voice).
BOSS_FX = {
    "kapre": (
        "aresample=24000,asetrate=24000*0.94,aresample=44100,atempo=1.02,"
        "aecho=0.8:0.88:36|82:0.22|0.12,equalizer=f=85:t=q:w=1:g=4,"
        "lowpass=f=4600,volume=1.5"
    ),
    "haring_tikbalang": (
        "aresample=24000,asetrate=24000*0.9,aresample=44100,atempo=1.02,"
        "aecho=0.8:0.9:46|104:0.24|0.14,equalizer=f=70:t=q:w=1:g=5,"
        "equalizer=f=300:t=q:w=1:g=2,lowpass=f=4300,volume=1.5"
    ),
}

# Subtle "radio polish" for heroes so lines punch through the game mix.
HERO_POLISH = (
    "acompressor=threshold=-18dB:ratio=2.5:attack=5:release=120:makeup=2,"
    "equalizer=f=180:t=q:w=1:g=1.5,volume=1.15"
)

SEM = asyncio.Semaphore(5)


def fmt_rate(pct: int) -> str:
    return f"{'+' if pct >= 0 else ''}{pct}%"


def fmt_pitch(hz: int) -> str:
    return f"{'+' if hz >= 0 else ''}{hz}Hz"


def ensure_models() -> None:
    MODELS.mkdir(parents=True, exist_ok=True)
    for path, url in KOKORO_URLS.items():
        if not path.exists() or path.stat().st_size < 50_000_000:
            print(f"Downloading {path.name} ...")
            urllib.request.urlretrieve(url, path)


def encode(tmp_file: pathlib.Path, fx: str, out_file: pathlib.Path) -> str:
    """Master a raw voice file into the final MP3 using ffmpeg."""
    cmd = [
        FFMPEG, "-y", "-hide_banner", "-loglevel", "error",
        "-i", str(tmp_file),
        "-af", fx,
        "-codec:a", "libmp3lame", "-b:a", "128k", "-ar", "44100", "-ac", "1",
        str(out_file),
    ]
    res = subprocess.run(cmd, capture_output=True, text=True)
    if res.returncode != 0:
        tmp_file.replace(out_file)
        return "raw-fallback"
    tmp_file.unlink(missing_ok=True)
    return "ok"


def synth_kokoro(kokoro: Kokoro, speaker: str, key: str, text: str, is_boss: bool) -> tuple[str, bool, str]:
    """English voiceline with Kokoro-82M (local expressive neural model)."""
    cast = EN_CAST[speaker]
    speed = cast["speed"] * (1.0 if is_boss else EN_LINE_SPEED.get(key, 1.0))
    out_dir = OUT / "en"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{speaker}-{key}.mp3"
    tmp_file = TMP / f"en-{speaker}-{key}.wav"
    try:
        samples, sr = kokoro.create(text, voice=cast["voice"], speed=round(speed, 2), lang="en-us")
        sf.write(str(tmp_file), samples, sr)
        fx = BOSS_FX[speaker] if is_boss and speaker in BOSS_FX else HERO_POLISH
        note = encode(tmp_file, fx, out_file)
        return f"en/{speaker}-{key}", True, note
    except Exception as exc:  # noqa: BLE001
        tmp_file.unlink(missing_ok=True)
        return f"en/{speaker}-{key}", False, str(exc)


async def synth_tl(speaker: str, key: str, text: str, is_boss: bool) -> tuple[str, bool, str]:
    """Tagalog voiceline with native fil-PH neural voices via edge-tts."""
    base = VOICES["tl"][speaker]
    direction = LINE_DIRECTION.get(key, {"rate": 0, "pitch": 0}) if not is_boss else {"rate": 0, "pitch": 0}
    rate = fmt_rate(base["rate"] + direction["rate"])
    pitch = fmt_pitch(base["pitch"] + direction["pitch"])
    tmp_file = TMP / f"tl-{speaker}-{key}.mp3"
    out_dir = OUT / "tl"
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{speaker}-{key}.mp3"

    async with SEM:
        last_err = None
        for attempt in range(4):
            try:
                comm = edge_tts.Communicate(text, base["voice"], rate=rate, pitch=pitch)
                await comm.save(str(tmp_file))
                if not tmp_file.exists() or tmp_file.stat().st_size < 800:
                    raise RuntimeError("empty tts output")
                last_err = None
                break
            except Exception as exc:  # noqa: BLE001
                last_err = exc
                await asyncio.sleep(1.2 + attempt * 1.5)
        if last_err is not None:
            return f"tl/{speaker}-{key}", False, str(last_err)

        fx = BOSS_FX[speaker] if is_boss and speaker in BOSS_FX else HERO_POLISH
        note = encode(tmp_file, fx, out_file)
        return f"tl/{speaker}-{key}", True, note


def load_eleven_key() -> str:
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    if key:
        return key
    env_file = ROOT / ".env.local"
    if env_file.exists():
        for line in env_file.read_text(encoding="utf-8", errors="ignore").splitlines():
            if line.strip().startswith("ELEVENLABS_API_KEY="):
                return line.split("=", 1)[1].strip()
    return ""


def synth_eleven(
    key: str, speaker: str, lang: str, clip: str, text: str, is_boss: bool
) -> tuple[str, bool, str]:
    """Generate one voiceline with ElevenLabs eleven_v3 (expressive, with tags)."""
    cast = ELEVEN_CAST[speaker]
    tag = "" if is_boss else ELEVEN_TAGS.get(clip, "")
    url = f"{ELEVEN_ENDPOINT}/{cast['voice_id']}?output_format=mp3_44100_128"
    payload = {
        "text": tag + text,
        "model_id": ELEVEN_MODEL,
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.8,
            "use_speaker_boost": True,
        },
    }
    data = json.dumps(payload).encode("utf-8")
    out_dir = OUT / lang
    out_dir.mkdir(parents=True, exist_ok=True)
    out_file = out_dir / f"{speaker}-{clip}.mp3"
    tmp_file = TMP / f"eleven-{lang}-{speaker}-{clip}.mp3"

    last_err = ""
    for attempt in range(4):
        try:
            req = urllib.request.Request(
                url,
                data=data,
                headers={"xi-api-key": key, "Content-Type": "application/json"},
                method="POST",
            )
            with urllib.request.urlopen(req, timeout=180) as r:
                audio = r.read()
            if len(audio) < 2000:
                raise RuntimeError("suspiciously small audio response")
            tmp_file.write_bytes(audio)
            if is_boss:
                note = encode(tmp_file, ELEVEN_BOSS_FX[speaker], out_file)
            else:
                tmp_file.replace(out_file)
                note = "ok"
            return f"{lang}/{speaker}-{clip}", True, f"{note} [{cast['name']}]"
        except urllib.error.HTTPError as exc:
            body = exc.read().decode(errors="ignore")[:200]
            last_err = f"HTTP {exc.code}: {body}"
            if exc.code in (401, 403, 422):
                break
            time.sleep(2.0 + attempt * 2.5)
        except Exception as exc:  # noqa: BLE001
            last_err = str(exc)
            time.sleep(2.0 + attempt * 2.5)
    return f"{lang}/{speaker}-{clip}", False, last_err


def finish(results: list[tuple[str, bool, str]]) -> None:
    ok = sum(1 for _, success, _ in results if success)
    for name, success, note in results:
        if not success:
            print(f"FAILED {name}: {note}")
    print(f"Generated {ok}/{len(results)} voicelines into {OUT}")
    if TMP.exists():
        for f in TMP.iterdir():
            f.unlink(missing_ok=True)
        TMP.rmdir()
    if ok < len(results):
        sys.exit(1)


def run_eleven(key: str) -> None:
    results: list[tuple[str, bool, str]] = []
    for lang in ("en", "tl"):
        print(f"Synthesizing {lang.upper()} voicelines with ElevenLabs ({ELEVEN_MODEL}) ...")
        for speaker in HEROES + BOSSES:
            is_boss = speaker in BOSSES
            for clip, text in LINES[lang][speaker].items():
                res = synth_eleven(key, speaker, lang, clip, text, is_boss)
                results.append(res)
                print("  ", res[0], "->", res[1], res[2])
                time.sleep(0.25)
    finish(results)


async def main() -> None:
    TMP.mkdir(parents=True, exist_ok=True)
    (OUT / "en").mkdir(parents=True, exist_ok=True)
    (OUT / "tl").mkdir(parents=True, exist_ok=True)
    for old in OUT.rglob("*.wav"):
        old.unlink()

    eleven_key = load_eleven_key()
    if eleven_key:
        run_eleven(eleven_key)
        return

    results: list[tuple[str, bool, str]] = []

    # Fallback A: English via Kokoro-82M (single ONNX session, sequential)
    print("Synthesizing English voicelines with Kokoro-82M ...")
    ensure_models()
    kokoro = Kokoro(str(KOKORO_MODEL), str(KOKORO_VOICES))
    for speaker in HEROES + BOSSES:
        is_boss = speaker in BOSSES
        for key, text in LINES["en"][speaker].items():
            res = synth_kokoro(kokoro, speaker, key, text, is_boss)
            results.append(res)
            print("  en", speaker, key, "->", res[1], res[2])

    # Tagalog via fil-PH edge neural voices (concurrent)
    print("Synthesizing Tagalog voicelines with fil-PH neural voices ...")
    jobs = []
    for speaker in HEROES + BOSSES:
        is_boss = speaker in BOSSES
        for key, text in LINES["tl"][speaker].items():
            jobs.append(synth_tl(speaker, key, text, is_boss))
    results.extend(await asyncio.gather(*jobs))
    finish(results)


if __name__ == "__main__":
    asyncio.run(main())
