import wave, math, random, struct, pathlib
rate=48000
track=[0.]*(20*rate)
def add(t,values):
    start=round(t*rate)
    for i,x in enumerate(values):track[start+i]+=x
for name,t in [('intro2',.12),('story2',6.11),('up-details',10.65),('up-signup',14.45)]:
    with wave.open(str(pathlib.Path(__file__).parent/'voice'/(name+'.wav')),'rb') as f:
        data=f.readframes(f.getnframes())
    samples=[int.from_bytes(data[k:k+3],'little',signed=True) for k in range(0,len(data),3)]
    gain=.78/max(map(abs,samples))
    add(t,(x*gain*min(1,(len(samples)-i)/800) for i,x in enumerate(samples)))
random.seed(23)
def rustle(seconds,level):
    a=b=0
    n=int(seconds*rate)
    for i in range(n):
        a=.94*a+.06*random.uniform(-1,1)
        b=.997*b+.003*a
        yield (a-b)*math.sin(math.pi*i/n)**2*level
for t in [2.39,4.85,6.7,9.96,14.49]:
    add(t,rustle(.64,.105))
for t in [.74,1.62,2.32,4.6,6.65,11.15,14.8,15.7,17.95]:
    add(t,(.075*math.exp(-i/700)*math.sin(.056*i-.000009*i*i) for i in range(4800)))
    add(t,rustle(.05,.29))
# Short, dry keystrokes, followed by a rising glassy confirmation pop.
for i in range(16):
    t=15.75+1.56*(i+1)/16
    add(t,rustle(.019,.16))
    add(t,(.045*math.exp(-j/282)*math.sin((.11+i%3*.02)*j) for j in range(1800)))
add(18.39,(.12*math.sin(.051*i+.000003*i*i)*math.exp(-i/2600) for i in range(16000)))
# Preserve the stereo backing track and center the mono narration.
import array
with wave.open('/tmp/cafefilm/score.wav','rb') as score:
    music=array.array('h',score.readframes(len(track)))
stereo=array.array('h')
for i,sample in enumerate(track):
    t=i/rate
    gain=.57*min(1,(20-t)/.78)
    for channel in (0,1):
        level=32000*sample+music[2*i+channel]*gain
        stereo.append(round(max(-32767,min(32767,level))))
with wave.open('/tmp/cafefilm/mix.wav','wb') as f:
    f.setparams((2,2,rate,0,'NONE',''))
    f.writeframes(stereo.tobytes())
