import sys, json, numpy as np, scipy.io.wavfile as w, scipy.signal as sg
def load(p):
    sr,x=w.read(p); x=x.astype(np.float64)/32768; return sr,(x.mean(1) if x.ndim>1 else x)
a,b=sys.argv[1],sys.argv[2]
sr,x=load(a); _,y=load(b); n=min(len(x),len(y)); x,y=x[:n],y[:n]
f,t,X=sg.stft(x,sr,nperseg=2048,noverlap=1536); _,_,Y=sg.stft(y,sr,nperseg=2048,noverlap=1536)
PX=np.abs(X)**2+1e-20; PY=np.abs(Y)**2+1e-20
lvl=10*np.log10(PX.sum(0)); act=lvl>-100; med=np.median(lvl[act]); sp=lvl>med-6
def floor(P): return 10*np.log10(np.percentile(P[:,act],20,axis=1))
FX,FY=floor(PX),floor(PY)
bands=[(80,500),(500,2000),(2000,5000),(5000,10000),(10000,16000)]
red={f"{lo}-{hi}Hz":round(float(np.mean(FX[(f>=lo)&(f<hi)]-FY[(f>=lo)&(f<hi)])),1) for lo,hi in bands}
# voz: energía por banda en cuadros de voz (cambio de timbre)
vb={f"{lo}-{hi}Hz":round(float(10*np.log10(PY[(f>=lo)&(f<hi)][:,sp].sum()/PX[(f>=lo)&(f<hi)][:,sp].sum())),2) for lo,hi in bands}
# SNR estimada: energia voz vs piso de ruido
snr_a=10*np.log10(PX[:,sp].sum(0).mean()/ (10**(FX/10)).sum()); snr_b=10*np.log10(PY[:,sp].sum(0).mean()/(10**(FY/10)).sum())
# correlación de forma de onda en voz (fidelidad)
c=float(np.corrcoef(x,y)[0,1])
print(json.dumps({"reduccion_piso_ruido_db":red,"cambio_energia_voz_db":vb,"snr_antes_db":round(float(snr_a),1),"snr_despues_db":round(float(snr_b),1),"correlacion_onda":round(c,4),"muestras_iguales":len(x)==len(y)}))
