"""Rebuild the original instrumental scores for the 3D films (optional, offline).

Python 3.12. Install numpy, scipy, pyloudnorm and imageio-ffmpeg with pip, then
run 'python tools/score_films.py' to rebuild all scores or append a single
film id, e.g. 'python tools/score_films.py galileo'. No external samples.
The site serves the checked-in MP3s and never runs the synthesizer.

One bar = 3 seconds (4/4 at 80 bpm or 6/8 at 40 dotted quarters per minute).
Each 18-second chapter has six bars.
In a melody line, each token is an eighth note, '-' sustains and '.' rests.
"""

import argparse
from pathlib import Path
import subprocess
import numpy as np
from scipy import signal
import pyloudnorm as loud
from imageio_ffmpeg import get_ffmpeg_exe

OUT = Path(__file__).resolve().parents[1] / "dist/experiences/audio"
RATE, STEP = 44100, .375
TAU = np.pi * 2


def hz(note):
    midi = ("C", "C#", "D", "Eb", "E", "F", "F#", "G", "G#", "A", "Bb", "B").index(note[:-1])
    return 440 * 2 ** ((12 * (int(note[-1]) - 4) + midi - 9) / 12)


def time(seconds):
    return np.arange(round(RATE * seconds), dtype=np.float64) / RATE


def fade(t, duration):
    return .5 - .5 * np.cos(np.pi * np.clip(t / duration, 0, 1))


def rms(a):
    return np.sqrt(np.mean(a ** 2) + 1e-15)


def eq(a, freq, kind="bandpass", order=2):
    filt = signal.butter(order, freq, btype=kind, fs=RATE, output="sos")
    return signal.sosfilt(filt, a, axis=0)


class Studio:
    def __init__(self, seed, chapters):
        self.chapters = chapters
        self.rng = np.random.default_rng(seed)
        self.dry = np.zeros((RATE*18*chapters, 2), np.float32)
        self.send = np.zeros_like(self.dry)
        self.patches = {}

    def noise(self, n, low, high):
        a = eq(self.rng.standard_normal(n), [low, high])
        return a / rms(a)

    def place(self, sound, start, volume, pan, ambience=.34):
        pos = round(start * RATE)
        a, b = max(0, pos), min(len(self.dry), pos + len(sound))
        if a >= b:
            return
        clip = sound[a-pos:b-pos]
        if clip.ndim == 1:
            clip = clip[:, None]
        stem = clip * (volume * np.sqrt([1-pan, 1+pan]))
        self.dry[a:b] += stem
        self.send[a:b] += stem * ambience

    def strings(self, note):
        """A section of bowed strings. Each overtone has a pitch cloud, bow
        noise skirt and resonant body formants. Bass is correlated in stereo."""
        if note in self.patches:
            return self.patches[note]
        f = hz(note)
        n = RATE * 8
        spec = np.zeros((n//2+1, 2), np.complex64)
        for k in range(1, min(36, int(7000/f))):
            center = k * f * (1 + .000007*k*k)
            amp = np.interp(center, [0, 150, 320, 550, 850, 1800, 2900, 6000],
                            [.67, .9, 1.25, .77, 1, .46, .34, .02]) / k**1.05
            width = .29 + center * .0051
            lo, hi = max(1, int(8*(center-14*width))), int(8*(center+14*width))
            x = ((np.arange(lo, hi)/8-center) / width)[:, None]
            ridge = (np.exp(-x*x*.5) + .117*np.exp(-x*x*.035)) / np.sqrt(width)
            phase = self.rng.uniform(-np.pi, np.pi, (len(x), 2))
            phase[:, 1] = phase[:, 0] + phase[:, 1] * np.interp(center, [90, 330], [.09, .63])
            spec[lo:hi] += ridge * np.exp(1j * phase) * amp
        patch = np.fft.irfft(spec, n=n, axis=0)
        patch /= rms(patch)
        # Retain the ensemble's slow internal movement but tame large beat peaks.
        t = time(8)
        levels = np.sqrt(np.mean(patch.reshape(32, -1, 2)**2, axis=(1, 2)))
        patch /= (.45 + .55*np.interp(t, np.arange(32)/4 + .125, levels, period=8))[:, None]
        self.patches[note] = patch
        return patch

    def chord(self, bar, notes, intensity, sweep=0):
        for i, note in enumerate(notes.split()):
            if note == ".":
                continue
            patch = self.strings(note)
            off = self.rng.integers(RATE * 3)
            t = time(4.3)
            envelope = fade(t, .8+i*.13) * fade(4.3-t, 1.35)
            expression = 1 + sweep * (t/2.15 - 1) + .09*np.sin(t*3.5 + i)
            level = intensity * [.54, .34, .315, .25, .195, .16][i]
            self.place(patch[off:off+len(t)] * (envelope*expression)[:, None],
                       bar*3-.49+i*.03, level, [0, -.22, .29, -.4, .36, -.2][i], .27)

    def pluck(self, start, note, strength, pan, short=False):
        """Inharmonic silk strings. Higher partials decay first after the pick."""
        t = time(1.45 if short else 3.9)
        f, pick = hz(note), self.rng.uniform(.105, .23)
        x = np.zeros_like(t)
        rate = (4.35 if short else 1.02) + f*.0011
        phase = TAU * f * (t - .00025*np.exp(-t*32))
        for k in range(1, min(22, int(9600/f))):
            a = np.sin(k*np.pi*pick) * np.exp(-k*f/3950) / k**.98
            x += a * np.sin(phase*k*(1 + .000055*k*k)) * np.exp(-t*(rate+.18*k+.035*k*k))
        x /= rms(x[:RATE//22])
        x += .24 * np.exp(-t*52) * self.noise(len(t), 900, 5100)
        x *= fade(t, .0035) * fade(t[-1]-t, .12)
        self.place(x, start, strength, pan, .40)

    def flute(self, start, note, duration, strength, pan, bowed=False):
        """Breath, finger slurs and vibrato unfold separately for every phrase."""
        t, f = time(duration+.18), hz(note)
        length = len(t)
        onset = self.rng.uniform(.07, .145)
        breaths = np.arange(0, duration+.35, .09)
        air = np.interp(t, breaths, self.rng.uniform(-1, 1, len(breaths)))
        vibrato = np.sin(TAU*(self.rng.uniform(4.65, 5.7)*t+.048*np.sin(t*6)))
        cents = 4*air - self.rng.uniform(22, 78)*np.exp(-t*22)
        cents += (22 if bowed else 14) * vibrato * fade(t-.085, .47)
        cents -= 16*fade(t-duration+.025, .2)
        phase = np.cumsum((TAU*f/RATE) * 2**(cents/1200))
        amplitude = fade(t, onset) * fade(t[-1]-t, min(duration*.52, .315))
        amplitude *= .95+.075*air+.04*vibrato+.09*np.sin(t*4.3)
        spectrum = ([1, .71, .39, .41, .25, .18, .135, .08, .06, .04, .025]
                    if bowed else [1, .44, .28, .09, .058, .04, .037])
        x = np.zeros_like(t)
        for k, amp in enumerate(spectrum, 1):
            x += amp * np.sin(k*phase + k*k*.7) * (1+air*(k-1)*.034)
        x += .066 * self.noise(length, 630, 4600)
        if not bowed:
            x += (.15+.08*np.exp(-t*4))*self.noise(length, f*1.64, f*2.29)
        self.place(x*amplitude, start, strength, pan, .53)

    def melody(self, bar, score, level, pan, instrument="flute"):
        tokens = score.split()
        assert len(tokens)%8 == 0 and bar*8 + len(tokens) <= self.chapters*48
        for i, note in enumerate(tokens):
            if note in (".", "-"):
                continue
            stop = i+1
            while stop<len(tokens) and tokens[stop]=="-":
                stop += 1
            start = bar*3 + STEP*i + self.rng.uniform(.006, .042)
            strength = level * self.rng.uniform(.86, 1.12) * (1 if i%2==0 else .84)
            if instrument in ("reed", "flute"):
                self.flute(start, note, STEP*(stop-i), strength, pan, instrument=="reed")
            else:
                self.pluck(start, note, strength, pan, instrument=="lute")

    def drum(self, start, strength, high=False):
        t = time(1.9)
        f = self.rng.uniform(92, 102) if high else self.rng.uniform(55, 61)
        mode = np.zeros_like(t)
        for ratio, amp in [(1,1), (1.47,.48), (1.99,.33), (2.45,.29), (3.28,.15), (4.17,.105)]:
            phase = TAU*f*ratio*(t - .0085*np.exp(-38*t))
            mode += amp * np.sin(phase) * np.exp(-t*(2.15+ratio*1.12))
        skin = self.noise(len(t), 190, 1600)*np.exp(-36*t)*.37
        self.place((mode+skin)*fade(t, .0021)*fade(t[-1]-t,.15), start,
                   strength, self.rng.uniform(-.23,.23), .39)

    def shimmer(self, beat, note, strength):
        t, f = time(5.8), hz(note)
        x = np.zeros_like(t)
        for k, ratio in enumerate([1, 2.014, 2.72, 3.947, 5.39, 7.03, 8.61]):
            x += np.sin(TAU * f * ratio * t) * np.exp(-t*(.68+k*.26)) / (1+k*.73)
        self.place(x*fade(t,.009)*fade(t[-1]-t,.21), beat, strength, .42, .51)

    def swell(self, end, strength):
        t = time(4.6)
        envelope = fade(t, 3.4)**3 * fade(4.6-t, 1.25)
        x = self.noise(len(t), 700, 8200)*.34 + self.noise(len(t), 160, 930)*.73
        self.place(x*envelope, end-3.4, strength, -.34, .57)

    def finish(self, name):
        # Early room reflections followed by a progressively darker diffuse tail.
        t = time(3.8)
        for ch in (0, 1):
            ir = (self.noise(len(t), 145, 1500)*.75 + self.noise(len(t), 850, 7100)*np.exp(-t*3)*.43)
            ir *= fade(t-.036,.056) * np.exp(-t*2.25)
            ir /= np.linalg.norm(ir)
            for lag in [.021, .035, .057, .076, .096]:
                ir[int((lag+self.rng.uniform(-.003,.003))*RATE)] += self.rng.uniform(.11,.28)
            self.dry[:, ch] += signal.oaconvolve(.7*self.send[:, ch]+.3*self.send[:, 1-ch], ir)[:len(self.dry)]
        out = eq(self.dry, 35, "highpass")
        # Leave the speech-presence range relatively open for the narrator.
        out -= .23*eq(out, [1450, 3600])
        end = time(3.22)
        out[-len(end):] *= fade(end[::-1], 3.2)[:,None]
        start = time(.12)
        out[:len(start)] *= fade(start, .115)[:,None]
        meter = loud.Meter(RATE)
        out *= 10**((-28-meter.integrated_loudness(out))/20)
        out = .86*np.tanh(out/.86)
        # Compensate for LAME's ~0.45 dB attenuation to land at -28 LUFS on playback.
        out *= 10**((-27.55-meter.integrated_loudness(out))/20)
        ff = get_ffmpeg_exe()
        path = OUT / (name+"-music.mp3")
        subprocess.run([ff, "-v", "error", "-f", "f32le", "-ar", str(RATE), "-ac", "2",
                        "-i", "pipe:0", "-codec:a", "libmp3lame", "-b:a", "96k", "-y", str(path)],
                       input=out.astype("<f4").tobytes(), check=True)
        decoded = subprocess.check_output([ff, "-v", "error", "-i", str(path), "-f", "f32le", "pipe:1"])
        audio = np.frombuffer(decoded,"<f4").reshape(-1, 2)
        assert len(audio) == RATE*18*self.chapters
        print(name, "duration", len(audio)/RATE, "LUFS", round(meter.integrated_loudness(audio),2),
              "peak dBFS", round(20*np.log10(abs(audio).max()),2),
              "chapters LUFS", [round(float(meter.integrated_loudness(s)),1) for s in np.split(audio,self.chapters)])


def journey(s):
    chords = [
        "E2 B2 E3 B3", "E2 D3 G3 A3", "D2 A2 D3 F#3 E4", "C2 G2 D3 G3 B3", "A1 E2 A2 C3 G3", "B1 F#2 B2 D3 A3",
        "E2 B2 G3 B3 F#4", "F#2 A2 D3 A3 E4", "G2 D3 B3 D4 E4", "D2 A2 E3 G3 A3", "C2 G2 E3 B3 D4", "B1 F#2 D3 A3 E4",
        "A1 E2 C3 G3 B3", "B1 G2 D3 A3 B3", "C2 G2 E3 G3 D4", "E2 B2 G3 B3 E4", "C2 G2 E3 B3 G4", "D2 A2 D3 G3 E4",
        "G2 D3 B3 D4 A4", "C2 G2 E3 D4 G4", "D2 A2 F#3 B3 E4", "E2 B2 G3 B3 D4", "C2 G2 E3 A3 D4", "A1 E2 C3 E3 B3",
        "E2 B2 G3 B3 E4", "D2 A2 F#3 A3 E4", "A1 E2 C3 G3 D4", "B1 F#2 D3 A3 D4", "C2 G2 E3 B3 G4", "D2 A2 D3 G3 E4",
        "G2 D3 B3 A4", "D2 A2 F#3 D4 E4", "E2 B2 G3 D4 B4", "C2 G2 E3 A3 G4", "A1 E2 G3 C4 E4", "B1 F#2 B2 A3 D4",
        "E2 B2 D3 G3 B3", "G2 D3 B3 D4 F#4", "F#2 A2 D3 A3 D4", "E2 C3 G3 B3 E4", "D2 A2 D3 G3 A3", "D2 F#2 A2 E3 D4",
        "G2 D3 A3 B3 D4", "A2 E3 G3 C4 E4", "B2 D3 G3 D4 B4", "C2 G2 E3 D4 G4", "D2 A2 F#3 E4 A4", "E2 B2 G3 D4 F#4",
        "C2 G2 C3 E3 B3", "B1 G2 B2 D3 G3", "A1 E2 G3 C4 D4", "G1 D2 G2 B2 D3", "A1 E2 A2 E3 C4", "B1 F#2 D3 A3 E4",
        "E2 B2 G3 B3 D4", "F#2 A2 D3 A3 F#4", "G2 D3 A3 B3 G4", "C2 G2 E3 B3 D4", "A1 E2 A2 C4 G4", "D2 A2 D3 F#3 E4",
        "E2 B2 G3 B3 D4", "C2 G2 E3 B3 D4", "B1 G2 D3 G3 D4", "D2 A2 E3 A3 F#4", "C2 G2 E3 B3 D4", "G1 D2 G2 D3 B3 A4"
    ]
    levels = [
        .49,.54,.58,.64,.72,.69,
        .60,.65,.73,.68,.62,.50,
        .46,.50,.58,.53,.66,.82,
        .88,.86,.79,.78,.66,.52,
        .53,.60,.58,.63,.69,.66,
        .78,.72,.67,.62,.55,.49,
        .49,.54,.58,.61,.66,.73,
        .78,.80,.79,.85,.84,.72,
        .56,.54,.48,.47,.54,.6,
        .64,.67,.71,.73,.75,.8,
        .50,.63,.71,.80,.78,.91
    ]
    assert len(chords) == len(levels) == s.chapters*6
    for i, chord in enumerate(chords):
        s.chord(i, chord, levels[i], .24 if i in (0,4,6,16,17,29,40,41,45,52,58,61,62) else 0)

    # 0s. The border. Low strings make the opening call.
    s.melody(0, "E3 . . . B3 . . .  E3 . D4 . . . . B3  D3 . A3 . E4 . D4 .  C3 . G3 . . B3 . .  A2 E3 . C4 . . A3 .  B2 . F#3 A3 . . . .", .68,-.38,"qin")
    s.melody(1, ". . . B3 D4 - - .  E4 - F#4 E4 D4 - . .  B3 - - G3 A3 - B3 .  C4 - E4 D4 C4 - A3 .  B3 - - - - . . .", .44,.19,"reed")
    # 18s. Leaving Chang'an.
    s.melody(6, "E3 B3 . D4 E4 - G4 .  A3 . D4 . A4 G4 E4 .  G3 D4 . B3 . . A3 .", .79, -.34, "qin")
    s.melody(8, ". . B4 - A4 G4 E4 -  D4 - . E4 G4 - A4 -  G4 - - E4 D4 - B3 D4  E4 - - - - - . .", .62,.11)
    s.melody(9, "D3 . A3 . . . E4 .  C3 G3 . B3 . . . .  B2 . F#3 A3 . . . .", .52,-.39,"qin")
    # 36s. Years in captivity.
    s.melody(12, ". E4 - - D4 C4 B3 -  D4 - - . B3 - A3 .  G3 - - B3 C4 - E4 -  B3 - - - . . . .", .41,-.15,"reed")
    s.melody(13, ". . . G4 . D4 . .  C3 . . . G3 . B3 .  E3 B3 . . E4 . D4 .", .52,.35,"qin")
    s.melody(16, "C3 G3 . B3 E4 . G4 A4  D3 A3 D4 . G4 E4 D4 .", .7,-.27,"qin")
    # 54s. The first negotiations.
    s.melody(18, "D5 - B4 A4 G4 - - .  E4 G4 A4 - B4 - D5 .  A4 - - G4 E4 - - .  B4 - A4 G4 E4 - D4 .  E4 - - . G4 E4 D4 -  A3 - - - . . . .", .64,.14)
    s.melody(18, "G3 . D4 A4 . G4 . .  C3 . G3 . D4 E4 G4 .  D3 A3 . D4 . A3 . E4  E3 B3 . . D4 G3 . B3  C3 . G3 . . . E4 .  A2 . E3 B3 . . . .", .63,-.46,"qin")
    # 72s. The market in Bactria.
    s.melody(24, "E3 . B3 D4 E4 G4 . E4  D4 A3 D4 E4 F#4 . E4 .  A3 . C4 E4 G4 E4 . D4  B3 . F#4 . D4 B3 . .  E4 . D4 B3 G3 . D4 E4  A3 D3 . D4 A4 G4 E4 .", .91,-.23,"lute")
    s.melody(25, ". . . . . A4 D5 -  C5 - B4 A4 . . . .  . . A4 - B4 - D5 .  G4 - - - E4 - D4 .  A4 - - - . . . .", .53,.3)
    # 90s. Thirteen years. The call returns in the flute.
    s.melody(30, "B4 - D5 - A4 G4 - .  F#4 - - A4 E4 - D4 .  G4 - - E4 B3 - D4 -  E4 - G4 A4 G4 - E4 .  D4 C4 - - B3 A3 - .  B3 - - - - . . .", .57,.1)
    s.melody(30, "G3 . D4 . . B3 . .  D3 . A3 . D4 . . G3  E3 B3 . . . G3 . .  C3 . G3 . . . E4 .  A2 E3 . C4 . E4 . .  B2 . B3 . . . . .", .69,-.31,"qin")
    # 108s. An account of the western lands.
    s.melody(36, "E3 B3 . D4 . . B3 .  G3 . D4 F#4 . D4 . .  A3 D4 . . A3 . D4 .  G3 . B3 E4 . . . .  D3 G3 . D4 . A3 . .  D3 . A3 D4 E4 . F#4 .", .72,-.3,"qin")
    s.melody(37, ". B3 - D4 G4 - D4 .  A3 - - D4 E4 - D4 .  C4 - E4 G4 B4 - - .  A4 - G4 E4 D4 - - .  E4 - - F#4 A4 - - .", .45,.21)
    # 126s. On horseback west to Wusun.
    s.melody(42, "G3 B3 D4 . A3 B3 . G3  A3 C4 E4 G4 . E4 C4 .  B3 . D4 B3 G3 . D4 G4  C4 E4 . G4 D4 E4 G4 .  D3 A3 . D4 F#4 A4 . E4  B3 . G3 B3 E4 . . .", .86,-.24,"lute")
    s.melody(42, ". . G4 - B4 - D5 -  C5 - . B4 G4 - A4 .  D5 - - B4 A4 G4 - .  E4 - G4 - A4 - B4 .  A4 - - F#4 E4 - D4 .  E4 - - - . . . .", .54,.16)
    # 144s. Another refusal. Leave long rests between the replies.
    s.melody(48, "E4 - - D4 C4 - . G3  B3 - - - . . A3 .  C4 - B3 A3 G3 - . .  D4 - - B3 A3 G3 - .  A3 - C4 E4 - D4 C4 .  B3 - - - - . . .", .42,.11,"reed")
    s.melody(49, "B2 . . . D4 . . .  A2 . E3 . . . . .  G2 . . . B3 . . .  A2 . E3 . E4 . . .  B2 F#3 . . A3 . D4 .", .61,-.36,"qin")
    # 162s. The envoys travel east. Plucked strings answer one another.
    s.melody(54, "E3 B3 D4 . G4 . E4 .  A3 D4 . E4 . D4 A3 .  G3 D4 . B3 D4 . . .  C3 G3 E4 . G4 . . E4  A3 C4 E4 . C4 . A3 .  D3 A3 D4 . F#4 . E4 .", .7,-.39,"qin")
    s.melody(54, ". . . . . B3 D4 -  E4 - - . A3 - D4 -  G4 - - . A4 B4 - .  G4 - E4 - D4 - . .  C4 - - . E4 G4 - .  F#4 - E4 D4 A4 - . .", .56,.18)
    s.melody(57, "E4 . . . . B3 D4 .  E4 . C4 . . . G3 .  A3 . . D4 . . A3 .", .49,.41,"lute")
    # 180s. Merchants on the road.
    s.melody(60, "E3 . . . B3 . . D4  E4 . . . G4 . E4 .  B3 D4 . E4 . . G4 A4  D3 A3 . D4 F#4 . A4 .  C3 G3 . E4 G4 . D4 .  G3 . D4 . G4 . . .", .71,-.24,"qin")
    s.melody(61, ". . E4 G4 A4 - B4 -  D5 - B4 A4 G4 - - .  A4 - D5 - - B4 A4 .  G4 - E4 - D4 - E4 .  G4 - - - - - . .", .58,.15)
    for i in (0,3,4,5,6,8,10,16,17,18,20,24,25,26,27,28,29,30,32,38,40,41,42,43,44,45,46,47,50,54,56,58,59,62,64):
        s.drum(3*i+.014, .75 if i in (0,6,18,30,42,62) else .47)
        if 16<=i<29 or 41<=i<47 or i in (3,4,58,59):
            s.drum(3*i+1.87, .31, True)
    for t, note in [(18,"B4"),(36.08,"E5"),(53.95,"D5"),(72.12,"B4"),(90,"G4"),(108,"B4"),
                    (126,"D5"),(150,"A4"),(162,"E5"),(186,"D5"),(195,"G4")]:
        s.shimmer(t,note,.29)
    for t in (17.9,35.9,53.95,71.9,89.8,108,125.9,143.9,162,180,186,194.9):
        s.swell(t,.15)


def chibi(s):
    chords = [
        "D2 A2 D3 A3 E4", "D2 G2 D3 Bb3 F4", "C2 G2 E3 A3 D4", "A1 E2 C3 G3 D4", "Bb1 F2 D3 A3 C4", "D2 A2 F3 E4 A4",
        "D2 A2 D3 F3 A3", "C2 G2 D3 F3 G3", "Bb1 F2 Bb2 D3 A3", "A1 E2 G2 C3 E4", "G1 D2 Bb2 D3 F3", "A1 E2 G2 Bb2 E3",
        "D2 A2 D3 A3 D4", "D2 G2 Bb2 D3 A3", "D2 A2 C3 E3 G3", "D2 G2 D3 F3 Bb3", "Bb1 F2 A2 D3 G3", "C2 G2 D3 E3 G3",
        "G1 D2 G2 D3 Bb3", "A1 F2 C3 F3 C4", "Bb1 F2 D3 G3 C4", "C2 G2 D3 E3 Bb3", "A1 E2 F3 A3 C4", "A1 E2 G3 Bb3 E4",
        "D2 A2 D3 C4 F4", "D2 Bb2 D3 G3 A3", "C2 G2 A2 C3 D4", "Bb1 F2 D3 G3 C4", "A1 E2 A2 D3 E4", "A1 E2 G2 C#3 Bb3",
        "D2 A2 D3 A3 E4", "D2 A2 F3 G3 C4", "Bb1 F2 D3 A3 E4", "C2 G2 E3 G3 D4", "Eb2 Bb2 G3 Bb3 F4", "A1 E2 C#3 G3 D4",
        "D2 A2 D3 F3 A3", "C2 G2 D3 F3 A3", "Bb1 F2 D3 F3 C4", "F2 C3 A3 C4 E4", "G1 D2 G2 Bb2 F3", "A1 E2 A2 E3 G3",
        "D2 A2 C3 F3 A3", "Eb2 Bb2 D3 F3 G3", "D2 A2 D3 G3 Bb3", "C2 G2 C3 D3 F3", "Bb1 F2 D3 A3 E4", "A1 E2 G2 C#3 A3",
        "D2 A2 F3 A3 D4", "F2 C3 A3 C4 G4", "C2 G2 E3 C4 D4", "G1 D2 G2 Bb2 D4", "Bb1 F2 D3 A3 D4", "A1 E2 A2 C3 E4",
        "Bb1 F2 D3 F3 C4", "C2 G2 E3 A3 D4", "D2 A2 F3 C4 E4", "F2 C3 G3 A3 E4", "C2 G2 D3 G3 E4", "D2 A2 D3 A3 E4 F#4"
    ]
    levels = [
        .63,.63,.60,.66,.74,.71,
        .74,.79,.77,.73,.72,.6,
        .49,.56,.63,.7,.74,.64,
        .68,.72,.75,.79,.78,.87,
        .79,.7,.68,.75,.82,.87,
        .98,.96,1,1.11,1.09,1.02,
        .42,.47,.56,.64,.67,.59,
        .6,.65,.69,.71,.78,.83,
        .84,.79,.73,.68,.63,.52,
        .65,.71,.79,.78,.8,.78
    ]
    assert len(chords) == len(levels) == s.chapters*6
    for i, chord in enumerate(chords):
        s.chord(i, chord, levels[i], .31 if i in (0,4,6,13,14,21,22,23,27,28,29,32,33,34,37,44,46,47,54) else -.06)

    # 0s. Jingzhou.
    s.melody(0, "D3 . A3 D4 . . E4 .  G3 . . Bb3 D4 . . .  C3 . G3 D4 . . . .  A2 . E3 . A3 . C4 .  Bb2 F3 . . D4 . F4 .  D3 . . . . . . .", .70,-.37,"qin")
    s.melody(1, ". . . . . D4 F4 -  G4 - - . A4 - G4 .  E4 - D4 - A3 - C4 .  D4 - - - - - F4 .  E4 - D4 - - . . .", .57,.16)
    # 18s. Flight from Changban. The bass accents move off the beat.
    s.melody(6, "D3 . A3 D4 . F4 D4 .  C3 G3 D4 . C4 G3 . D4  Bb2 F3 . D4 Bb3 . F3 D4  A2 E3 G3 . C4 A3 . .  G2 D3 . Bb3 D4 . G3 .  A2 . E3 . . . . .", .88,-.26,"lute")
    s.melody(6, "A3 D4 - . F4 - D4 .  G4 - F4 D4 C4 - . .  D4 - F4 - D4 - Bb3 .  C4 - - G3 A3 - E3 .  G3 - - Bb3 A3 - G3 .  E3 - - - . . . .", .49,.11,"reed")
    # 36s. A long D pedal under the ships.
    s.melody(12, "D3 . . A3 D4 . . .  D3 . . Bb3 D4 . . F4  D3 . . A3 C4 . G3 .  D3 . . G3 Bb3 . D4 .  Bb2 . F3 A3 . D4 . .  C3 . G3 . . E4 . .", .68,-.38,"qin")
    s.melody(13, ". . . . D4 - F4 .  E4 - - A3 C4 - D4 .  F4 - G4 - D4 - - .  A4 - F4 D4 G4 - F4 .  E4 - - - D4 - . .", .5,.17)
    s.melody(14, "A3 . . . . E4 . .  G3 . . . . F4 . .  F3 . . . . A3 . .  G3 . . . . C4 . .", .49,.42,"lute")
    # 54s. The decision to form an alliance.
    s.melody(18, "G3 . D4 . . Bb3 D4 .  A3 . C4 . A3 C4 F4 .  Bb3 D4 . C4 Bb3 . F3 .  C3 . G3 C4 D4 . E4 .  A2 . A3 C4 E4 . A3 .  E3 A3 . Bb3 . . A3 .", .68,-.21,"lute")
    s.melody(19, "C4 - A3 - - . . .  Bb3 - - D4 F4 - G4 -  E4 - - D4 C4 - G3 .  A3 - C4 - E4 - F4 -  E4 - - - - . . .", .41,.16,"reed")
    # 72s. At the river. Two fragments of the opening tune draw together.
    s.melody(24, "D3 D4 A3 . D3 . F4 .  D3 . Bb3 D4 G3 . A3 .  C3 . G3 C4 D4 . C4 .  Bb2 F3 D4 . G3 C4 . F3  A2 E3 . A3 D4 A3 . E4  A2 . A3 Bb3 A3 E3 . .", .78,-.27,"lute")
    s.melody(24, "F4 - - - . D4 F4 .  G4 - - D4 A3 - . .  E4 - D4 C4 G3 - C4 .  D4 - G4 F4 D4 - Bb3 .  A3 - - D4 E4 - - .  G4 - E4 - - . . .", .46,.13,"reed")
    # 90s. Fire. The drums move to the front, then stop.
    s.melody(30, "D3 A3 D4 . D3 A3 D4 A3  D3 A3 C4 D4 F4 . A3 C4  Bb2 F3 Bb3 . D4 F3 A3 D4  C3 G3 C4 E4 D4 G3 C4 E4  Eb3 Bb3 Eb4 G4 Bb3 Eb4 G4 .  A2 E3 A3 Bb3 A3 E3 . .", .92,-.34,"lute")
    s.melody(30, ". . A3 - D4 - F4 -  G4 - - D4 C4 - A3 .  Bb3 - - D4 F4 - - .  E4 - G4 - A4 - C5 -  Bb4 - - G4 Eb4 - F4 -  E4 - - - - . . .", .6,.12,"reed")
    # 108s. Rain on the road north.
    s.melody(36, "D3 . . . . . . .  . . . . . G3 C4 .  Bb2 . . F3 . . D4 .  F3 . . . A3 . C4 .  G2 D3 . . G3 . . D4  A2 . E3 . . . . .", .62,.3,"qin")
    s.melody(36, ". . . . D4 - - F4  G4 - F4 D4 A3 - - .  Bb3 - D4 - - . F4 .  E4 - - C4 A3 - - .  G3 - Bb3 D4 F4 - D4 .  A3 - - - . . . .", .44,-.18,"reed")
    # 126s. The winter at Jiangling. Flat seconds and a low pulse.
    s.melody(42, "D3 . A3 . . C4 . .  Eb3 Bb3 . . G3 . . .  D3 . A3 . D4 . Bb3 .  C3 . G3 C4 . D4 . C4  Bb2 F3 . D4 . F3 A3 .  A2 E3 . A3 E4 . . .", .66,.34,"qin")
    s.melody(42, ". . . A3 C4 - D4 .  Eb4 - D4 Bb3 G3 - . .  A3 - D4 - G4 - F4 .  D4 - C4 G3 - . . .  D4 - F4 - A4 - F4 .  E4 - - C#4 A3 - . .", .48,-.12,"reed")
    s.melody(45, "C3 . . . C3 . C4 .  Bb2 . . . Bb2 . D4 .  A2 . A3 . A2 . . .", .51,-.42,"lute")
    # 144s. Entering the city. The flute climbs to its highest note.
    s.melody(48, "D4 - A4 - F4 G4 A4 .  C5 - - A4 G4 F4 - .  E4 - G4 E4 D4 - C4 .  D4 - - . G4 - F4 .  D4 - A3 - Bb3 - D4 .  C4 - - A3 . . . .", .55,.09)
    s.melody(48, "D3 A3 D4 . F4 . D4 .  F3 . A3 C4 . A3 . C4  C3 G3 . E4 . D4 . .  G2 . G3 Bb3 D4 . . .  Bb2 . F3 . D4 . A3 .  A2 . E3 . . . . .", .73,-.38,"qin")
    # 162s. A divided province.
    s.melody(54, "D4 - - . F4 G4 A4 -  G4 - E4 - - . D4 -  A4 - - F4 E4 - D4 .  C4 - A3 C4 F4 - G4 -  E4 - - D4 G4 - E4 .  D4 - - - - - . .", .56,.11)
    s.melody(54, "Bb2 F3 . D4 . A3 . .  C3 G3 C4 . E4 . . .  D3 A3 . D4 . A3 . .  F3 C4 . G4 . A4 . .  C3 G3 . D4 . E4 . .  D3 A3 D4 . . . . .", .74,-.35,"qin")
    for i in (0,4,6,7,8,9,10,12,14,16,18,19,20,21,22,23,24,26,27,28,29,30,31,32,33,34,35,36,40,42,44,46,47,48,49,52,54,56,58):
        intensity = 1.3 if 30<=i<=36 else .84
        s.drum(i*3, intensity)
        if 18<=i<24 or i in (6,7,8,9,14,16,27,28,29,44,46,47,49):
            s.drum(i*3+1.87, .53, True)
        if 29<=i<35 or i in (6,7,9,24,28,47):
            for tick in ([3,4,6] if i%2 else [2,3,5,7]):
                s.drum(i*3+tick*STEP+s.rng.uniform(-.02,.02), intensity*(.49 if tick%2 else .71), tick%2==1)
        if i in (10,23,29,32,34,47):
            s.drum(i*3+2.8,.54,True)
    for t, note in [(1.8,"A4"),(17.95,"D4"),(36,"A4"),(54,"D4"),(72,"F4"),(90,"A4"),(107.95,"D4"),
                    (126,"A4"),(144,"D5"),(162.03,"F4"),(177,"D5")]:
        s.shimmer(t,note,.25)
    for t, level in [(17.9,.14),(33,.14),(35.95,.18),(53.9,.15),(71.95,.18),(84,.14),(89.95,.31),
                     (96,.18),(102,.23),(107.1,.26),(125.95,.135),(143.9,.22),(161.9,.11),(176.9,.12)]:
        s.swell(t,level)


def archlute(s, start, note, strength, pan):
    """Double courses. The second string catches a little later on each stroke."""
    f = hz(note)
    t = time(2.55)
    pick = s.rng.uniform(.16, .27)
    delay = s.rng.uniform(.004, .012)
    second = 2 ** (s.rng.uniform(-6.2, 5.3)/1200)
    x = np.zeros_like(t)
    for k in range(1, min(16, int(6700/f))):
        frequency = f*k*(1+.000015*k*k)
        body = np.interp(frequency, [0,110,215,310,440,670,1050,1700,3700,6700],
                         [.37,.73,1.15,.81,1.1,.68,.95,.71,.45,.15])
        phase = TAU*frequency*(t-.00027*np.exp(-36*t))
        course = np.sin(phase) + .78*np.sin((phase-TAU*frequency*delay)*second)*fade(t-delay,.005)
        x += (np.sin(np.pi*k*pick) * body / k**1.26 * course
              * np.exp(-t*(1.54 + .001*f + .31*k + .024*k*k)))
    x /= rms(x[:RATE//18])
    x += .18*s.noise(len(t),720,3900)*np.exp(-t*69)
    s.place(x*fade(t,.004)*fade(t[-1]-t,.16),start,strength,pan,.54)


def galileo(s):
    """A siciliana in F. The first three pitches circle back to a fourth."""
    chords = [
        "D2 A2 D3 F3 A3", "A1 E2 A2 C3 E4", "Bb1 F2 D3 A3 F4", "C2 G2 E3 G3 D4", "D2 A2 F3 C4 E4", "E2 G2 C3 G3 C4",
        "F2 C3 F3 A3 C4", "G2 D3 F3 Bb3 D4", "A2 C3 E3 G3 C4", "D2 A2 D3 C4 F4", "G2 D3 F3 B3 D4", "C2 G2 E3 A3 G4",
        "C2 G2 E3 G3 D4", "B1 G2 D3 B3 F4", "A1 E2 G3 C4 E4", "G1 D2 G2 B3 D4", "Bb1 F2 D3 F3 A3", "C2 G2 E3 Bb3 D4",
        "F2 C3 A3 C4 G4", "E2 C3 G3 C4 E4", "D2 A2 F3 C4 D4", "C2 G2 E3 A3 C4", "Bb1 F2 D3 A3 F4", "C2 G2 Bb3 D4 E4",
        "D2 A2 F3 A3 E4", "C2 G2 E3 A3 C4", "Bb1 F2 D3 A3 C4", "A1 F2 C3 A3 G4", "G1 D2 Bb2 F3 A3", "C2 G2 D3 G3 E4",
        "F2 C3 A3 G4", "E2 A2 C3 G3", "D2 A2 F3 C4", "C2 G2 E3 A3", "Bb1 F2 D3 F3 A3", "C2 G2 Bb3 D4 G4",
        "F2 C3 F3 A3 C4 G4", "E2 G2 C3 G3 E4", "D2 A2 F3 A3 C4", "C2 G2 E3 A3 C4 E4", "Bb1 F2 D3 A3 F4", "G1 D2 Bb2 D3 F3 A3",
        "A1 F2 C3 F3 C4 A4", "Bb1 F2 D3 F3 A3", "G1 Eb2 Bb2 Eb3 G3", "C2 G2 Bb2 E3 G3 D4", "F2 C3 F3 A3 C4 G4", "F2 C3 A3 C4 F4",
        "A1 E2 A2 C3 E4", "E2 G2 C3 G3 E4", "F2 C3 E3 A3 D4", "C2 G2 E3 G3 D4", "Bb1 F2 C3 D3 F4", "A1 E2 C3 G3 E4",
        "D2 A2 D3 F3 C4", "C2 G2 E3 A3 E4", "Bb1 F2 D3 A3 F4", "A1 F2 C3 A3 D4", "G1 D2 G2 Bb3 E4", "A1 E2 C#3 G3 Bb3",
        "D2 A2 D3 F3 A3", "Eb2 Bb2 D3 G3 Bb3", "D2 A2 C3 F3 A3", "C2 G2 Eb3 Bb3 D4", "Bb1 F2 D3 F3 A3", "A1 E2 C#3 A3 E4",
        "D2 A2 F3 C4 E4", "Bb1 F2 D3 A3 D4", "A1 F2 C3 F3 A3", "C2 G2 E3 Bb3 D4", "F2 C3 F3 A3 C4 G4", "F2 C3 A3 C4 F4"
    ]
    levels = [
        .46,.51,.6,.62,.6,.51,
        .56,.6,.63,.65,.7,.69,
        .71,.73,.76,.75,.67,.58,
        .44,.50,.56,.52,.61,.57,
        .63,.59,.55,.64,.68,.55,
        .32,.38,.46,.55,.65,.72,
        .89,.80,.85,.81,.91,.75,
        .69,.81,.85,.76,.79,.55,
        .54,.61,.66,.72,.74,.66,
        .65,.65,.69,.73,.75,.78,
        .56,.6,.61,.63,.54,.48,
        .57,.64,.73,.77,.81,.6
    ]
    assert len(chords) == len(levels) == s.chapters*6
    for i, chord in enumerate(chords):
        s.chord(i, chord, levels[i], .29 if i in (0,10,11,14,18,22,28,32,33,34,35,39,43,44,50,58,59,66,67,68) else -.08)

    def phrase(bar, score, level, pan, bowed=False):
        tokens = score.split()
        assert len(tokens)%6 == 0 and bar*6 + len(tokens) <= s.chapters*36
        for i, note in enumerate(tokens):
            if note in ("-", "."):
                continue
            end = i+1
            while end<len(tokens) and tokens[end]=="-":
                end += 1
            # Let the middle note of each group lean into the following one.
            start = bar*3 + i*.5 + (.018,.052,.009)[i%3] + s.rng.uniform(-.009,.018)
            strength = level*(1,.80,.86,.94,.78,.82)[i%6]*s.rng.uniform(.91,1.09)
            if bowed:
                s.flute(start,note,.5*(end-i),strength,pan,True)
            else:
                archlute(s,start,note,strength,pan)

    # 0s. Pisa. An unfinished cadence.
    phrase(0, "D3 . A3 . D4 .  A2 E3 . C4 . .  Bb2 . F3 D4 . F3  C3 G3 C4 . E4 .  D3 . A3 F4 . .  E3 . G3 C4 . .", .76,-.32)
    phrase(0, ". . . A4 . F4  E4 . A4 . G4 .  F4 . . A4 . D5  G4 . E4 . . G4  A4 . F4 . E4 D4  C4 . . G4 . .", .83,.28)
    phrase(2, "D4 - - C4 - .  E4 - D4 C4 - .  A3 - C4 D4 - .  G3 - - . . .", .38,.04,True)
    # 18s. Lessons in Padua. The alto imitates the lute.
    phrase(6, "F3 . C4 A3 . C4  G3 D4 . Bb3 F4 .  A3 . C4 E4 C4 .  D3 A3 . F4 . D4  G3 . B3 D4 . F4  C3 G3 . E4 . .", .73,-.31)
    phrase(6, "A4 - G4 F4 - .  Bb4 - A4 G4 - .  C5 - - G4 E4 .  F4 - A4 D4 - .  B3 D4 F4 G4 - .  E4 - - - . .", .43,.11,True)
    phrase(7, ". . D5 . A4 .  . . C5 . G4 .  . F4 . . A4 .  . . D5 . . G4  . C5 . . . G4", .56,.38)
    # 36s. Venice. Two bright courses over a descending bass.
    phrase(12, "C3 G3 E4 G3 . C4  B2 D3 . G3 B3 .  A2 E3 C4 A3 . E4  G2 D3 . G3 B3 D4  Bb2 F3 . D4 A3 .  C3 . G3 C4 . .", .79,-.34)
    phrase(12, "E4 . G4 C5 . B4  D5 . B4 G4 . .  E5 . C5 A4 G4 .  B4 . G4 D4 . .  F4 . A4 C5 . A4  G4 . . E4 . .", .84,.25)
    phrase(14, "C4 - - E4 - .  D4 - - B3 - .  D4 - F4 G4 - F4  E4 - D4 C4 - .", .42,.09,True)
    # 54s. The terrace. The treble lute asks the question.
    phrase(18, "A4 - C5 G4 - F4  E4 - G4 D4 C4 .  D4 E4 F4 A4 - G4  E4 - - C4 - .", .91,.22)
    phrase(18, "F3 C4 . A3 C4 .  E3 G3 . C4 . G3  D3 A3 . F3 A3 .  C3 G3 . A3 . C4  Bb2 F3 C4 D4 F4 .  C3 G3 D4 . E4 .", .70,-.38)
    phrase(22, ". . . D4 - F4  G4 - - E4 - .  F4 - A4 E4 - D4  C4 - E4 B3 A3 .  Bb3 C4 D4 F4 - E4  C4 - - A3 - .  G3 - Bb3 D4 - F4  E4 - - D4 - .", .47,.07,True)
    # 72s. Shadows on the Moon. The alto answers in D minor.
    phrase(24, "D3 . A3 D4 . .  C3 G3 . . E4 .  Bb2 F3 . C4 . .  A2 . F3 . C4 .  G2 D3 . F3 Bb3 .  C3 G3 . D4 . .", .72,-.31)
    phrase(26, ". . F4 . . A4  G4 . . F4 . .  D4 . . A4 . .  G4 . . . . .", .54,.36)
    # 90s. Three points exchange positions.
    phrase(30, "A4 . C5 G4 . .  . C5 . G4 . A4  . . A4 . C5 .  G4 . . E4 . C4  D4 . F4 A4 . C5  G4 . D4 E4 . .", .80,.22)
    phrase(31, ". . . E3 . .  D3 . A3 . . .  C3 . G3 . C4 .  Bb2 F3 . D4 . F3  C3 G3 Bb3 D4 . E4", .66,-.36)
    # 108s. Four moons. The strings take up the whole phrase.
    phrase(36, "A4 - C5 G4 - F4  E4 - G4 D4 C4 .  D4 E4 F4 A4 - G4  E4 - - C4 - .  F4 - A4 C5 - A4  Bb4 - A4 G4 - F4", .59,.14,True)
    phrase(36, "F3 C4 A3 C4 A3 .  E3 G3 C4 G3 . E4  D3 A3 F4 A3 D4 .  C3 G3 E4 C4 . G3  Bb2 F3 D4 F4 D4 .  G2 D3 Bb3 D4 . Bb3", .84,-.37)
    phrase(38, ". . . F4 . A4  G4 . . E4 . .  D4 . . . . F4  G4 . . D4 . .", .52,.43)
    # 126s. The Starry Messenger. The theme settles an octave lower.
    phrase(42, "A3 - C4 G3 - F3  D4 - - F4 - D4  Eb4 - G4 Bb4 - G4  E4 - D4 C4 - .  A3 - - - . .", .49,.11,True)
    phrase(42, "A2 C3 . F3 C4 .  Bb2 F3 . D4 . .  G2 Eb3 . Bb3 . .  C3 G3 . E4 G3 .  F3 C4 . A3 . .  F3 . . . . .", .73,-.31)
    phrase(42, ". . C5 A4 . .  F4 . A4 . . F4  G4 . . Eb4 . .  G4 . . D4 . .  A4 . C5 G4 . .  F4 . . . . .", .77,.27)
    # 144s. Venus. A rising figure turns back on itself.
    phrase(48, ". A4 . C5 . .  G4 . . E4 C4 .  A3 C4 . E4 G4 .  C5 . . G4 . E4  F4 . D4 Bb3 . .  A3 . . E4 . .", .78,.32)
    phrase(48, "A2 E3 . . A3 .  E3 . G3 C4 . .  F3 . . A3 . C4  C3 G3 C4 . . G3  Bb2 . F3 D4 . F3  A2 E3 . C4 A3 .", .68,-.32)
    phrase(49, "E4 - G4 C5 - .  A4 - G4 E4 - .  D4 E4 G4 C5 - .  A4 - F4 D4 - .  C4 - - . . .", .44,.05,True)
    # 162s. Dialogue. Alternate the answers between two lutes.
    phrase(54, "D3 A3 . D4 F4 .  C3 . G3 . . .  Bb2 F3 . D4 A3 .  A2 . F3 . . .  G2 D3 . Bb3 D4 .  A2 E3 C#4 . . .", .79,-.37)
    phrase(54, ". . A4 . . F4  E4 C4 E4 A4 . .  . . F4 . . D4  A4 F4 D4 C4 . .  . . D4 . . Bb3  E4 . C#4 A3 . .", .75,.31)
    phrase(55, "A3 - C4 E4 - G4  F4 - D4 - . .  F4 - A4 C5 - A4  Bb4 - G4 E4 - D4  C#4 - - A3 - .", .43,.06,True)
    # 180s. Trial. The upper voice falls silent.
    phrase(60, "D3 . . . A3 .  Eb3 . . . Bb3 .  D3 . A3 . . .  C3 . . Eb3 . .  Bb2 . . . F3 .  A2 . E3 . . .", .7,-.31)
    phrase(60, ". . . F3 - A3  Bb3 - - G3 - .  A3 - C4 F4 - D4  Eb4 - D4 C4 - .  Bb3 - D4 A3 - G3  A3 - - - . .", .46,.11,True)
    phrase(62, "A4 . . . . .  G4 . . Eb4 . .  F4 . . . . .  E4 . . . . .", .43,.41)
    # 198s. The last book. The opening intervals resolve in F.
    phrase(66, "D3 . A3 D4 . A3  Bb2 . F3 D4 . F3  A2 . C3 F3 . C4  C3 . G3 E4 . D4  F3 C4 A3 . C4 .  F3 . . . . .", .75,-.33)
    phrase(66, "F4 - A4 E4 - D4  D4 - F4 C4 Bb3 .  C4 - F4 A4 - G4  E4 - G4 D4 C4 .  A3 - - C4 - .  F4 - - - . .", .49,.08,True)
    phrase(67, ". . F4 . . A4  . . C5 . . F4  G4 . . E4 . .  A4 . C5 G4 . .  F4 . . . . .", .73,.32)
    for start, pitches, level in [(0,"A4",.16), (18,"C5",.19), (36,"E5 G5",.22), (54,"C5",.19),
                                  (72,"A4",.20), (90,"A5 C6 G5",.32), (108,"A5 C6 G5 F5",.35),
                                  (126,"C5",.21), (138,"A5 C6 G5 F5",.22), (144,"E5 A5",.24),
                                  (150,"A5 E5",.22), (162,"A4",.17), (198,"A4",.2), (210,"A5 C6 G5 F5",.25)]:
        for offset, pitch in zip((.06,1.04,1.55,2.56), pitches.split()):
            s.shimmer(start+offset,pitch,level)
    for end in (17.8,35.8,53.9,71.8,89.8,107.9,125.8,137.9,143.9,161.9,179.9,197.9,209.9):
        s.swell(end,.095 if end!=107.9 else .19)


if __name__ == "__main__":
    scores = {"zhang-qian": (journey,138,11), "chibi": (chibi,208,10), "galileo": (galileo,1610,12)}
    parser = argparse.ArgumentParser()
    parser.add_argument("film", nargs="?", choices=scores)
    film = parser.parse_args().film
    OUT.mkdir(parents=True, exist_ok=True)
    for title in ([film] if film else scores):
        composer, seed, chapters = scores[title]
        session = Studio(seed, chapters)
        composer(session)
        session.finish(title)
