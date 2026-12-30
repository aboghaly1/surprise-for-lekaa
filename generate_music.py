import math, random, wave, array, os
from pathlib import Path
random.seed(19)
rate=24000
beat=60/78
bars=12
length=round(bars*4*beat*rate)
left=array.array('f',[0])*length
right=array.array('f',[0])*length
tau=2*math.pi
def note(midi, start, duration, velocity, pan):
    f=440*2**((midi-69)/12)
    n=int(duration*rate)
    offset=int(start*rate)
    gains=[velocity*math.sqrt((1-pan)/2),velocity*math.sqrt((1+pan)/2)]
    partials=[(1,.75,2.15),(2,.27,3.3),(3,.115,4.8),(4,.055,6.3),(5,.025,8)]
    coeff=[(tau*f*k*math.sqrt(1+.00012*k*k)/rate,a,dec) for k,a,dec in partials if f*k<rate*.44]
    phase=random.uniform(-.1,.1)
    for i in range(n):
        t=i/rate
        attack=1-math.exp(-t*190)
        release=min(1,(duration-t)/.16)
        val=sum(a*math.sin(w*i+phase)*math.exp(-dec*t) for w,a,dec in coeff)
        val+=.11*math.sin(tau*f*1.0007*t)*math.exp(-1.9*t)
        val*=attack*max(0,release)
        j=(offset+i)%length
        left[j]+=val*gains[0]
        right[j]+=val*gains[1]
# Original gently voiced piano arrangement
chords=[
 [50,57,61,64,66], [47,54,57,62,66], [43,50,54,57,59],
 [45,52,59,61,64], [50,57,61,64,69], [42,49,57,61,64],
 [43,50,54,59,62], [45,52,57,61,64], [47,54,57,62,66],
 [43,50,54,57,62], [45,52,59,61,64], [50,57,61,64,66]
]
melody=[
 [(0.5,78,1.4),(2.25,76,1.35),(3.5,73,.6)],
 [(0,74,1.5),(1.75,73,.75),(2.5,71,1.3)],
 [(0.5,74,1.3),(2,71,1.4),(3.5,69,.6)],
 [(0,71,1.4),(1.75,73,.8),(2.75,76,1.1)],
 [(0,78,1.5),(1.75,81,1.1),(3,78,.8)],
 [(0,76,1.4),(1.75,73,1),(3,69,.8)],
 [(0,74,1.3),(1.5,76,.8),(2.5,78,1.3)],
 [(0,76,1.5),(2,73,1),(3.25,71,.65)],
 [(0,74,1.4),(1.75,78,1),(3,76,.8)],
 [(0,74,1.4),(1.75,71,1),(3,69,.8)],
 [(0,71,1.4),(1.75,73,1),(3,76,.8)],
 [(0,74,2.6),(2.75,69,1)]
]
for b,ch in enumerate(chords):
    base=b*4*beat
    note(ch[0],base,2.8*beat,.25,-.28)
    pattern=[1,2,3,2,1,3,4,2]
    for k,idx in enumerate(pattern):
        when=base+(k*.5+random.uniform(-.025,.025))*beat
        note(ch[idx],when,1.55*beat,random.uniform(.085,.12),-.22+idx*.07)
    for pos,pitch,dur in melody[b]:
        note(pitch,base+pos*beat, max(.5,dur*beat+.35),random.uniform(.17,.21),.2)
# Soft stereo room reflections, wrapped for a seamless loop
for i in range(length):
    l=left[i]; r=right[i]
    left[i]=l+.17*right[(i-int(.047*rate))%length]+.11*left[(i-int(.093*rate))%length]+.07*right[(i-int(.173*rate))%length]+.04*left[(i-int(.29*rate))%length]
    right[i]=r+.17*left[(i-int(.053*rate))%length]+.11*right[(i-int(.107*rate))%length]+.07*left[(i-int(.191*rate))%length]+.04*right[(i-int(.31*rate))%length]
peak=max(max(abs(x) for x in left),max(abs(x) for x in right))
pcm=array.array('h')
for l,r in zip(left,right):
    pcm.append(int(l/peak*21000));pcm.append(int(r/peak*21000))
out=Path(__file__).resolve().parent.parent / "assets/audio/rose-piano.wav"
with wave.open(str(out),'wb') as w:
    w.setnchannels(2);w.setsampwidth(2);w.setframerate(rate);w.writeframes(pcm.tobytes())
print(out,round(length/rate,2),"seconds",out.stat().st_size,"bytes")
