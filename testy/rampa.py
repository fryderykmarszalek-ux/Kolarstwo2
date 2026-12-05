import math
def oklch_to_srgb(L,C,h):
    a=C*math.cos(math.radians(h)); b=C*math.sin(math.radians(h))
    l_=L+0.3963377774*a+0.2158037573*b; m_=L-0.1055613458*a-0.0638541728*b; s_=L-0.0894841775*a-1.2914855480*b
    l,m,s=l_**3,m_**3,s_**3
    r=4.0767416621*l-3.3077115913*m+0.2309699292*s; g=-1.2684380046*l+2.6097574011*m-0.3413193965*s; bb=-0.0041960863*l-0.7034186147*m+1.7076147010*s
    f=lambda x: 12.92*x if x<=0.0031308 else 1.055*x**(1/2.4)-0.055
    return [max(0,min(1,f(x))) for x in (r,g,bb)]
def lum(c):
    f=lambda x: x/12.92 if x<=0.04045 else ((x+0.055)/1.055)**2.4
    r,g,b=[f(x) for x in c]; return 0.2126*r+0.7152*g+0.0722*b
def kontrast(a,b):
    la,lb=lum(a),lum(b); return (max(la,lb)+0.05)/(min(la,lb)+0.05)
hexx=lambda c:'#'+''.join('%02X'%round(x*255) for x in c)
def h2c(h): return [int(h[i:i+2],16)/255 for i in (1,3,5)]
# rampa: L 0.92 → 0.52, C 0.045 → 0.19, odcień 22 → 25
for n in (5,7):
    print('n',n)
    for i in range(n):
        t=i/(n-1)
        L=0.915-0.39*t; C=0.04+0.155*t**0.85; hh=20+6*t
        c=oklch_to_srgb(L,C,hh)
        tekst='#FFFFFF' if L<0.66 else '#8E1B20'
        print(i+1,hexx(c),'L=%.3f'%L,'tekst',tekst,'kontrast %.2f'%kontrast(c,h2c(tekst)),'do białej karty %.2f'%kontrast(c,[1,1,1]),'do tła F4F6FA %.2f'%kontrast(c,h2c('#F4F6FA')))
print('--- pasek')
for n in (5,7):
    out=[]
    for i in range(n):
        t=i/(n-1); L=0.84-0.33*t; C=0.085+0.115*t**0.9; hh=20+6*t
        c=oklch_to_srgb(L,C,hh); out.append(hexx(c))
        print(n,i+1,hexx(c),'do tła wiersza %.2f'%kontrast(c,h2c('#F4F6FA')))
    print(' '.join(out))
print('--- moc (bursztyn)')
out=[]
for i in range(7):
    t=i/6; L=0.85-0.33*t; C=0.10+0.075*t**0.8; hh=88-40*t
    c=oklch_to_srgb(L,C,hh); out.append(hexx(c))
    print(i+1,hexx(c),'do tła wiersza %.2f'%kontrast(c,h2c('#F4F6FA')))
print(' '.join(out))
