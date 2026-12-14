"""Produce the Mandarin voice stems for the WebGL episodes, one take per chapter.

Use qwen-tts from ServeurpersoCom/qwentts.cpp (7039679), the two GGUF files
below from CC-TM/Qwen3-TTS-GGUF, numpy, soundfile, imageio-ffmpeg and Node.
Example: python tools/render-narration.py --exe path/to/qwen-tts --models models/
Pass --recordings DIR to mix already reviewed <film>-<chapter>.wav takes.
The site plays the resulting MP3s. It needs no model, network TTS or API key.
After a retake review the chapter's subtitle cues against the new recording.
"""
import argparse
import json
from pathlib import Path
import subprocess
from tempfile import TemporaryDirectory

import imageio_ffmpeg
import numpy as np
import soundfile as sf

ROOT = Path(__file__).resolve().parents[1] / 'dist' / 'experiences'
TALKER = 'qwen-talker-1.7b-customvoice-Q4_K_M.gguf'
CODEC = 'qwen-tokenizer-12hz-Q8_0.gguf'
RATE = 24000
ROLES = {
    'zhang-qian': ('serena', 'Gently tell a true story in natural Mandarin Chinese, as if recalling a long '
                   'journey to a close friend. Warm, intimate, reflective, unhurried, with soft pauses.'),
    'chibi': ('uncle_fu', 'Speak in standard Mandarin, a warm, reflective older storyteller quietly '
              'remembering a river voyage. Natural conversation, gentle and flowing with restrained '
              'emotion, no announcer voice.'),
    'galileo': ('vivian', 'Speak natural Mandarin softly and warmly, telling a friend a fascinating story '
                'in the quiet of night. Gentle curiosity, subtle wonder, unhurried pace and natural pauses.'),
}
NAMES = {'月氏': '月支', '大宛': '大渊', '甘父': '甘甫', '刘琮': '刘从', '邛山': '琼山'}
SEEDS = {
    'zhang-qian': [436, 435, 436, 435, 438, 436, 436, 435, 436, 436, 435],
    'chibi': [436] * 10,
    'galileo': [436, 436, 436, 435, 436, 435, 438, 439, 435, 436, 436, 436],
}


def record(args, name, index, lines, dest):
    speaker, style = ROLES[name]
    spoken = ''.join(lines)
    for key, sound in NAMES.items():
        spoken = spoken.replace(key, sound)
    cmd = [args.exe, '--device', 'CPU', '--model', args.models / TALKER,
           '--codec', args.models / CODEC, '--lang', 'Chinese', '--speaker', speaker,
           '--instruct', style, '--seed', str(SEEDS[name][index]), '--max-new', '330',
           '--temp', '0.77', '--top-p', '0.93', '-o', dest]
    subprocess.run(cmd, input=spoken.encode('utf-8'), check=True)


def edit(audio, length):
    """Keep the original delivery. For long takes remove only quiet passage interiors."""
    block = RATE // 100
    rms = np.sqrt(np.mean(audio[:len(audio)//block*block].reshape(-1, block)**2, axis=1))
    voiced = np.flatnonzero(rms > max(.0009, np.quantile(rms, .93) * .022))
    if not len(voiced):
        raise ValueError('Empty chapter')
    # Leave room for the scene transition. Keep a tail on both sides of
    # every word and preserve the difference between short and long pauses.
    excess = max(0, len(audio) - round((length - .86) * RATE))
    gaps = []
    for before, after in zip(voiced, voiced[1:]):
        room = (after - before - 1) * block - round(.27 * RATE)
        if room > 0:
            gaps.append(((before + after + 1) * block // 2, room))
    spare = sum(room for _, room in gaps)
    if excess > spare:
        raise ValueError('Chapter too long. Shorten the script and record another take.')
    cuts = []
    if excess:
        for middle, room in reversed(gaps):
            remove = round(excess * room / spare)
            if remove < 1:
                continue
            a = middle - remove // 2
            b = a + remove
            # Fade the quiet edges to avoid hard edits in the room tone.
            fade = np.linspace(0, 1, RATE//200)
            audio[a-len(fade):a] *= fade[::-1]
            audio[b:b+len(fade)] *= fade
            audio = np.concatenate([audio[:a], audio[b:]])
            cuts.append((a/RATE, b/RATE))
    lead = min(2.1, (length - len(audio)/RATE)*.42)
    return audio, round(lead*RATE), cuts


def mix(args, film, scratch):
    name = film['id']
    length = film['length']
    narration = np.zeros(RATE * film['duration'], dtype=np.float32)
    for i, chapter in enumerate(film['chapters']):
        key = f'{name}-{i}'
        wav = (args.recordings or scratch) / (key + '.wav')
        if args.recordings is None:
            record(args, name, i, chapter['lines'], wav)
        audio, rate = sf.read(wav, dtype='float32')
        if rate != RATE or audio.ndim != 1:
            raise ValueError(f'Expected 24 kHz mono for {wav}')
        clip, lead, _ = edit(audio, length)
        # A single gain for the full paragraph leaves soft words and breaths intact.
        clip *= min(.101 / np.sqrt(np.mean(clip**2)), .96 / np.max(abs(clip)))
        clip[:120] *= np.linspace(0, 1, 120)
        clip[-240:] *= np.linspace(1, 0, 240)
        start = i * RATE * length + lead
        narration[start:start + len(clip)] = clip
        print(f'{key}  {lead / RATE:.2f} – {(lead + len(clip)) / RATE:.2f} s')

    master = scratch / 'master.wav'
    sf.write(master, narration, RATE, subtype='FLOAT')
    dest = ROOT / 'audio' / (name + '-voice.mp3')
    dest.parent.mkdir(exist_ok=True)
    # The encoder only finalizes the MP3 frame count at the end. Keep the
    # previous take available to the player and offline builder until then.
    with TemporaryDirectory(dir=Path(__file__).resolve().parent) as staging:
        encoded = Path(staging) / dest.name
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(), '-loglevel', 'error', '-y', '-i', master,
                        '-af', 'highpass=f=60,loudnorm=I=-16.5:TP=-2:LRA=10', '-ac', '1',
                        '-ar', str(RATE), '-b:a', '96k', encoded], check=True)
        encoded.replace(dest)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--exe', default='qwen-tts')
    parser.add_argument('--models', type=Path)
    parser.add_argument('--recordings', type=Path)
    parser.add_argument('--film', choices=ROLES)
    args = parser.parse_args()
    if not (args.recordings or args.models):
        parser.error('Specify --models for new takes or --recordings for reviewed ones')
    script = "global.window=global;require('./stories.js');process.stdout.write(JSON.stringify(atlasEpisodes))"
    films = json.loads(subprocess.check_output(['node', '-e', script], cwd=ROOT))
    with TemporaryDirectory() as scratch:
        for film in films:
            if not args.film or film['id'] == args.film:
                mix(args, film, Path(scratch))
