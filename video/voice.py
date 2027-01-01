"""Narration for the home page video. Needs kokoro-onnx, soundfile and the Kokoro v1.0 model files.
Usage: python voice.py kokoro-v1.0.onnx voices-v1.0.bin out.wav"""
import json,sys,numpy as np,soundfile as sf
from kokoro_onnx import Kokoro
L=[("hook","Scratching in the attic? Ants in the kitchen? You don't have to guess what it is."),
("who","We're Sentinel Pest Control: locally owned in Northern Virginia, and licensed in Virginia. Here's how we work."),
("s1","Step one. Request a free inspection, online or by phone. There's no fee, and nothing you have to buy."),
("s2","Step two. We take a closer look. We check the areas you're worried about, identify any pest activity we can see, and look for where pests may be getting in."),
("s3","Step three. You get treatment recommendations, and an estimate with no obligation."),
("plans","Then, choose what fits. Year-round or seasonal home plans, a one-time visit, mosquito or tick control for your yard, or service for your business."),
("ret","With Shield three sixty-five and Total Defense, return visits for covered pests are free."),
("end","Your property. Our watch. Request your free inspection today.")]
k=Kokoro(sys.argv[1],sys.argv[2]);SR=24000;out=[];t=0.35;T=[]
out.append(np.zeros(int(SR*t),np.float32))
for id,x in L:
    ph=k.tokenizer.phonemize(x,"en-us");a,sr=k.create(x,voice="am_michael",speed=1.0,lang="en-us")
    i=np.where(np.abs(a)>.01)[0];a=a[max(0,i[0]-600):i[-1]+1800]
    d=len(a)/sr;T.append(dict(id=id,start=round(t,3),end=round(t+d,3),text=x));print(id,round(t,2),round(d,2),ph)
    g=.8;out+= [a.astype(np.float32),np.zeros(int(SR*g),np.float32)];t+=len(a)/SR+int(SR*g)/SR
out.append(np.zeros(max(0,60*SR-sum(map(len,out))),np.float32));a=np.concatenate(out);sf.write(sys.argv[3],a,SR);json.dump(dict(total=len(a)/SR,lines=T),open("timing.json","w"));print("total",len(a)/SR,"peak",abs(a).max())
