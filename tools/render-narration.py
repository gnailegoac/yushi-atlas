"""Render the Mandarin voice tracks, with one caption every six seconds.

Install sherpa-onnx==2.0.4, numpy, soundfile and imageio-ffmpeg. Supply the extracted
kokoro-multi-lang-v1_1 model directory (Apache 2.0) as argv[1].
https://github.com/k2-fsa/sherpa-onnx/releases/download/tts-models/kokoro-multi-lang-v1_1.tar.bz2
The model is used only for production. Playback uses the resulting MP3s.
"""
import json
import subprocess
import sys
from pathlib import Path
from tempfile import TemporaryDirectory

import imageio_ffmpeg
import numpy as np
import sherpa_onnx as sherpa
import soundfile as sf

root = Path(__file__).resolve().parents[1] / 'dist' / 'experiences'
model = Path(sys.argv[1]).resolve()
dest = root / 'audio'
dest.mkdir(exist_ok=True)
ffmpeg = imageio_ffmpeg.get_ffmpeg_exe()
read_captions = """global.window=global;require('./stories.js');
  process.stdout.write(JSON.stringify(atlasEpisodes.map(e=>[e.id,e.chapters.flatMap(c=>c.lines)])))"""
films = json.loads(subprocess.check_output(['node', '-e', read_captions], cwd=root))
voices = {'zhang-qian': 8, 'chibi': 58, 'galileo': 8}


def asset(file):
    return str(model / file)


config = sherpa.OfflineTtsKokoroModelConfig(
    model=asset('model.onnx'), voices=asset('voices.bin'),
    data_dir=asset('espeak-ng-data'), tokens=asset('tokens.txt'),
    lexicon=asset('lexicon-zh.txt') + ',' + asset('lexicon-us-en.txt'))
engine = sherpa.OfflineTts(sherpa.OfflineTtsConfig(
    model=sherpa.OfflineTtsModelConfig(kokoro=config, num_threads=4),
    max_num_sentences=1))
rate = engine.sample_rate


def render(text, voice, idx):
    spoken = text.replace('大宛', '大渊').replace('甘父', '甘甫').replace('月氏', '月支').replace('蜀地', '蜀帝')
    spoken = spoken.replace('转。', '赚。').replace('《', '').replace('》', '')
    syllables = len(spoken.strip('。？').translate(str.maketrans('', '', '，、。')))
    speed = np.clip(.97 + (syllables - 16) * .021, .93, 1.13)
    audio = np.asarray(engine.generate(text=spoken, sid=voice, speed=float(speed)).samples)
    audible = np.flatnonzero(np.abs(audio) > max(.0001, np.max(abs(audio)) * .008))
    audio = audio[max(0, audible[0] - 960):audible[-1] + 2400]
    seconds = len(audio) / rate
    # Leave breathing room at the cut. Stretch the complete sentence, never truncate speech.
    target = min(5.48, max(4.18, seconds))
    tempo = max(.89, seconds / target)
    if abs(tempo - 1) > .01:
        audio = np.frombuffer(subprocess.check_output([
            ffmpeg, '-loglevel', 'error', '-f', 'f32le', '-ar', str(rate), '-ac', '1',
            '-i', 'pipe:0', '-af', 'atempo='+str(tempo), '-f', 'f32le', 'pipe:1'],
            input=audio.astype('<f4').tobytes()), dtype='<f4').copy()
    rms = np.sqrt(np.mean(audio * audio))
    audio *= min(.117 / rms, .94 / np.max(abs(audio)))
    audio[:240] *= np.linspace(0, 1, 240)
    audio[-1200:] *= np.linspace(1, 0, 1200)
    print(idx, round(seconds, 2), '->', round(len(audio)/rate, 2), text, flush=True)
    return audio


with TemporaryDirectory() as scratch:
    for film, lines in films:
        if len(sys.argv) > 2 and film != sys.argv[2]:
            continue
        timeline = np.zeros(6 * len(lines) * rate, dtype=np.float32)
        for i, text in enumerate(lines):
            clip = render(text, voices[film], i)
            gap = 6 * rate - len(clip)
            assert gap > rate * .28
            at = i * 6 * rate + min(int(rate * (.55 if i % 3 == 0 else .32)), gap // 2)
            timeline[at:at + len(clip)] = clip
        wav = Path(scratch) / 'master.wav'
        sf.write(wav, timeline, rate)
        subprocess.run([ffmpeg, '-loglevel', 'error', '-y', '-i', str(wav), '-af',
                        'highpass=f=68,acompressor=threshold=0.17:ratio=2.2:attack=8:release=110,loudnorm=I=-16:TP=-1.7:LRA=7',
                        '-ac', '1', '-ar', str(rate), '-b:a', '80k', str(dest/(film+'-voice.mp3'))], check=True)
