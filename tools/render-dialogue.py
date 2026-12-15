"""Synthesize individual Mandarin dialogue takes and cut the stems to picture.

Requirements: qwentts.cpp 7039679 (CPU), CC-TM/Qwen3-TTS-GGUF (names below),
Python 3.10+, numpy, imageio-ffmpeg. Use --work OUTSIDE the repo to cache WAVs.
python tools/render-dialogue.py chibi --work DIR --exe qwen-tts --models MODELS
Use --mix to publish cached takes, their subtitle cues and mouth levels together.
Run python tools/render-dialogue.py chibi --verify to check deployed files
against the script. This only needs Node.js, numpy and imageio-ffmpeg.
"""
import argparse
import hashlib
import json
import subprocess
import time
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path
from tempfile import TemporaryDirectory

HERE = Path(__file__).resolve().parent
ROOT = HERE.parent / 'dist' / 'experiences'
TALKER = 'qwen-talker-1.7b-customvoice-Q4_K_M.gguf'
CODEC = 'qwen-tokenizer-12hz-Q8_0.gguf'
RATE = 24000
PRONOUNCE = {'月氏':'月支','大宛':'大渊','甘父':'甘甫','刘琮':'刘从','邛山':'琼山'}
NARRATOR = 'Tell this true story in natural Mandarin Chinese with a warm clear voice, measured pace and quiet dramatic tension. No newsreader delivery.'
CAST = {
    'zhang-qian': {
        'n': ('旁白','vivian',NARRATOR),
        'a': ('程安','ryan','Natural Mandarin, a determined young rider, speaking to a friend along a long journey. Warm clear voice, candid, heartfelt, conversational.'),
        'b': ('老随员','uncle_fu','An older traveler talking in standard Mandarin Chinese, clear and direct, affectionate concern. Speak in short phrases like real conversation.'),
        'c': ('大夏商人','dylan','A traveling merchant speaking to a friend in natural standard Mandarin Chinese. Friendly, matter of fact, no narration.'),
    },
    'galileo': {
        'n': ('旁白','vivian','Tell the story of scientific discovery in soft standard Mandarin Chinese. Subtle wonder, unhurried pace, a clear light intimate voice, no announcer style.'),
        'a': ('卢卡','ryan','A curious young Italian student talking to his friend in natural Mandarin Chinese. Soft inquisitive voice with subtle excitement, like sharing a discovery.'),
        'b': ('马可','uncle_fu','A slightly skeptical teacher talking to a friend in a quiet room in natural standard Mandarin Chinese. Warm and direct, normal conversational pace.'),
        'c': ('书记员','dylan','Standard Mandarin Chinese, firm and quiet. A stern official addressing a young man.'),
    },
    'chibi': {
        'n': ('旁白','serena',NARRATOR),
        'a': ('姜伯','uncle_fu','Speak in native Mandarin Chinese as an older boatman talking to his apprentice. Lived-in deep voice, direct and caring, respond with urgency to danger.'),
        'b': ('阿满','ryan','A young boatman speaking to his master in natural Mandarin Chinese. Youthful, sincere, concerned for his family, clear emotional reactions, no narration.'),
        'c': ('来使','dylan','Speak as a messenger reporting a serious matter in standard Mandarin Chinese. Concise, brisk and clear.'),
    },
}
NAMES = {
    ('chibi','alliance'):{'a':'老吏','b':'小吏'},
    ('zhang-qian','return'):{'a':'程平','b':'乡亲'},
    ('zhang-qian','report'):{'a':'程平','b':'书吏'},
    ('zhang-qian','secondMission'):{'a':'程平'},
    ('zhang-qian','wusun'):{'a':'程平','c':'乌孙人'},
    ('zhang-qian','reception'):{'a':'程平','c':'乌孙使者'},
    ('zhang-qian','trade'):{'a':'程平','c':'商人'},
}
SEEDS = {('galileo','lights-0'):435}

# The narrator's question was replaced after recording the actors' responses.
# Keep the timing and pitch-preserving tempo edits for those responses.
LOCKED_CUTS = {
    'lights-0': ([.31,5.33,12.45,13.67], [1.,1.29124,1.15289,1.15289])
}


def script(name):
    block = (HERE / 'reel-dialogue.txt').read_text(encoding='utf-8').split('[' + name + ']')[1].split('[')[0]
    scenes = {}
    for line in block.strip().splitlines():
        if not line.strip() or line.startswith('#'):
            continue
        if ' ' not in line:
            scene = line
            scenes[scene] = []
            continue
        cue, role, words = line.split(' ',2)
        text, _, say = words.partition('|')
        spoken = say or text
        for key, sound in PRONOUNCE.items():
            spoken = spoken.replace(key, sound)
        person, speaker, style = CAST[name][role]
        key = scene + '-' + str(len(scenes[scene]))
        seed = SEEDS.get((name,key),436)
        digest = hashlib.sha1(str((speaker,style,spoken,seed)).encode()).hexdigest()[:8]
        scenes[scene].append(dict(key=key, at=float(cue), role=role, text=text,
                                  person=NAMES.get((name,scene),{}).get(role,person),
                                  speaker=speaker, style=style, spoken=spoken, seed=seed,
                                  wav=f'{key}-{digest}.wav'))
    return scenes


def synthesize(args, folder, scenes):
    groups = {}
    for scene in scenes.values():
        for line in scene:
            if not (folder / line['wav']).exists():
                groups.setdefault((line['speaker'],line['style'],line['seed']),[]).append(line)
    start = time.monotonic()

    def batch(job):
        (speaker,style,seed),lines = job
        cmd = [args.exe, '--device','CPU','--model',args.models/TALKER,
               '--codec',args.models/CODEC,'--lang','Chinese','--speaker',speaker,
               '--instruct',style,'--seed',str(seed),'--max-new','132',
               '--temp','0.77','--top-p','0.93','--stream-by-line','-o','-']
        log = folder / f'{speaker}-{seed}.log'
        with log.open('wb') as err, subprocess.Popen(cmd,stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=err) as p:
            p.stdin.write(('\n'.join(l['spoken'] for l in lines)+'\n').encode())
            p.stdin.close()
            buf = b''
            for i,line in enumerate(lines):
                while buf.find(b'RIFF',4)<0:
                    chunk = p.stdout.read1(65536)
                    if not chunk:
                        break
                    buf += chunk
                pos = buf.find(b'RIFF',4)
                wav,buf = (buf[:pos],buf[pos:]) if pos>=0 else (buf,b'')
                if not wav.startswith(b'RIFF') or b'data' not in wav[:80]:
                    raise ValueError(f'Invalid synthesis for {line["key"]}, see {log}')
                raw = wav[wav.index(b'data')+8:]
                if not len(raw) or len(raw)%3840:
                    raise ValueError(f'Unexpected 24kHz PCM length {len(raw)}')
                dest = folder / line['wav']
                with wave.open(str(dest.with_suffix('.tmp')),'wb') as w:
                    w.setparams((1,2,RATE,0,'NONE','not compressed'))
                    w.writeframes(raw)
                dest.with_suffix('.tmp').replace(dest)
                print(f'{time.monotonic()-start:6.1f}s {line["key"]:16} {len(raw)/48000:4.2f}s {line["text"]}',flush=True)
            if p.wait():
                raise RuntimeError(log)

    with ThreadPoolExecutor(max_workers=args.jobs) as pool:
        list(pool.map(batch,sorted(groups.items(),key=lambda item:-len(item[1]))))


def cut(source):
    """Shorten extended synthetic silences without cutting any spoken syllables."""
    import numpy as np
    with wave.open(str(source)) as w:
        if w.getparams()[:3] != (1,2,RATE):
            raise ValueError(f'Expected 24 kHz mono S16: {source}')
        x = np.frombuffer(w.readframes(w.getnframes()),'<i2').astype('f')/32768
    # Rescue shot, the boy gasps twice. Keep the ends of each audible inhale.
    if source.stem == 'light-4-8c321215':
        for a,b in ((2.82,3.31),(1.01,1.81)):
            x = np.concatenate((x[:round(a*RATE)],x[round(b*RATE):]))
    step = RATE//100
    levels = np.sqrt(np.mean(x[:len(x)//step*step].reshape(-1,step)**2,axis=1))
    rescue = source.name.startswith(('light-3-', 'light-4-'))
    limit = 6 if rescue else 14
    active = np.flatnonzero(levels > max(.001,np.quantile(levels,.93)*(.079 if rescue else .033)))
    if len(active)<8:
        raise ValueError(f'Silent take: {source}')
    fade = np.linspace(0,1,step//2)
    for a,b in reversed([(a,b) for a,b in zip(active,active[1:]) if b-a>limit*2+5]):
        left,right = (a+1+limit)*step,(b-limit)*step
        x[left-len(fade):left] *= fade[::-1]
        x[right:right+len(fade)] *= fade
        x = np.concatenate((x[:left],x[right:]))
    x = x[max(0,active[0]-4)*step:]
    x[:len(fade)] *= fade
    x[-len(fade):] *= fade[::-1]
    return x


def dub(x, tempo):
    import numpy as np
    import imageio_ffmpeg
    if tempo<=1.008:
        return x
    # Time stretching preserves the speaker's fundamental pitch.
    raw = subprocess.check_output([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error',
          '-f','f32le','-ar',str(RATE),'-ac','1','-i','-','-af',f'atempo={tempo:.5f}',
          '-f','f32le','-'],input=np.pad(x,(0,1440)).astype('<f4').tobytes())
    return np.frombuffer(raw,'<f4').copy()


def envelope(x):
    """A 24 fps speech envelope for the animation rig, aligned to utterance start."""
    import numpy as np
    size = RATE//24
    volume = np.sqrt(np.mean(np.pad(x,(0,-len(x)%size)).reshape(-1,size)**2,axis=1))
    levels = np.clip((volume/np.quantile(volume,.94)-.015)*1.03,0,1)**.61
    return ''.join(str(int(v)) for v in np.rint(9*levels))


def arrange(folder, lines):
    import numpy as np
    takes = [cut(folder / l['wav']) for l in lines]
    marks = np.array([l['at'] for l in lines])
    gaps = np.diff(np.append(marks,17.75))
    lengths = np.array([len(x)/RATE for x in takes])
    # Keep picture cues close to the actor's original gesture. A small shift is
    # preferable to speeding up one answer while another has unused space.
    speeds = np.clip(lengths / (gaps+.04),1,1.12)
    speeds *= max(1,np.sum(lengths/speeds)/(17.23-.18*len(lines)))
    fixed = LOCKED_CUTS.get(lines[0]['key'])
    if fixed:
        marks,speeds = map(np.array,fixed)
    clips = [dub(x,v) for x,v in zip(takes,speeds)]
    sizes = np.array([len(x)/RATE for x in clips])
    cumulative = np.cumsum(np.r_[0,np.maximum(1.14,sizes[:-1]+.18)])
    room = 17.79 - sizes[-1] - cumulative[-1]
    if room<.16:
        raise ValueError(f'Takes too long for {lines[0]["key"]}: {room}')
    desired = marks - cumulative
    # Isotonic least squares, preserving the minimum breath between lines.
    offsets = np.array([max(min(desired[a:b+1].mean() for b in range(i,len(lines))) for a in range(i+1)) for i in range(len(lines))])
    stamps = np.clip(offsets,.16,room)+cumulative
    if fixed:
        if np.any(marks+sizes > np.append(marks[1:]-.13,17.80)):
            raise ValueError('Dialogue no longer fits the locked cut')
        stamps = marks
    for line,clip,at,v in zip(lines,clips,stamps,speeds):
        line['cue'] = round(float(at),2)
        line['end'] = round(float(at)+len(clip)/RATE,2)
        line['mouth'] = '' if line['role']=='n' else envelope(clip)
        level = (.099 if line['role']=='n' else .107)
        clip *= min(level / np.sqrt(np.mean(clip**2)),1.4 / max(.001,np.max(abs(clip))))
        print(f'{line["key"]:17} {at:5.2f} – {line["end"]:5.2f} x{v:.2f} {line["text"]}')
    return clips


def fields(lines):
    def array(key):
        return json.dumps([l[key] for l in lines],ensure_ascii=False,separators=(',',':'))
    cues = array('cue')[:-1] + ',' + str(lines[-1]['end']) + ']'
    return ('cues:' + cues + ',ends:' + array('end') + ',\n          roles:' + array('role')
            + ',speakers:' + array('person') + ',\n          mouth:' + array('mouth')
            + ',\n          lines:' + array('text'))


def mix(name, folder, scenes):
    import numpy as np
    import imageio_ffmpeg
    source = ROOT / 'stories.js'
    body = source.read_text(encoding='utf-8')
    master = np.zeros(RATE*18*len(scenes),dtype='f')
    for i,(scene,lines) in enumerate(scenes.items()):
        clips = arrange(folder,lines)
        for line,clip in zip(lines,clips):
            start = i*18*RATE + round(line['cue']*RATE)
            master[start:start+len(clip)] = clip
        marker = "id:'" + scene + "',"
        start = body.index('cues:',body.index(marker))
        end = body.index('\n        }',start)
        body = body[:start]+fields(lines)+body[end:]
    dest = ROOT / 'audio' / (name+'-voice.mp3')
    with TemporaryDirectory(dir=folder) as work:
        path = Path(work)/dest.name
        subprocess.run([imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-y','-f','f32le',
                        '-ac','1','-ar',str(RATE),'-i','-','-af',
                        'highpass=f=60,loudnorm=I=-16.5:TP=-2:LRA=10',
                        '-ac','1','-ar',str(RATE),'-b:a','112k',path],
                       input=master.astype('<f4').tobytes(),check=True)
        path.replace(dest)
    source.write_text(body,encoding='utf-8',newline='\n')


def verify(name):
    """Check the delivered stem, including audio/animation sync after MP3 encoding."""
    import numpy as np
    import imageio_ffmpeg
    load = ("global.window=global;require('./stories.js');"
            "process.stdout.write(JSON.stringify(atlasEpisodes))")
    films = json.loads(subprocess.check_output(['node','-e',load],cwd=ROOT))
    film = next(f for f in films if f['id']==name)
    stem = ROOT / 'audio' / (name+'-voice.mp3')
    audio = np.frombuffer(subprocess.check_output([
        imageio_ffmpeg.get_ffmpeg_exe(),'-loglevel','error','-i',stem,
        '-f','f32le','-ac','1','-ar',str(RATE),'-'
    ]),'<f4')
    if len(audio)!=film['duration']*RATE or not np.isfinite(audio).all():
        raise ValueError(f'Invalid duration or samples in {stem}')
    scenes = script(name)
    if list(scenes)!=[c['id'] for c in film['chapters']]:
        raise ValueError(f'Chapter order mismatch for {name}')
    dialogue = narration = 0
    for i,chapter in enumerate(film['chapters']):
        scene = chapter['id']
        count = len(scenes[scene])
        cues = chapter['cues']
        columns = ('roles','speakers','lines','ends','mouth')
        if len(cues)!=count+1 or any(len(chapter[key])!=count for key in columns):
            raise ValueError(f'Incomplete dialogue data in {scene}')
        if 'n' not in chapter['roles'] or len(set(chapter['roles']))<3:
            raise ValueError(f'{scene} needs a narrator and two characters')
        for j,line in enumerate(scenes[scene]):
            role,person,text,end,mouth = (chapter[key][j] for key in columns)
            if (role,person,text)!=(line['role'],line['person'],line['text']):
                raise ValueError(f"Script mismatch at {line['key']}")
            start = cues[j]
            if not 0<=start<end<=cues[j+1]<=film['length'] or cues[j+1]-start<=1:
                raise ValueError(f"Invalid subtitle cue at {line['key']}")
            base = i*film['length']*RATE
            clip = audio[base+round(start*RATE):base+round(end*RATE)]
            if np.sqrt(np.mean(clip**2))<.003:
                raise ValueError(f"Missing recording at {line['key']}")
            if role=='n':
                narration += 1
                if mouth:
                    raise ValueError(f"Narrator moving a character's mouth at {line['key']}")
                continue
            dialogue += 1
            # Cue times are quantized to hundredths of a second. The last
            # partial frame can move across a 24 fps boundary after rounding.
            decoded = envelope(clip)
            frames = min(len(decoded),len(mouth))
            if not frames or abs(len(decoded)-len(mouth))>1:
                raise ValueError(f"Wrong mouth sequence length at {line['key']}")
            correlation = np.corrcoef([int(d) for d in decoded[:frames]],
                                      [int(d) for d in mouth[:frames]])[0,1]
            if not correlation>=.85:
                raise ValueError(f"Out of sync with audio at {line['key']}")
    print(f"{name}: {film['duration']} s, {dialogue} dialogue lines, {narration} narration lines")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('name',choices=CAST)
    parser.add_argument('--work',type=Path)
    parser.add_argument('--models',type=Path)
    parser.add_argument('--exe',default='qwen-tts')
    parser.add_argument('--jobs',type=int,default=1)
    action = parser.add_mutually_exclusive_group()
    action.add_argument('--mix',action='store_true')
    action.add_argument('--verify',action='store_true')
    args = parser.parse_args()
    if args.verify:
        return verify(args.name)
    if not args.work:
        parser.error('Supply --work to store or read recordings')
    if not args.mix and not args.models:
        parser.error('Supply --models for synthesis or --mix for cached takes')
    if args.jobs < 1:
        parser.error('--jobs must be a positive integer')
    folder = args.work / args.name
    folder.mkdir(exist_ok=True,parents=True)
    scenes = script(args.name)
    if not args.mix:
        synthesize(args,folder,scenes)
    else:
        mix(args.name,folder,scenes)


if __name__ == '__main__':
    main()
