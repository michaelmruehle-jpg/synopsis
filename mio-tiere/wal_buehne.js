/* Wal-Bühne: der Grönlandwal samt Ozean, Licht, Partikeln, Schalphysik und Stimme, ohne Bedienoberfläche.
   Einbau:  const wal = await WalBuehne(canvas, {T, GLTFLoader}, {glb: WAL_GLB, koll: WAL_KOLL, farbe: WAL_FARBE});
   Danach:  wal.emotion('Froh'), wal.bewegung('Schwimmen'), wal.mund(0..1), wal.anwenden(einstellung), wal.einstellung()  */
window.WalBuehne = async function (cv, { T, GLTFLoader }, { glb, koll, farbe }) {
const R = Math.PI / 180, ruhig = matchMedia('(prefers-reduced-motion: reduce)').matches ? .35 : 1;
const klemm = (x, a, b) => Math.min(b, Math.max(a, x)), glatt = (a, b, x) => { x = klemm((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) };

/* ---------- Einstellungen: reines JSON, vollständig speicherbar ---------- */
const L = (name, farbe, staerke, winkel, hoehe, abstand = 7) => ({ name, an: true, farbe, staerke, winkel, hoehe, abstand });
const STIMMUNG = {
  Lagune: { hintergrund: { tief: '#053047', mitte: '#17808f', akzent: '#9beada', wabern: .7 }, tanz: .55, umgebung: .55, partikel: { farbe: '#d8fff4' },
    lichter: [L('Hauptlicht', '#fff0d2', 2.6, 62, 48), L('Gegenlicht', '#7fe6ff', 2.2, 205, 35), L('Aufheller', '#58b8c8', .7, -35, 5)] },
  Tiefsee: { hintergrund: { tief: '#01060f', mitte: '#062a4a', akzent: '#2b7fb8', wabern: .55 }, tanz: .4, umgebung: .5, partikel: { farbe: '#8fd0ff' },
    lichter: [L('Hauptlicht', '#b4dcff', 3.6, 70, 46), L('Gegenlicht', '#2f8dff', 3.4, 215, 25), L('Aufheller', '#14406e', .8, -20, -20)] },
  Abendrot: { hintergrund: { tief: '#1d1433', mitte: '#8a3f4c', akzent: '#ffb06a', wabern: .7 }, tanz: .45, umgebung: .5, partikel: { farbe: '#ffdcae' },
    lichter: [L('Hauptlicht', '#ffb273', 3.0, 78, 22), L('Gegenlicht', '#ff5f6d', 2.6, 200, 30), L('Aufheller', '#6a5bd0', .9, -30, 10)] },
  Mondnacht: { hintergrund: { tief: '#060b1c', mitte: '#24406b', akzent: '#c9dcff', wabern: .4 }, tanz: .4, umgebung: .38, partikel: { farbe: '#e8f0ff' },
    lichter: [L('Hauptlicht', '#cfe0ff', 2.3, 40, 72), L('Gegenlicht', '#8fb0ff', 2.8, 190, 45), L('Aufheller', '#28406f', .6, -50, 0)] },
  Polarlicht: { hintergrund: { tief: '#04141f', mitte: '#0f5a50', akzent: '#7dffb0', wabern: 1 }, tanz: .6, umgebung: .5, partikel: { farbe: '#baffdc' },
    lichter: [L('Hauptlicht', '#a8ffd9', 2.0, 58, 55), L('Gegenlicht', '#b06cff', 3.6, 212, 30), L('Aufheller', '#1f8f9a', .9, -30, 0)] },
  Leuchtquallen: { hintergrund: { tief: '#0a0620', mitte: '#3a1f66', akzent: '#ff8fd0', wabern: .9 }, tanz: .5, umgebung: .45, partikel: { farbe: '#ffc4ee' },
    lichter: [L('Hauptlicht', '#ff9fdc', 1.9, 80, 30), L('Gegenlicht', '#36d6ff', 4.0, 210, 15), L('Aufheller', '#6a48ff', 1.3, -20, -25)] },
  Studio: { hintergrund: { tief: '#8f9a9c', mitte: '#c3c9c8', akzent: '#f4f1ea', wabern: .15 }, tanz: 0, umgebung: .8, partikel: { farbe: '#ffffff' },
    lichter: [L('Hauptlicht', '#fff6ea', 2.6, 60, 45), L('Gegenlicht', '#ffffff', 1.8, 200, 40), L('Aufheller', '#eaf2ff', .9, -35, 10)] },
};
/* Motiv in der Ferne, Unschärfe und Kameratiefe */
const MOTIVE = ['Ohne', 'Riff', 'Schlote', 'Felsen', 'Seetang', 'Eis', 'Quallen', 'Studio'], MOTIV = { Lagune: 'Riff', Tiefsee: 'Schlote', Abendrot: 'Felsen', Mondnacht: 'Seetang', Polarlicht: 'Eis', Leuchtquallen: 'Quallen', Studio: 'Studio' };
for (const n in MOTIV) Object.assign(STIMMUNG[n].hintergrund, { motiv: MOTIV[n], weich: .45, tiefe: 1 });
const FARBEN = { wal: '#2c2c34', flecken: '#cebcaf', muetze: '#c4aa98', schirm: '#8c4720', logo: '#e4e3e0', iris: '#3f9fbd', brauen: '#d0a67c', barten: '#e8c49c', muster: 'Karo', schatten: 1, schal: ['#ffd6b0', '#421b13', '#ba5624', '#8a462a'] };
const f_ = (wal, flecken, muetze, schirm, iris, muster, schal, x = {}) => ({ ...FARBEN, wal, flecken, muetze, schirm, iris, muster, schal, ...x });
const FARBWELTEN = {
  Original: FARBEN,
  Nordmeer: f_('#24465c', '#d9e6e8', '#e9e2d2', '#1d3a57', '#e0a63a', 'Karo', ['#f0ead8', '#17324a', '#3f7f96', '#9cc3c9']),
  Beluga: f_('#d8dde0', '#ffffff', '#33506b', '#1c2c3d', '#3c84c9', 'Streifen', ['#f3efe6', '#27415c', '#c8453a', '#8fa6b8'], { brauen: '#8b7a68' }),
  Moos: f_('#3a4a3c', '#dfe0c0', '#b9b183', '#4d5b2c', '#8fbf4a', 'Fenster', ['#e8dfb8', '#2f3b22', '#8a8f3c', '#b9702f']),
  Koralle: f_('#7a3440', '#ffd9c9', '#ffe3cf', '#d9604c', '#38b6b0', 'Hahnentritt', ['#ffe9dc', '#8f2c3c', '#f08a68', '#f7bfa3']),
  Pflaume: f_('#3d2b52', '#e3cdea', '#d7c3e6', '#6a3c86', '#e38ad0', 'Fenster', ['#f1def2', '#3b2352', '#9a5cb4', '#e0a4c4']),
  Mitternacht: f_('#12141c', '#b99a55', '#22252f', '#b08a3c', '#f0c24b', 'Hahnentritt', ['#d8b768', '#14161f', '#3a3f52', '#8a7038'], { logo: '#e9cf8d' }),
};
const MUSTER = {   // Fadenfolge der Bindung, 96 Faeden: C hell, D dunkel, R Akzent, B Zwischenton
  Karo: 'D22R6D6C24B4C6R6D10C8B4', Fenster: 'D40C3D5R3D42C3', Streifen: null, Hahnentritt: 'C8D8C8D8C8D8C8D8C8D8C8D8', Tartan: 'D12R4D4R4D12C2B20C2B10R4C4B4C2D12', Uni: 'C96',
};
const S = {
  version: 1, stimmung: 'Lagune',
  hintergrund: { art: 'ozean', tief: '', mitte: '', akzent: '', wabern: .7, flaeche: '#17808f', motiv: 'Riff', weich: .45, tiefe: 1 },
  tanz: .55, umgebung: .55, belichtung: 1.1, augen: 2,
  partikel: { menge: .6, groesse: 1, tempo: 1, farbe: '#d8fff4' }, lichter: [],
  farben: structuredClone(FARBEN), emotion: 'Neutral', flossen: 1, tracht: { muetze: true, schal: true }, bewegung: 'Ruhe', kamera: { winkel: 56, hoehe: 6, abstand: 11.5 },
  gesicht: { staerke: .5, traegheit: .5, blick: 1, mimik: .9, empfindlich: .5 },
  stimme: { ausschlag: 1, weich: .4, kopf: .5, schwelle: .12 },
};
const mische = (z, q) => { for (const k of Object.keys(q)) { if (k === '__proto__') continue; const v = q[k]; if (Array.isArray(v)) z[k] = structuredClone(v); else if (v && typeof v === 'object') mische(z[k] ??= {}, v); else z[k] = v } return z };
mische(S, STIMMUNG.Lagune);

/* ---------- Szene ---------- */
const rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true, preserveDrawingBuffer: false });
rd.toneMapping = T.NeutralToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap;
const sc = new T.Scene(), cam = new T.PerspectiveCamera(30, 1, .1, 200), Z0 = new T.Vector3(0, 1.3, .15), GES = new T.Vector3(.75, 1.45, 1.35);
const lauf = { value: 0 }, U = { t: lauf, tief: { value: new T.Color() }, mitte: { value: new T.Color() }, akzent: { value: new T.Color() }, wabern: { value: .7 } };
const RAUSCH = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);
 return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const OZEAN = `uniform float t,wabern;uniform vec3 tief,mitte,akzent;` + RAUSCH + `
vec3 ozean(vec3 d){float s=t*.055;
 vec3 q=d*1.5+vec3(0.,-s*.5,s*.4);vec3 w=vec3(n3(q+vec3(0.,s,0.)),n3(q+vec3(5.2,-s,1.3)),n3(q+vec3(9.1,2.7,s)))-.5;
 float a=n3(d*1.7+w*2.6*wabern+vec3(s,0.,-s)),b=n3(d*2.6-w*3.*wabern+vec3(-s*1.3,4.,s));
 float o=smoothstep(-.75,.95,d.y);
 vec3 c=mix(tief,mitte,clamp(o*.95+(a-.5)*1.25*wabern,0.,1.));
 /* Am Stoß bei 180 Grad überblendet, sonst steht dort eine senkrechte Naht */
 float az=atan(d.x,d.z),st=mix(n3(vec3(az*3.2+w.x*.9,s*2.2,d.y*.35)),n3(vec3((az-sign(az)*6.2831853)*3.2+w.x*.9,s*2.2,d.y*.35)),.5*smoothstep(2.5,3.1415927,abs(az)));
 float strahl=pow(st,2.6)*smoothstep(-.25,.9,d.y);
 float glut=pow(max(b-.28,0.)*1.38,3.)*(.35+.65*o);
 return c+akzent*(strahl*.42+glut*.75)*(.25+.75*wabern);}`;
/* Vage Strukturen in der Ferne, je Stimmung ein Motiv. Alles hängt an der Blickrichtung (az rundum, el hoch), w ist die Unschärfe der Kanten.
   In den Spiegelungen kommen sie absichtlich nicht vor, damit das Licht auf dem Wal bleibt, wie es ist */
const HU = { ...U, inv: { value: new T.Matrix4() }, motiv: { value: 0 }, weich: { value: .45 }, lupe: { value: 1 } };
const FERNE = `uniform float motiv,weich;
float ri(float az,float f,float s){vec2 k=vec2(sin(az),cos(az))*f;return n3(vec3(k,s))*.62+n3(vec3(k*2.3,s+7.))*.38;}
float unter(float el,float h,float b){return 1.-smoothstep(h-b,h+b,el);}
/* Seetang: Bänder, die in der Strömung pendeln */
float tang(vec2 p,float n,float s,float dichte,float w){float u=p.x*n/6.2831853,z=0.;for(int i=-1;i<2;i++){float e=floor(u)+float(i),k=mod(e,n),a=h31(vec3(k,s,2.)),b=h31(vec3(k,s,5.));if(h31(vec3(k,s,9.))>dichte)continue;
 float x=u-e-.5-(a-.5)*.5-.16*sin(p.y*6.+a*6.3+t*.22)-.06*sin(p.y*15.+b*6.3+t*.35),br=(.05+.05*b)*(1.+.55*sin(p.y*55.+a*30.)*(1.-w)),r=.02+.24*w,top=-.02+.42*a;
 z=max(z,(1.-smoothstep(max(br-r,0.),br+r,abs(x)))*(1.-smoothstep(top-.12,top+.05,p.y)));}return z;}
/* Weiche Lichtpunkte */
float punkte(vec2 p,float n,float s,float dichte,float w){vec2 u=p*n/6.2831853,c=floor(u);float z=0.;for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 e=c+vec2(x,y);vec3 k=vec3(mod(e.x,n),e.y+40.,s);float a=h31(k),b=h31(k+3.7);if(h31(k+8.1)>dichte)continue;
 float r=(.10+.14*a)*(1.+1.2*w);z+=(1.-smoothstep(r*(1.-w)*.6,r,length(u-e-.3-.4*vec2(a,b)-.08*vec2(sin(t*.2+a*9.),cos(t*.17+b*9.)))))*(.4+.6*b)*(.75+.25*sin(t*.5+a*20.))/(1.+1.5*w);}return z;}
/* Quallen: Glocke mit hellem Saum, darunter Fäden. x Körper, y Saum und Fäden */
vec2 quallen(vec2 p,float n,float s,float dichte,float w){vec2 u=p*n/6.2831853,c=floor(u),z=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 e=c+vec2(x,y);vec3 k=vec3(mod(e.x,n),e.y+40.,s);float a=h31(k),b=h31(k+3.7);if(h31(k+8.1)>dichte)continue;
 float puls=sin(t*(.5+.3*a)+b*6.3),r=.15+.13*a;vec2 m=u-e-.3-.4*vec2(a,b)-vec2(.05*sin(t*.13+a*9.),.07*sin(t*.16+b*9.));m.x+=.10*sin(a*20.)*m.y;m/=r;m.x*=1.+.10*puls;
 float g=length(m*vec2(1.,m.y>0.?1.15:2.6)),f=.10+.55*w,gl=1.-smoothstep(1.-f,1.+f*.6,g),fa=smoothstep(-3.1,-.6,m.y)*(1.-smoothstep(-.35,.1,m.y))*(1.-smoothstep(.45,.95,abs(m.x)*(1.-.12*m.y)));
 z+=vec2(gl*(.45+.55*smoothstep(.2,1.,g)),gl*smoothstep(.55,.95,g)*(1.-.6*w)+fa*mix(.35+.65*smoothstep(.2,.9,sin(m.x*11.+1.6*sin(m.y*1.7+t*.5+a*9.))),.45,w)*.55)*(.45+.55*b);}return z;}
vec3 ferne(vec3 c,vec3 d){if(motiv<.5)return c;vec3 c0=c;float az=atan(d.x,d.z),el=asin(clamp(d.y,-1.,1.)),w=motiv>5.5&&motiv<6.5?max(weich,.62):weich,b=mix(.006,.11,w*w*.6+w*.4);vec2 p=vec2(az,el);vec3 dunkel=mix(tief,c,.18),fern=mix(tief,c,.55);
 if(motiv<1.5){/* Riff */
  c=mix(c,fern,.50*unter(el,-.22+.24*ri(az,6.,1.)+.03*ri(az,24.,9.),b*1.4));c=mix(c,fern,.42*tang(p+vec2(.3,.02),70.,2.,.42,w));
  float h=-.38+.26*ri(az,8.,3.)+.05*ri(az,26.,4.);c=mix(c,dunkel,.62*unter(el,h,b));c=mix(c,dunkel,.45*tang(p,44.,6.,.30,w));}
 else if(motiv<2.5){/* Schlote */
  float r=ri(az,5.,1.),q=ri(az,6.5,5.);c=mix(c,mix(tief,mitte,.6),.42*unter(el,-.30+.40*smoothstep(.30,.85,r)+.05*ri(az,28.,2.),b*1.5));c=mix(c,tief*.7,.55*unter(el,-.40+.42*smoothstep(.32,.85,q)+.05*ri(az,30.,6.),b*1.2));
  c+=akzent*.55*punkte(p,120.,3.,.14,w)+akzent*.45*punkte(p+.4,74.,4.,.10,w);}
 else if(motiv<3.5){/* Felsen, dahinter die tiefe Sonne */
  float s=length((p-vec2(-2.36,.10))*vec2(1.,1.+.06*sin(el*50.+t*.4)*(1.-w)));c+=akzent*(.20*exp(-s*s*70.)+.20*exp(-s*s*14.));
  c=mix(c,fern,.50*unter(el,-.20+.15*smoothstep(.25,.75,ri(az,5.,2.))+.04*ri(az,20.,3.),b*1.4));c=mix(c,dunkel,.58*unter(el,-.34+.21*smoothstep(.25,.80,ri(az,6.,8.))+.05*ri(az,24.,5.),b*1.1));}
 else if(motiv<4.5){/* Mond über Seetang */
  float we=.006*(1.-w)*sin(el*95.+t*.5),s=length(p+vec2(we,0.)-vec2(-2.37,.11));c+=akzent*(.30*exp(-s*s*110.)+.17*exp(-s*s*18.));
  c+=akzent*.13*smoothstep(.55,.85,n3(vec3(az*5.+we*20.,el*34.,t*.12)))*exp(-pow((az+2.37)*5.,2.))*smoothstep(.12,-.05,el);
  c=mix(c,fern,.55*tang(p+vec2(.2,.06),76.,3.,.50,w));c=mix(c,dunkel,.72*tang(p,42.,7.,.42,w));c=mix(c,dunkel,.6*unter(el,-.40+.30*ri(az,7.,3.),b));}
 else if(motiv<5.5){/* Eis unter der Oberfläche, dahinter ziehende Lichtvorhänge */
  for(int i=0;i<2;i++){float k=float(i),y=-.06+.13*k+.09*sin(az*3.+k*2.+t*.05)+.05*sin(az*7.-t*.07+k),v=el-y,st=.55+.45*mix(n3(vec3(sin(az)*38.,cos(az)*38.,t*.10+k*9.)),.5,w);c+=mix(akzent,mitte,.25)*(.26-.07*k)*smoothstep(-.02-b,.02+b,v)*exp(-max(v,0.)*7.)*st;}
  float h=.36-.46*ri(az,7.,2.)-.05*ri(az,24.,3.);c=mix(c,mix(mitte,akzent,.30),.34*(1.-unter(el,h,b)));c=mix(c,fern,.50*unter(el,-.42+.40*ri(az,6.,6.),b*1.2));}
 else if(motiv<6.5){/* Quallen */
  vec2 q=quallen(p+vec2(.1,.05),46.,2.,.40,min(w*1.2,1.));c+=mix(mitte,akzent,.5)*(.17*q.x+.08*q.y);q=quallen(p,22.,5.,.42,w);c+=akzent*(.20*q.x+.10*q.y);c+=akzent*.22*punkte(p,80.,3.,.18,w);}
 else{/* Studio: Hohlkehle und große weiche Leuchtflächen */
  c=mix(c,mix(tief,mitte,.45),.40*unter(el,-.17,.05+b));float u=az*7./6.2831853+.62,x=abs(fract(u)-.5)*6.2831853/7.,g=(1.-smoothstep(.14-b,.20+b*1.4,x))*(1.-smoothstep(.10-b,.16+b*1.4,abs(el-.10)));c+=(akzent-c)*.42*g;c=mix(c,tief,.10*(1.-smoothstep(.004,.012+b*.5,abs(x-.34)))*unter(el,.30,b));}
 return c0+(c-c0)*(motiv>3.5&&motiv<4.5||motiv>5.5?1.:1.25);}`;
/* In halber Auflösung gerechnet und dann weichgezeichnet. Das Korn in voller Auflösung verhindert Farbstufen */
const hgRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), hgSc = new T.Scene(), hgM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: HU, depthTest: false, depthWrite: false, toneMapped: false,
  vertexShader: `uniform mat4 inv;uniform float lupe;varying vec3 vd;void main(){vec4 a=inv*vec4(position.xy/lupe,1.,1.);vd=a.xyz/a.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}`,
  fragmentShader: `varying vec3 vd;` + OZEAN + FERNE + `void main(){vec3 d=normalize(vd);gl_FragColor=vec4(max(ferne(ozean(d),d),0.),1.);}` }));
hgM.frustumCulled = false; hgSc.add(hgM);
const HGU = { value: new T.Vector2() }, hg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ uniforms: { b: { value: hgRT.texture }, t: lauf, un: HGU }, depthTest: false, depthWrite: false, toneMapped: false,
  vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec2 q;uniform sampler2D b;uniform float t;uniform vec2 un;` + RAUSCH + `void main(){vec3 c=texture2D(b,q).rgb;if(un.x>.0005){for(int i=1;i<37;i++){float a=float(i)*2.39996;c+=texture2D(b,q+vec2(cos(a),sin(a))*sqrt(float(i)/36.)*un).rgb;}c/=37.;}
c+=(h31(vec3(gl_FragCoord.xy,fract(t)*61.))-.5)/160.;gl_FragColor=vec4(max(c,0.),1.);
#include <colorspace_fragment>
}` }));
/* Kameratiefe: der Hintergrund zoomt nur zu einem Bruchteil mit. Nah am Wal wird er deutlich weicher, weit weg klarer, aber nie ganz scharf */
function tiefe() { const h = S.hintergrund, m = h.tiefe, n = Math.log(11.5 / ist.abstand); HU.lupe.value = Math.exp(n * .24 * m); HU.weich.value = klemm(h.weich + .5 * n * m, Math.min(h.weich, .36), 1); const u = m * (.012 + .040 * Math.max(0, n)); HGU.value.set(u, u * cam.aspect) }
function maleGrund() { if (!hg.visible) return; tiefe(); const b = Math.max(2, Math.round(cv.width / 2)), h = Math.max(2, Math.round(cv.height / 2)); if (hgRT.width !== b || hgRT.height !== h) hgRT.setSize(b, h); HU.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); rd.setRenderTarget(hgRT); rd.render(hgSc, cam); rd.setRenderTarget(null) }
hg.frustumCulled = false; hg.renderOrder = -10; sc.add(hg);

/* Partikel: ein Strom, der am Wal vorbeizieht (vorn = +z, Strömung nach -z) */
const PN = 1400, pg = new T.BufferGeometry(), pp = new Float32Array(PN * 3), pz = new Float32Array(PN * 4);
for (let i = 0; i < PN; i++) { pp.set([(Math.random() - .5) * 17, (Math.random() - .5) * 10 + 1.2, (Math.random() - .5) * 22], i * 3); pz.set([Math.random(), Math.random(), Math.random(), i / PN], i * 4) }
pg.setAttribute('position', new T.BufferAttribute(pp, 3)); pg.setAttribute('z', new T.BufferAttribute(pz, 4));
const PU = { t: lauf, weg: { value: 0 }, menge: { value: .6 }, gr: { value: 1 }, px: { value: 600 }, farbe: { value: new T.Color() } };
const pt = new T.Points(pg, new T.ShaderMaterial({ uniforms: PU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false,
  vertexShader: `uniform float t,weg,menge,gr,px;attribute vec4 z;varying float al;varying float weich;void main(){vec3 p=position;
 p.z=mod(p.z-weg*(.65+.7*z.x)+11.,22.)-11.;p.x+=sin(t*.23*(.5+z.y)+z.z*40.)*.35;p.y+=sin(t*.31*(.5+z.x)+z.y*40.)*.30+sin(t*.07+z.z*9.)*.3;
 vec4 m=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*m;float d=-m.z,klein=.012+.05*pow(z.y,5.);
 float s=klein*gr*px/d;gl_PointSize=clamp(s,1.2,90.);
 float blink=.5+.5*sin(t*(.5+1.5*z.z)+z.x*50.);blink=pow(blink,2.2);
 al=(.12+.88*blink)*smoothstep(11.,7.5,abs(p.z))*smoothstep(1.2,3.5,d)*step(z.w,menge)*min(1.,s/1.2);weich=smoothstep(.02,.05,klein);}`,
  fragmentShader: `uniform vec3 farbe;varying float al,weich;void main(){float r=length(gl_PointCoord-.5)*2.;if(r>1.)discard;float a=mix(exp(-r*r*4.),(1.-smoothstep(.55,1.,r))*.34,weich)*al;gl_FragColor=vec4(farbe,a);
#include <colorspace_fragment>
}` }));
pt.frustumCulled = false; pt.renderOrder = 5; sc.add(pt);

/* Lichtquellen und die passende Spiegelwelt (Augen, Glanzlichter) */
const quellen = [0, 1, 2].map(i => { const l = new T.SpotLight('#fff', 0, 0, .62, .9, 1); l.target.position.copy(Z0); sc.add(l, l.target);
  if (!i) { l.castShadow = true; l.shadow.mapSize.set(2048, 2048); l.shadow.bias = -.0003; l.shadow.normalBias = .012; l.shadow.radius = 4; l.shadow.camera.near = 1; l.shadow.camera.far = 30 }
  const g = new T.Mesh(new T.SphereGeometry(.13, 20, 14), new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, transparent: true })), k = new T.Mesh(new T.RingGeometry(.19, .22, 40), new T.MeshBasicMaterial({ toneMapped: false, side: 2, transparent: true, opacity: .8, depthTest: false }));
  const h = new T.Group(); g.renderOrder = k.renderOrder = 20; h.add(g, k); h.visible = false; sc.add(h);
  return { l, h, g, k, spiegel: new T.Mesh(new T.CircleGeometry(1, 40), new T.MeshBasicMaterial({ side: 2, toneMapped: false })) } });
const spSc = new T.Scene(), kugel = new T.Mesh(new T.SphereGeometry(40, 32, 20), new T.ShaderMaterial({ uniforms: U, side: T.BackSide, toneMapped: false, vertexShader: `varying vec3 vd;void main(){vd=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`, fragmentShader: `varying vec3 vd;` + OZEAN + `void main(){vec3 d=normalize(vd);gl_FragColor=vec4(max(ozean(d),0.)*1.3+akzent*(smoothstep(.42,.6,d.y+.10*sin(d.x*9.+d.z*5.)*(1.-d.y))*(1.1+1.4*n3(d*7.))+.9*smoothstep(.10,.0,abs(d.y-.12+.05*sin(d.x*6.))))-tief*.2*smoothstep(.0,-.6,d.y),1.);}` }));
spSc.add(kugel, ...quellen.map(q => q.spiegel));
const pm = new T.PMREMGenerator(rd); let spiegel = null, schmutzig = true, letzteSp = -1e9;
const ort = (l, v = new T.Vector3()) => v.set(Math.sin(l.winkel * R) * Math.cos(l.hoehe * R), Math.sin(l.hoehe * R), Math.cos(l.winkel * R) * Math.cos(l.hoehe * R)).multiplyScalar(l.abstand).add(Z0);
function setzeWelt() {
  const h = S.hintergrund; U.tief.value.set(h.tief); U.mitte.value.set(h.mitte); U.akzent.value.set(h.akzent); U.wabern.value = h.wabern; HU.motiv.value = Math.max(0, MOTIVE.indexOf(h.motiv));
  hg.visible = h.art === 'ozean'; sc.background = h.art === 'flaeche' ? new T.Color(h.flaeche) : null; pt.material.blending = h.art === 'transparent' ? T.NormalBlending : T.AdditiveBlending;
  rd.setClearColor(0, 0); rd.toneMappingExposure = S.belichtung; sc.environmentIntensity = S.umgebung;
  PU.menge.value = S.partikel.menge; PU.gr.value = S.partikel.groesse; PU.farbe.value.set(S.partikel.farbe); kaus.stark.value = S.tanz; kaus.farbe.value.set(h.akzent).lerp(new T.Color('#fff'), .45);
  quellen.forEach((q, i) => { const e = S.lichter[i]; if (!e) return; ort(e, q.l.position); q.l.color.set(e.farbe); q.l.intensity = e.an ? e.staerke * 7 : 0; q.h.position.copy(q.l.position).sub(Z0).setLength(2.1 + e.abstand * .1).add(Z0); q.g.material.color.set(e.farbe); q.k.material.color.set(e.an ? '#fff' : '#555');
    q.spiegel.visible = e.an && e.staerke > 0; q.spiegel.position.copy(q.l.position).sub(Z0).normalize().multiplyScalar(9); q.spiegel.lookAt(0, 0, 0); q.spiegel.scale.setScalar(1.5 * Math.sqrt(7 / e.abstand)); q.spiegel.material.color.set(e.farbe).multiplyScalar(3 + e.staerke * 5) });
  setzeFarben(); setzeTracht(); schmutzig = true;
}
function baueSpiegel(t) { if (!schmutzig || t - letzteSp < 110) return; letzteSp = t; schmutzig = false; const alt = spiegel; spiegel = pm.fromScene(spSc, 0, .1, 100); sc.environment = spiegel.texture; for (const m of augenMat) { m.envMap = spiegel.texture; m.envMapIntensity = S.augen / (1 + 3 * Math.max(0, hell(U.mitte.value) - .2)) } alt?.dispose() }

/* Tanzende Lichtnetze auf dem Körper */
const kaus = { t: lauf, stark: { value: .5 }, farbe: { value: new T.Color() } }, augenMat = [];
// Umfärben: die gemalte Helligkeit bleibt, nur der Farbton wird ersetzt
const lin = h => new T.Color(h), hell = c => c.r * .2126 + c.g * .7152 + c.b * .0722, FU = {}, fu = (an = 0) => ({ an: { value: an }, z: { value: new T.Color() }, r: { value: 1 } });
const lade = u => { const t = new T.TextureLoader().load(u); t.flipY = false; t.anisotropy = 4; return t }, hautU = { an: { value: 0 }, w: { value: 1 }, a: { value: new T.Color() }, b: { value: new T.Color() }, s: { value: farbe ? lade(farbe.schatten) : null }, m: { value: farbe ? lade(farbe.maske) : null } };
const FM = { Haut: 'haut', Maul_Innen: 'haut', Cap_Filz: 'muetze', Cap_Knopf: 'muetze', Cap_Cord: 'schirm', Garn: 'garn', Braue: 'brauen', Barten: 'barten', Lid: 'lid', Auge: 'iris' };
function faerbe(s, m) { const art = FM[m.name]; if (!art) return; let kopf, code;
  if (art === 'haut') { Object.assign(s.uniforms, { tO: TR.ohne, tA: TR.an, tK: TR.karte, hA: hautU.an, hW: hautU.w, hG: hautU.a, hF: hautU.b, hS: hautU.s, hM: hautU.m }); kopf = BLAS + 'uniform float tO;uniform vec2 tA;uniform sampler2D tK;uniform float hA,hW;uniform vec3 hG,hF;uniform sampler2D hS,hM;vec3 zuLin(vec3 c){return mix(c/12.92,pow((c+.055)/1.055,vec3(2.4)),step(.04045,c));}';
    code = 'float kk=1.;if(tO>.5){vec2 k2=mix(vec2(1.),texture2D(tK,vMapUv).rg,tA);kk=k2.x*k2.y;diffuseColor.rgb*=pow(kk,2.2);}if(hA>.5){float q=texture2D(hS,vMapUv).r;vec4 k=texture2D(hM,vMapUv);vec3 g=mix(hG,hF,k.r);float s=q*q*3.2*kk,he=smoothstep(.08,.66,dot(g,vec3(.2126,.7152,.0722)))*hW,s1=min(s,1.);s1=mix(s1,1.-(1.-pow(s1,.55))*.62,he);vec3 ton=mix(vec3(1.),pow(g/max(max(g.r,g.g),max(g.b,.01)),vec3(2.2)),he*(1.-s1));vec3 c=g*ton*(s1+max(s-1.,0.)*(1.-he*.6));c=mix(c,g*mix(.45,.78,he),k.b);c=c/(1.+max(c-.85,0.)*.8);diffuseColor.rgb=mix(zuLin(clamp(c,0.,1.)),diffuseColor.rgb,k.g);}if(bA>.5)diffuseColor.rgb*=1.-.42*schlitz(vO);';
    s.uniforms.bA = TR.blas; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + BLAS).replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;if(bA>.5)transformed+=normal*huegel(position);');
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>
if(bA>.5&&vO.y>2.){float h0=blas(vO);vec2 dh=vec2(blas(vO+dFdx(vO))-h0,blas(vO+dFdy(vO))-h0);vec3 sx=dFdx(-vViewPosition),sy=dFdy(-vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float de=dot(sx,r1)*faceDirection;normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2));}`) }
  else { const u = FU[m.name] ??= fu(); Object.assign(s.uniforms, { fA: u.an, fZ: u.z, fR: u.r }); kopf = 'uniform float fA,fR;uniform vec3 fZ;';
    code = 'if(fA>.5){float l=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722))/fR;vec3 c=fZ*l;c=c/(1.+max(c-.9,0.)*.6);' + (art === 'iris' ? 'float r=length(vMapUv-.5)*200.;c=mix(c,vec3(1.),smoothstep(1.6,3.2,l)*.35);diffuseColor.rgb=mix(diffuseColor.rgb,c,smoothstep(36.,34.6,r));}' : 'diffuseColor.rgb=c;}') }
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + kopf).replace('#include <color_fragment>', '#include <color_fragment>\n' + code) }
let webOrg = null, webM = null, logoM = null;
/* Mütze und Schal einzeln abnehmen. Ihre Kontaktschatten sind in die Haut gebacken: Tragen beide, gilt die Originaltextur.
   Fehlt etwas, kommt eine Haut ohne diese Schatten, und nur der Schatten des getragenen Stücks wird wieder daraufgelegt */
const TR = { ohne: { value: 0 }, an: { value: new T.Vector2(1, 1) }, karte: { value: null }, blas: { value: 0 } }, stuecke = { muetze: [], schal: [] }, hautM = []; let blank = null, trachtNr = 0;
const ladeHaut = () => blank ??= Promise.all(['haut_ohne', 'schatten_ohne', 'kontakt'].map(n => new T.TextureLoader().loadAsync(`./haut/${n}.jpg`))).then(([h, s, k]) => { for (const t of [h, s, k]) { t.flipY = false; t.anisotropy = 4 } h.colorSpace = T.SRGBColorSpace; h.wrapS = h.wrapT = T.RepeatWrapping; return { h, s, k } }).catch(() => { blank = null; return null });
async function setzeTracht() { const { muetze, schal } = S.tracht, voll = muetze && schal, nr = ++trachtNr, b = voll ? null : await ladeHaut(); if (nr !== trachtNr || aus) return;
  for (const o of stuecke.muetze) o.visible = muetze; for (const o of stuecke.schal) o.visible = schal;
  TR.ohne.value = b ? 1 : 0; TR.an.value.set(+schal, +muetze); TR.karte.value = b?.k || null; TR.blas.value = muetze ? 0 : 1; for (const m of hautM) m.map = b ? b.h : m.userData.map; hautU.s.value = b ? b.s : hautU.s0 }
/* Blasloch: Bartenwale haben zwei Schlitze. Sie laufen nach vorn zusammen und liegen auf einer flachen Erhebung, vorn steiler.
   huegel() verformt das Netz, rundherum minimal abgesenkt. blas() gibt die Schlitze als zwei schwache Rillen dazu, bewusst nur angedeutet */
const BLAS = `uniform float bA;varying vec3 vO;
float schlitz(vec3 p){float t=(1.35-p.z)/.27;if(t<=0.||t>=1.||p.y<2.)return 0.;float d=(abs(p.x)-.066-.070*t)/(.021*sqrt(sin(3.14159*t))+.001);return exp(-d*d*1.6)*smoothstep(0.,.25,t)*smoothstep(1.,.75,t);}
float huegel(vec3 p){if(p.y<2.)return 0.;float v=p.z-1.24,k=v>0.?v/.24:v/.42,u=p.x/(.31-.12*smoothstep(-.15,.28,v)),r=u*u+k*k;return .115*exp(-r)-.020*r*exp(-r*.55);}
float blas(vec3 p){return huegel(p)-.011*schlitz(p);}`;
/* Schal neu weben: dieselbe Köperbindung wie in der Originaltextur, mit freier Fadenfolge und Farbe */
function folge(n) { if (n === 'Streifen') return null; let o = ''; for (const [, c, z] of MUSTER[n].matchAll(/([A-Z])(\d+)/g)) o += c.repeat(+z); return o }
let webSchatten = null; const WN = 1152;
function webe() { const N = WN, nt = 96, k = N / nt, P2 = Math.PI * 2;
  if (!webSchatten) { let sd = 5; const zuf = () => (sd = (sd * 16807) % 2147483647) / 2147483647, ton = Float32Array.from({ length: nt * nt }, () => .86 + .26 * zuf()), fib = Float32Array.from({ length: N * N }, () => zuf()); const h = webSchatten = { w: new Float32Array(N * N), i: new Uint8Array(N * N), o: new Uint8Array(N * N) };
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const X = (x + .9 * Math.sin(y / N * P2 * 4) + N) % N, Y = (y + .9 * Math.sin(x / N * P2 * 5) + N) % N, i = (X / k | 0) % nt, j = (Y / k | 0) % nt, u = X % k / k - .5, v = Y % k / k - .5, m = (i + j) % 4, ob = m < 2, erst = ob ? m === 0 : m === 2;
      const la = ob ? (erst ? v : v + 1) : (erst ? u : u + 1), qu = ob ? u : v, a = la - .5, hh = Math.sqrt(Math.max(0, 1 - (qu / .52) ** 2)) * Math.sqrt(Math.max(0, 1 - (a / 1.06) ** 2)), tw = .5 + .5 * Math.sin((qu + la * 1.6) * P2 * 1.5), p = y * N + x, fb = (fib[p] + fib[(y >> 1) * N + (x >> 1)]) / 2;
      h.w[p] = ton[i * nt + j] * (.42 + .62 * hh) * (.86 + .14 * tw) * (.88 + .26 * fb); h.i[p] = ob ? i : j; h.o[p] = ob ? 1 : 0 } }
  const F = S.farben, h = webSchatten, rgb = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), pal = { C: rgb(F.schal[0]), D: rgb(F.schal[1]), R: rgb(F.schal[2]), B: rgb(F.schal[3]) };
  const q = folge(F.muster), kette = q || folgeStreifen(), schuss = q || kette, streif = !q, c = document.createElement('canvas'); c.width = c.height = N; const cx = c.getContext('2d'), im = cx.createImageData(N, N), D = im.data;
  for (let p = 0; p < N * N; p++) { const f = pal[streif ? (h.o[p] ? 'C' : schuss[h.i[p]]) : (h.o[p] ? kette : schuss)[h.i[p]]], g = h.w[p]; if (streif && h.o[p]) { const j = (p / N / k | 0) % nt, s = pal[schuss[j]]; D[p * 4] = s[0] * g; D[p * 4 + 1] = s[1] * g; D[p * 4 + 2] = s[2] * g } else { D[p * 4] = f[0] * g; D[p * 4 + 1] = f[1] * g; D[p * 4 + 2] = f[2] * g } D[p * 4 + 3] = 255 }
  cx.putImageData(im, 0, 0); const t = new T.CanvasTexture(c); t.flipY = false; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.anisotropy = 8; t.repeat.copy(webOrg.repeat); return t }
const folgeStreifen = () => 'C'.repeat(14) + 'D'.repeat(10) + 'C'.repeat(4) + 'R'.repeat(6) + 'C'.repeat(4) + 'D'.repeat(10) + 'C'.repeat(14) + 'B'.repeat(8) + 'C'.repeat(4) + 'R'.repeat(4) + 'C'.repeat(4) + 'B'.repeat(8) + 'C'.repeat(6);
hautU.s0 = hautU.s.value; let webTakt = 0, webStand = '';
function setzeFarben() { const F = S.farben, neu = (k, m, ziel, ref) => { const u = FU[m] ??= fu(); u.an.value = F[k] !== FARBEN[k] ? 1 : 0; u.z.value.copy(ziel); u.r.value = ref };
  const roh = h => new T.Color().setStyle(h, T.LinearSRGBColorSpace); hautU.a.value.copy(roh(F.wal)); hautU.b.value.copy(roh(F.flecken)); hautU.w.value = F.schatten; hautU.an.value = farbe && (F.wal !== FARBEN.wal || F.flecken !== FARBEN.flecken) ? 1 : 0;
  neu('muetze', 'Cap_Filz', lin(F.muetze), .47); neu('muetze', 'Cap_Knopf', lin(F.muetze), .20); neu('schirm', 'Cap_Cord', lin(F.schirm), .075); neu('brauen', 'Braue', lin(F.brauen), .30); neu('barten', 'Barten', lin(F.barten), .50); neu('iris', 'Auge', lin(F.iris), .22); neu('wal', 'Lid', lin(F.wal).multiplyScalar(1.15), .032);
  FU.Garn ??= fu(); FU.Garn.an.value = F.schal[0] !== FARBEN.schal[0] ? 1 : 0; FU.Garn.z.value.copy(lin(F.schal[0])); FU.Garn.r.value = .50; if (logoM) logoM.color.copy(F.logo === FARBEN.logo ? logoM.userData.farbe : lin(F.logo));
  const st = F.muster + F.schal; if (webM && st !== webStand) { clearTimeout(webTakt); webTakt = setTimeout(() => { webStand = st; const org = st === FARBEN.muster + FARBEN.schal, alt = webM.map; webM.map = org ? webOrg : webe(); if (alt !== webOrg) alt.dispose() }, 60) } }
function lichtnetz(m) { m.onBeforeCompile = s => { s.uniforms.kT = kaus.t; s.uniforms.kS = kaus.stark; s.uniforms.kF = kaus.farbe; faerbe(s, m);
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 kP;').replace('#include <project_vertex>', '#include <project_vertex>\nkP=(modelMatrix*vec4(transformed,1.)).xyz;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec3 kP;uniform float kT,kS;uniform vec3 kF;
float netz(vec2 p,float t){vec2 i=p;float c=1.;for(int n=0;n<4;n++){float u=t*(1.-3.5/float(n+1));i=p+vec2(cos(u-i.x)+sin(u+i.y),sin(u-i.y)+cos(u+i.x));c+=1./length(vec2(p.x/(sin(i.x+u)/.006),p.y/(cos(i.y+u)/.006)));}c=1.17-pow(c/4.,1.4);return pow(abs(c),8.);}`)
  .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
{vec3 kN=inverseTransformDirection(normal,viewMatrix);float k=netz(mod(kP.xz*1.9+kP.y*.7+vec2(0.,kT*.25),6.2831853)-250.,kT*.42+23.);
 reflectedLight.directDiffuse+=(diffuseColor.rgb*.9+.035)*kF*min(k,1.6)*kS*1.5*smoothstep(-.15,.75,kN.y);}`) }; m.customProgramCacheKey = () => 'netz' + (FM[m.name] === 'haut' ? 'haut' : FM[m.name] ? 'farbe' : '') }

/* ---------- Modell ---------- */
const E = {
  Neutral: {},
  Froh: { lu: -28, ll: 30, bz: .09, br: 8, jaw: 7, k: { Unterlid_Bogen: 1, Iris_Gross: .4, Pupille_Gross: .35, Braue_Bogen: .7, Augen_Gross: .35, Glanz_Gross: .35 } },
  Traurig: { lu: -11, lt: 13, br: 27, bz: .06, ex: -4, head: 4, puls: 1, k: { Mundwinkel_Runter: .5, Augen_Gross: .55, Iris_Gross: .9, Pupille_Gross: .5, Iris_Dunkel: .8, Glanz_Gross: .72, Braue_Bogen: -.3 } },
  'Wütend': { lu: 11, lt: -18, br: -30, bz: -.08, ll: -10, head: 3, k: { Iris_Klein: .55, Pupille_Klein: .8, Iris_Hell: 1, Glanz_Klein: 1, Mundwinkel_Runter: .4, Mund_Zu: .35, Braue_Bogen: -.6 } },
  'Überrascht': { lu: -26, ll: 16, bz: .135, br: 6, jaw: 17, k: { Augen_Gross: 1, Iris_Klein: 1, Pupille_Klein: .5, Iris_Hell: .8, Glanz_Klein: .75, Braue_Bogen: 1 } },
  'Müde': { lu: 31, ll: -5, bz: -.03, br: 14, ex: 8, ba: .012, head: 6, k: { Mund_Zu: .5, Iris_Dunkel: .5, Glanz_Klein: .4, Braue_Bogen: -.6 } },
  Zwinkern: { lu: -16, ll: 16, bz: .06, br: 4, ba: -.07, bra: -8, jaw: 4, wink: 1, k: { Unterlid_Bogen: .7, Pupille_Gross: .3, Glanz_Gross: .3, Braue_Bogen: .6 } },
};
// Bewegung: Clip, Strömungstempo, wie stark der Schal nach hinten gezogen wird
const B_ = { Ruhe: ['Ruhe', .45, .18], Schwimmen: ['Schwimmen', 3.6, .55], Sprechen: ['Sprechen', .45, .18], 'Maul auf/zu': ['Maul_Auf_Zu', .45, .18], 'Schütteln': ['Schuetteln', .7, .22] };
const cur = { lu: 0, ll: 0, lt: 0, br: 0, bz: 0, ex: 0, jaw: 0, head: 0, wink: 0, ba: 0, bra: 0, puls: 0 }, KN = ['Laecheln', 'Mundwinkel_Runter', 'Pupille_Gross', 'Pupille_Klein', 'Mund_Zu', 'Barten_Schwingen', 'Augen_Gross', 'Iris_Gross', 'Iris_Klein', 'Iris_Hell', 'Iris_Dunkel', 'Glanz_Gross', 'Glanz_Klein', 'Unterlid_Bogen', 'Braue_Bogen'], ck = Object.fromEntries(KN.map(k => [k, 0]));
const g = await new Promise((ok, nein) => new GLTFLoader().parse(Uint8Array.from(atob(glb), c => c.charCodeAt(0)).buffer, '', ok, nein));
const w = g.scene, B = {}, act = {}; let M = [], jetzt = null; const halter = new T.Group(); halter.position.copy(Z0); w.position.copy(Z0).negate(); halter.add(w); sc.add(halter);
w.traverse(o => {
  if (o.isMesh) { const m = o.material; o.castShadow = o.receiveShadow = true; o.frustumCulled = false; if (m.sheen) m.sheen *= .35;
    if (/^(Cap|Aufnaeher)/.test(o.name)) stuecke.muetze.push(o); else if (/^(Schal|Fransen)/.test(o.name)) stuecke.schal.push(o); if (FM[m.name] === 'haut' && !hautM.includes(m)) { hautM.push(m); m.userData.map = m.map }
    if (m.name === 'Barten') o.receiveShadow = false;
    if (m.name === 'Auge') { m.roughness = .02; m.metalness = 0; m.clearcoat = 1; m.clearcoatRoughness = 0; m.specularIntensity = 1; m.ior = 2.2; o.receiveShadow = false; if (!augenMat.includes(m)) { augenMat.push(m); m.onBeforeCompile = s => faerbe(s, m); m.customProgramCacheKey = () => 'auge' } }
    if (m.name === 'Schal_Wolle') { webM = m; webOrg = m.map; m.map.anisotropy = 8 } if (m.name === 'Patch_Plastik') { logoM = m; m.userData.farbe ??= m.color.clone() }
    if (m.name === 'Braue') { m.roughness = 1; m.sheen = 0; m.specularIntensity = .05 }
    if (!/Auge|Augenglanz|Maul_Innen/.test(m.name) && !m.userData.netz) { m.userData.netz = 1; lichtnetz(m) }
    if (o.morphTargetDictionary) M.push(o) }
  if (o.isBone) B[o.name.replace(/[.]/g, '')] = o });
for (const n in B) { const b = B[n]; b.userData = { q: b.quaternion.clone(), p: b.position.clone() } }
const mixer = new T.AnimationMixer(w); for (const a of g.animations) { a.tracks = a.tracks.filter(t => !/Scarf|Lid|Eye/.test(t.name)); act[a.name] = mixer.clipAction(a) }
w.updateMatrixWorld(true);
const body = Object.values(B).filter(b => !/Scarf_[AB]/.test(b.name)).map(b => ({ b, q: b.quaternion.clone(), p: b.position.clone() })); M = M.map(m => ({ m, a: [...m.morphTargetInfluences] }));
const q = new T.Quaternion(), e = new T.Euler(), v = new T.Vector3(), Y = new T.Vector3(0, 1, 0), dreh = (n, x, y = 0, z = 0) => B[n].quaternion.multiply(q.setFromEuler(e.set(x * R, y * R, z * R, 'ZYX')));
function spiele(n) { const a = act[B_[n]?.[0]]; if (!a || jetzt === a) return; a.reset().fadeIn(.45).play(); jetzt?.fadeOut(.45); jetzt = a }

/* ---------- Schal: treibt träge in der Strömung, Körper und Flosse sind Hindernisse ---------- */
const chains = ['A', 'B'].map((s, ci) => { const j = koll.zipfel[s].map((_, i) => B['Scarf_' + s + '_' + (i + 1)]), n = j.length, L = j.map((b, i) => j[i + 1] ? j[i + 1].position.length() : .19), arc = [0]; L.forEach(l => arc.push(arc.at(-1) + l)); const V = m => Array.from({ length: m }, () => new T.Vector3());
  return { ci, j, n, L, arc, ges: arc[n], t: L.map((l, i) => (arc[i] + l / 2) / arc[n]), D: null, r: V(n), d: V(n), z: null, h: V(n), P: V(n + 1), Q: V(n + 1), C: V(n + 1), S: V(n + 1), wurz: new T.Vector3(), k: 0, kw: 0, v: new T.Vector3(), o: null, s: koll.zipfel[s].map(a => new T.Vector3(...a)) } });
// Welle: Ausschlag und Wellenzahl ruhig -> schnell. Langsam schwebt der Schal in einer S-Kurve, schnelles Schwimmen zieht ihn lang
const WE = [{ a0: .60, a1: .14, k0: 1, k1: .60, ph: 0, zur: new T.Vector3(0, .05, -1).normalize() }, { a0: .30, a1: .10, k0: .55, k1: .40, ph: 2, zur: new T.Vector3(.06, -.55, -1).normalize() }], X_ = new T.Vector3(), HO = new T.Vector3(), RB = new T.Matrix4().set(...koll.rumpf.flat()), RBi = RB.clone().invert();
const KM = [B.Body, ...koll.flosse.map(f => B[f.bone.replace('.', '')])], KI = KM.map(() => new T.Matrix4());
const bil = (G, u, w_) => { u = klemm(u, 0, G.length - 1.001); w_ = klemm(w_, 0, G[0].length - 1.001); const i = u | 0, j = w_ | 0, a = u - i, b = w_ - j; return (G[i][j] * (1 - a) + G[i + 1][j] * a) * (1 - b) + (G[i][j + 1] * (1 - a) + G[i + 1][j + 1] * a) * b };
const h1 = new T.Vector3(), h2 = new T.Vector3(), h3 = new T.Vector3(), o3 = new T.Vector3();
const richt = (m, x) => { const l = x.length(); return l ? x.transformDirection(m).multiplyScalar(l) : x };
function stoss(p, aus) { aus.set(0, 0, 0); const rand = .085; h1.copy(p).applyMatrix4(KI[0]).applyMatrix4(RB); const K = koll.koerper, x = bil(K.x, (h1.y - K.y0) / .1, (h1.z - K.z0) / .1) + rand - .02;
  if (h1.x < x) aus.add(richt(KM[0].matrixWorld, richt(RBi, h2.set(x - h1.x, 0, 0))));
  koll.flosse.forEach((f, i) => { h1.copy(p).add(aus).applyMatrix4(KI[i + 1]); if (h1.y < -.1 || h1.y > .95) return; const h = bil(f.n, (h1.y - f.a0) / .1, (h1.x - f.c0) / .1) + rand, n = h1.z * f.oben; if (n < h && n > h - .6) aus.add(richt(KM[i + 1].matrixWorld, h2.set(0, 0, (h - n) * f.oben))) });
  return aus }
const dq = new T.Quaternion(), dh = new T.Quaternion(), hAlt = new T.Quaternion(); let welle = 0, fluss = .18, stups = 0; const zurW = new T.Vector3(), lotV = new T.Vector3(), dirB = new T.Vector3(), pB = new T.Vector3(), rq = new T.Quaternion(), pq = new T.Quaternion(), wq = new T.Quaternion(), su = new T.Vector3(), tg = new T.Vector3(), best = new T.Vector3(); let rA = null;
const punkte = (c, d, P) => { P[0].copy(c.wurz); for (let i = 0; i < c.n; i++) P[i + 1].copy(P[i]).addScaledVector(d[i], c.L[i]) };
/* Abstand des oberen Zipfels ueber dem unteren, quer zur Laufrichtung des unteren (Richtung in lotV) */
function luecke(p, b, P, bogen) { let i = 0; while (i < b.n - 1 && bogen >= b.arc[i + 1]) i++; const u = Math.min((bogen - b.arc[i]) / b.L[i], 1); pB.copy(P[i]).lerp(P[i + 1], u); dirB.copy(P[i + 1]).sub(P[i]).normalize(); lotV.crossVectors(X_, dirB).normalize(); return v.copy(p).sub(pB).dot(lotV) }
function ruheRichtung(c, K, r) { K.getWorldQuaternion(pq); c.wurz.copy(c.j[0].position).applyMatrix4(K.matrixWorld); for (let i = 0; i < c.n; i++) { pq.multiply(c.j[i].userData.q); r[i].copy(Y).applyQuaternion(pq) } }
function schal(h) {
  X_.set(1, 0, 0).applyQuaternion(halter.quaternion); HO.set(0, 1, 0).applyQuaternion(halter.quaternion); KM.forEach((b, i) => KI[i].copy(b.matrixWorld).invert());
  /* Koerperdrehung mitnehmen, sonst hinkt der Schal beim Lenken in die Haut */
  dq.copy(halter.quaternion).multiply(hAlt.invert()); hAlt.copy(halter.quaternion); dh.identity().slerp(dq, .7); for (const c of chains) { c.D?.forEach(x => x.applyQuaternion(dh)); c.z?.forEach(x => x.applyQuaternion(dq)) }
  const f = fluss, zug = .10 + .60 * f, K = chains[0].j[0].parent; welle = (welle + h * (.25 + .31 * f) * Math.PI * 2) % (Math.PI * 2000);
  for (const c of [chains[1], chains[0]]) { ruheRichtung(c, K, c.r); if (!rA) { const [a, b] = chains; ruheRichtung(b, K, b.r); ruheRichtung(a, K, a.r); punkte(a, a.r, a.P); punkte(b, b.r, b.P); rA = a.P.map((p, j) => j ? luecke(p, b, b.P, a.arc[j]) : 0); ruheRichtung(c, K, c.r) }
    const w = WE[c.ci], ps = K.getWorldPosition(new T.Vector3()); if (c.o) c.v.lerp(v.copy(ps).sub(c.o).divideScalar(h), 1 - Math.exp(-h * 2)); c.o = ps; if (stups) c.k = 1; c.k *= Math.exp(-h / .9); c.kw += (c.k - c.kw) * (1 - Math.exp(-h * 7));
    const neu = !c.D; if (neu) c.D = c.r.map(x => x.clone()); zurW.copy(w.zur).applyQuaternion(halter.quaternion); const am = (w.a0 + (w.a1 - w.a0) * f) * (1 + .5 * c.kw), ka = (w.k0 + (w.k1 - w.k0) * f) * Math.PI * 2;
    for (let j = 0; j < c.n; j++) { const t = c.t[j], D = c.D[j]; tg.copy(c.r[j]).lerp(zurW, Math.min(1, zug * (.4 + .7 * t))).addScaledVector(c.v, -(.05 + .10 * t)).addScaledVector(HO, c.kw * (.2 + .5 * t) * (c.ci ? .5 : 1)).normalize();
      if (neu) D.copy(tg); D.lerp(tg, 1 - Math.exp(-h * (2.4 - 1.2 * t))).normalize(); const an = c.r[j].angleTo(D); if (an > .9) D.lerp(c.r[j], 1 - .9 / an).normalize();
      const e_ = glatt(0, .45, t) * (.75 + .35 * t) * am, p = welle - ka * t + w.ph; c.d[j].copy(c.r[j]).lerp(D, .25 + .75 * glatt(0, .45, t)).normalize().applyAxisAngle(X_, e_ * Math.sin(p)).applyAxisAngle(HO, .28 * e_ * Math.sin(p + 1.1)) }
    /* Kollision: der Schub verteilt sich weich auf viele Glieder, was dahinter haengt, geht mit. So entsteht kein Knick */
    const W = c.ci ? 3 : 4.5, lang = c.ci ? 5 : 8;
    for (let it = 0; it < 7; it++) { punkte(c, c.d, c.P); K.getWorldQuaternion(pq); let mx = 0;
      for (let j = 1; j <= c.n; j++) { const b = c.j[j - 1], C = c.C[j].set(0, 0, 0), g = glatt(0, .22, c.arc[j] / c.ges); rq.copy(pq).multiply(b.userData.q); pq.setFromUnitVectors(v.copy(Y).applyQuaternion(rq), c.d[j - 1]).multiply(rq); c.S[j].copy(c.s[j - 1]).applyQuaternion(pq);
        for (const s of [0, 1, -1]) { stoss(h3.copy(c.P[j]).addScaledVector(c.S[j], s), o3).multiplyScalar(g); if (o3.lengthSq() > C.lengthSq()) C.copy(o3) }
        if (!c.ci) { const B_u = chains[1], fe = (rA[j] - luecke(c.P[j], B_u, B_u.P, c.arc[j])) * glatt(0, .1, c.arc[j] / c.ges) * (1 - glatt(B_u.ges, B_u.ges + .35, c.arc[j])); if (fe > 0) C.addScaledVector(lotV, fe) }
        mx = Math.max(mx, C.length()) }
      if (mx < .002 || it === 6) break;
      c.Q[0].copy(c.P[0]); for (let j = 1; j <= c.n; j++) { su.set(0, 0, 0); let hm = 0; for (let k = 1; k <= c.n; k++) { const m = c.C[k].lengthSq(); if (!m) continue; const x = Math.min(Math.abs(j - k) / (j > k ? lang : W), 1), y = Math.cos(x * Math.PI / 2) ** 2; su.addScaledVector(c.C[k], m * y); hm = Math.max(hm, y * Math.sqrt(m)) } c.Q[j].copy(c.P[j]).addScaledVector(su, 1.1 * hm / Math.max(su.length(), 1e-9)) }
      for (let i = 0; i < c.n; i++) c.d[i].copy(c.Q[i + 1]).sub(c.Q[i]).normalize();
      for (let r = 0; r < 2; r++) { c.h[0].copy(c.d[0]).multiplyScalar(2).add(c.d[1]).normalize(); for (let i = 1; i < c.n; i++) c.h[i].copy(c.d[i - 1]).addScaledVector(c.d[i], 2).add(c.d[Math.min(i + 1, c.n - 1)]).normalize(); for (let i = 0; i < c.n; i++) c.d[i].copy(c.h[i]) } }
    const z = c.z ??= c.d.map(x => x.clone()); K.getWorldQuaternion(pq);
    for (let i = 0; i < c.n; i++) { z[i].lerp(c.d[i], 1 - Math.exp(-h * 14)).normalize(); const b = c.j[i]; rq.copy(pq).multiply(b.userData.q); wq.setFromUnitVectors(v.copy(Y).applyQuaternion(rq), z[i]).multiply(rq); b.quaternion.copy(pq).invert().multiply(wq); pq.copy(wq) }
    punkte(c, z, c.P) }
  stups = 0 }

/* ---------- Kamera: weich nachlaufend, beim Heranzoomen wandert der Blick zum Gesicht ---------- */
const ist = { ...S.kamera }, ziel = new T.Vector3(); let zeigen = false;
function kamera(dt) { const k = 1 - Math.exp(-dt * 5.5), z = S.kamera; for (const n of ['winkel', 'hoehe', 'abstand']) ist[n] += (z[n] - ist[n]) * k;
  const breit = Math.max(1, 1.25 / cam.aspect), nah = 1 - glatt(4.5, 10.5, ist.abstand); ziel.copy(Z0).lerp(v.copy(GES).setX(GES.x * klemm(Math.sin(ist.winkel * R) * 1.6, -1, 1)), nah);
  const d = ist.abstand * breit; cam.position.set(Math.sin(ist.winkel * R) * Math.cos(ist.hoehe * R), Math.sin(ist.hoehe * R), Math.cos(ist.winkel * R) * Math.cos(ist.hoehe * R)).multiplyScalar(d).add(ziel); cam.lookAt(ziel) }
const finger = new Map(); let griff = -1, kneif = 0; const horcher = {}, melde = (n, x) => (horcher[n] || []).forEach(f => f(x));
cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', ev => { cv.setPointerCapture(ev.pointerId); finger.set(ev.pointerId, [ev.clientX, ev.clientY]); griff = -1;
  if (zeigen) { const b = cv.getBoundingClientRect(); let mn = 30; quellen.forEach((q_, i) => { v.copy(q_.h.position).project(cam); const d = Math.hypot((v.x * .5 + .5) * b.width + b.left - ev.clientX, (.5 - v.y * .5) * b.height + b.top - ev.clientY); if (v.z < 1 && d < mn) { mn = d; griff = i } }) } });
cv.addEventListener('pointermove', ev => { const a = finger.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; finger.set(ev.pointerId, [ev.clientX, ev.clientY]);
  if (finger.size > 1) { const [p, r] = [...finger.values()], d = Math.hypot(p[0] - r[0], p[1] - r[1]); if (kneif) zoom(kneif / d); kneif = d; return }
  if (griff >= 0) { const l = S.lichter[griff], vorn = Math.cos((l.winkel - ist.winkel) * R) > 0 ? 1 : -1; l.winkel = ((l.winkel + dx * .35 * vorn + 540) % 360) - 180; l.hoehe = klemm(l.hoehe - dy * .3, -80, 88); setzeWelt(); melde('licht', griff); return }
  S.kamera.winkel -= dx * .32; S.kamera.hoehe = klemm(S.kamera.hoehe + dy * .25, -60, 80); melde('kamera') });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, ev => { finger.delete(ev.pointerId); kneif = 0; if (griff >= 0) melde('fertig'); griff = -1 });
const zoom = f => { S.kamera.abstand = klemm(S.kamera.abstand * f, 3.2, 22); melde('kamera') };
cv.addEventListener('wheel', ev => { ev.preventDefault(); zoom(Math.exp(klemm(ev.deltaY, -120, 120) * .0016)) }, { passive: false });
let fest = 0; function groesse() { if (fest) return; const b = cv.parentElement.getBoundingClientRect(); if (!b.width || !b.height) return; rd.setPixelRatio(Math.min(devicePixelRatio, 2)); rd.setSize(b.width, b.height, false); cam.aspect = b.width / b.height; cam.updateProjectionMatrix() }
const waechter = new ResizeObserver(groesse); waechter.observe(cv.parentElement); groesse();

/* ---------- Stimme: Lautstärke -> Mund. Quelle ist eine Datei oder das Mikrofon ---------- */
const stimme = { art: null, pegel: 0, mund: 0, el: null, kurve: null, rate: 60, name: '', strom: null }; let ac = null, an = null, band = null, ton = null, elQ = null, mikQ = null, spitze = .06, boden = .004; const puffer = new Float32Array(1024);
function klang() { if (!ac) { ac = new (window.AudioContext || webkitAudioContext)({ latencyHint: 'interactive' }); an = ac.createAnalyser(); an.fftSize = 1024; band = ac.createBiquadFilter(); band.type = 'bandpass'; band.frequency.value = 700; band.Q.value = .35; band.connect(an); ton = ac.createMediaStreamDestination() } ac.resume(); return ac }
function huelle(pcm, sr, fps = 60) {           // Lautstärkekurve 0..1, auf die lauten Stellen der Aufnahme normiert
  const n = Math.ceil(pcm.length / sr * fps), o = new Float32Array(n), W = Math.round(sr * .022); let tief = 0; const a = 1 - Math.exp(-2 * Math.PI * 110 / sr);
  const hp = new Float32Array(pcm.length); for (let i = 0; i < pcm.length; i++) { tief += (pcm[i] - tief) * a; hp[i] = pcm[i] - tief }
  for (let i = 0; i < n; i++) { const c = Math.round(i / fps * sr); let s = 0, z = 0; for (let j = Math.max(0, c - W); j < Math.min(hp.length, c + W); j++) { s += hp[j] * hp[j]; z++ } o[i] = Math.sqrt(s / Math.max(z, 1)) }
  const st = [...o].sort((x, y) => x - y), hoch = Math.max(st[Math.floor(n * .96)] || 0, .004), nied = Math.min(st[Math.floor(n * .08)] || 0, hoch * .25); return o.map(x => klemm((x - nied) / (hoch - nied), 0, 1)) }
async function datei(f) { klang(); stopp(); const buf = await ac.decodeAudioData(await f.arrayBuffer()); let m = buf.getChannelData(0); if (buf.numberOfChannels > 1) { const r = buf.getChannelData(1); m = m.map((x, i) => (x + r[i]) / 2) }
  stimme.kurve = huelle(m, buf.sampleRate); stimme.name = f.name; if (stimme.el) { stimme.el.pause(); URL.revokeObjectURL(stimme.el.src); elQ.disconnect() }
  const el = stimme.el = new Audio(URL.createObjectURL(f)); elQ = ac.createMediaElementSource(el); elQ.connect(ac.destination); elQ.connect(ton); for (const n of ['play', 'pause', 'ended', 'timeupdate', 'loadedmetadata']) el.addEventListener(n, () => melde('stimme')); stimme.dauer = buf.duration; melde('stimme'); return stimme }
async function abspielen() { if (!stimme.el) return; klang(); mikAus(); stimme.art = 'datei'; await stimme.el.play(); melde('stimme') }
async function mikAn() { stopp(); const s = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: false } }); klang(); stimme.strom = s; mikQ = ac.createMediaStreamSource(s); mikQ.connect(band); mikQ.connect(ton); spitze = .06; boden = .004; stimme.art = 'mikrofon'; melde('stimme') }
function mikAus() { if (!stimme.strom) return; stimme.strom.getTracks().forEach(t => t.stop()); mikQ.disconnect(); stimme.strom = null; stimme.art = null; melde('stimme') }
function stopp() { mikAus(); stimme.el?.pause(); stimme.art = null; melde('stimme') }
const lenk = { x: 0, y: 0, ix: 0, iy: 0 }, blick = { x: 0, y: 0, ix: 0, iy: 0 };
let hand = 0, handWeich = 0, aktiv = 0;
function hoere(dt) { let z = 0; const st = S.stimme;
  if (stimme.art === 'datei' && stimme.el && !stimme.el.paused) { const p = stimme.el.currentTime * 60, i = p | 0; z = (stimme.kurve[i] ?? 0) * (1 - p + i) + (stimme.kurve[i + 1] ?? 0) * (p - i) }
  else if (stimme.art === 'text') z = klemm(stimme.text?.() || 0, 0, 1);
  else if (stimme.art === 'mikrofon') { an.getFloatTimeDomainData(puffer); let s = 0; for (const x of puffer) s += x * x; const r = Math.sqrt(s / puffer.length);
    boden += (r - boden) * (r < boden ? 1 - Math.exp(-dt * 6) : 1 - Math.exp(-dt * .15)); spitze = Math.max(r, spitze * Math.exp(-dt * .12), boden * 5, .012); z = klemm((r - boden * 1.6) / (spitze - boden * 1.6), 0, 1) }
  z = z < st.schwelle ? 0 : Math.pow((z - st.schwelle) / (1 - st.schwelle), .75); stimme.pegel = z;
  const auf = 1 - Math.exp(-dt / (.012 + .05 * st.weich)), zu = 1 - Math.exp(-dt / (.035 + .16 * st.weich)); stimme.mund += (z - stimme.mund) * (z > stimme.mund ? auf : zu);
  const laeuft = stimme.art === 'mikrofon' || stimme.art === 'text' || (stimme.art === 'datei' && !stimme.el.paused); aktiv += ((laeuft ? 1 : 0) - aktiv) * (1 - Math.exp(-dt * 4)); handWeich += (hand - handWeich) * (1 - Math.exp(-dt * 12)) }

/* ---------- Bildschleife ---------- */
let last = performance.now(), blink = 2, acc = 0, tempo = .45, einmal = null;
/* Brauen schmiegen sich an das Hautrelief: Lage und Drehung kommen vom Ausdruck, Neigung und Abstand von der Haut */
const bP = [], bN = new T.Matrix3(), rot = new T.Matrix4(), rot2 = new T.Matrix4();
function braue(s, b, br, lx, lz, wy) { const K = koll.braue[s], c = Math.cos(wy), sn = Math.sin(wy), bo = klemm(ck.Braue_Bogen, -1, 1), gr = klemm(ck.Augen_Gross, 0, 1), H = (G, x, z) => bil(G, (x - K.g0) / K.h, (z - K.g0) / K.h), hoehe = (x, z) => H(K.ruhe, x, z) * (1 - gr) + H(K.gross, x, z) * gr, n = K.p.length;
  bN.set(0, 0, 0, 0, 0, 0, 0, 0, 0); const a = bN.elements, r = h1.set(0, 0, 0); for (let i = 0; i < n; i++) { const p = K.p[i], k = K.k[i], x0 = p[0] + k[0] * bo, y = p[1] + k[1] * bo, z0 = p[2] + k[2] * bo, x = x0 * c + z0 * sn, z = -x0 * sn + z0 * c, d = hoehe(x + lx, z + lz) + .02 - y; bP[i] = [x, y, z]; a[0]++; a[1] += x; a[2] += z; a[4] += x * x; a[5] += x * z; a[8] += z * z; r.x += d; r.y += x * d; r.z += z * d }
  a[3] = a[1]; a[6] = a[2]; a[7] = a[5]; r.applyMatrix3(bN.invert()); const tz = klemm(Math.atan(r.y), -.45, .45), tx = klemm(-Math.atan(r.z), -.45, .45); rot.makeRotationX(tx).multiply(rot2.makeRotationZ(tz)); let hy = -9; for (const p of bP) { h2.set(...p).applyMatrix4(rot); hy = Math.max(hy, hoehe(h2.x + lx, h2.z + lz) + .02 - h2.y) }
  rot.multiply(rot2.makeRotationY(wy)); b.quaternion.copy(br.q).multiply(wq.setFromRotationMatrix(rot)); b.position.copy(br.p).add(h2.set(lx, hy, lz).applyQuaternion(br.q)) }
/* Flossen und Schwanz verstärken den Ausdruck. Werte und gemessener Bewegungsraum stehen in koll.haltung: je höher die Flosse, desto weniger darf sie nach vorn */
const HD = koll.haltung, HN = { Froh: 'Froh', Traurig: 'Traurig', 'Wütend': 'Wuetend', 'Überrascht': 'Ueberrascht', 'Müde': 'Muede', Zwinkern: 'Zwinkern' }, HK = ['fu', 'fz', 'fy', 'f2', 'fv', 'fs', 't1', 't2', 't3', 'tz', 'sf', 'ss'], hal = Object.fromEntries([...HK, 'l0', 'l1', 'l2', 'l3', 'wl', 'wr', 'hz', 'an'].map(n => [n, 0]));
const ip = (x, X, Y_) => { x = klemm(x, X[0], X.at(-1)); let i = 1; while (x > X[i]) i++; return Y_[i - 1] + (Y_[i] - Y_[i - 1]) * (x - X[i - 1]) / (X[i] - X[i - 1]) }, hE = new T.Euler(), hq = new T.Quaternion(); let hw = 0;
const winkel = n => { hE.setFromQuaternion(hq.copy(B[n].userData.q).invert().multiply(B[n].quaternion), 'ZYX'); B[n].quaternion.copy(B[n].userData.q); return [hE.x / R, hE.y / R, hE.z / R] };
function haltung(lang, mi) { const g = klemm(S.flossen, 0, 1), k = 1 - Math.exp(-lang * 3.6), z = Object.fromEntries(Object.keys(hal).map(n => [n, 0])); let top = 0; z.hz = hal.hz;
  for (const [em, a] of mi) { const F = HD.H[HN[em]]; if (!F) continue; const b = a * g; for (const n of HK) z[n] += (F[n] || 0) * b; for (let i = 0; i < 4; i++) z['l' + i] += (F.fl?.[i] || 0) * b; if (F.w) { const w_ = F.w[0] * b * ruhig; z.wl += w_; if (!F.w[2]) z.wr += w_; z.an += b; if (a > top) { top = a; z.hz = F.w[1] } } } for (const n in hal) hal[n] += (z[n] - hal[n]) * k; hw += lang * hal.hz * 2 * Math.PI; const d = 1 - .5 * hal.an;
  for (const [s, m] of [['L', 1], ['R', -1]]) { const l = s === 'L' ? 1 : 0, u = winkel('Flipper_1' + s), u2 = winkel('Flipper_2' + s), w_ = l ? hal.wl : hal.wr, x = klemm(u[0] * d + hal.fu + l * hal.l0 + w_ * Math.sin(hw), HD.hoch, HD.tief), zz = klemm(u[2] * m * d + hal.fz + l * hal.l1, x > 12 ? -20 : -28, ip(x, HD.gx, HD.gz) - 2.5 * GE.an);
    dreh('Flipper_1' + s, x, u[1] * d + hal.fy * m, zz * m); dreh('Flipper_2' + s, u2[0] * d + hal.f2 + l * hal.l2 + w_ * Math.sin(hw - .9), 0, (hal.fv + l * hal.l3) * m); B['Flipper_1' + s].scale.setScalar(1 + hal.fs);
    dreh('Fluke' + s, hal.sf); B['Fluke' + s].scale.setScalar(1 + hal.ss) }
  for (const i of [1, 2, 3]) { const n = 'Tail_' + i, u = winkel(n); dreh(n, u[0] + hal['t' + i], u[1], u[2] + hal.tz) } }
/* Webcam: Signale aus wal_gesicht.js. Der Kopf der Person ist eine kleine Abweichung von der eingestellten Ansicht, gefedert statt direkt übernommen */
const GE = { ziel: null, an: 0, w: {} }, fd = {}, gR = new T.Vector3(), gO = new T.Vector3(), gV = new T.Vector3(), gq = new T.Quaternion(), gD = new T.Vector3();
const feder = (n, ziel_, tau, dt) => { const f = fd[n] ??= { x: 0, v: 0 }, o = 2 / tau, a = o * dt, e_ = 1 / (1 + a + .48 * a * a + .235 * a * a * a), d = f.x - ziel_, h = (f.v + o * d) * dt; f.v = (f.v - o * h) * e_; return f.x = ziel_ + (d + h) * e_ };   // kritisch gedämpft: kein Ruck, kein Überschwingen
const sanft = (x, m) => m * Math.tanh(x / m), tot = (x, d) => Math.sign(x) * Math.max(0, Math.abs(x) - d);
function folgeGesicht(dt) { const z = GE.ziel, st = S.gesicht, a = st.staerke * 2, tr = st.traegheit, tau = .025 + .75 * Math.pow(tr, 1.6), kp = 1 + .35 * tr; GE.an = klemm(feder('an', z ? 1 : 0, .5, dt), 0, 1); const q_ = z || {}, g_ = n => q_[n] || 0; if (GE.an < .001 && !z) { GE.an = 0; for (const n in fd) fd[n].x = fd[n].v = 0; for (const n in GE.w) GE.w[n] = 0; return }
  GE.gier = feder('gier', sanft(g_('gier') * .32 * a, 22), tau * kp, dt) * GE.an; GE.nick = feder('nick', sanft(g_('nick') * .28 * a, 12), tau * kp, dt) * GE.an; GE.roll = feder('roll', sanft(g_('roll') * .3 * a, 10), tau * kp, dt) * GE.an;
  GE.kz = feder('kz', sanft(g_('gier') * .22 * a, 8), tau * .75, dt) * GE.an; GE.kx = feder('kx', sanft(g_('nick') * .22 * a, 6), tau * .75, dt) * GE.an;
  GE.x = feder('x', sanft(g_('x') * .022 * a, .5), tau * kp, dt) * GE.an; GE.y = feder('y', sanft(g_('y') * .022 * a, .35), tau * kp, dt) * GE.an; GE.z = feder('z', sanft(g_('z') * .02 * a, .6), tau * kp, dt) * GE.an;
  GE.bx = feder('bx', klemm(tot(g_('gier') + g_('bx') * 35, 6), -48, 48), .04 + .16 * tr, dt); GE.by = feder('by', klemm(tot(g_('nick') + g_('by') * 22, 7), -30, 30), .04 + .16 * tr, dt);
  for (const n of ['lidL', 'lidR']) GE[n] = feder(n, g_(n), .05, dt) * GE.an; GE.mund = feder('mund', g_('mund'), .07, dt) * GE.an; GE.press = feder('press', g_('press'), .15, dt) * GE.an;
  for (const n of ['Froh', 'Überrascht', 'Wütend', 'Traurig']) GE.w[n] = klemm(feder('w' + n, (q_.w?.[n] || 0) * st.mimik, .1 + .36 * tr, dt) * GE.an, 0, 1) }
/* Ausdruck = eingestellte Emotion, anteilig überblendet mit der erkannten Mimik */
function mischung() { if (einmal?.e || !GE.an) return [[einmal?.e || S.emotion, 1]]; const o = Object.entries(GE.w).filter(x => x[1] > .001), s = o.reduce((a, x) => a + x[1], 0); return [[S.emotion, Math.max(0, 1 - s)], ...o.map(([n, x]) => [n, s > 1 ? x / s : x])] }
/* Auge so drehen, dass es zur Kamera (und von dort um den Blick der Person versetzt) schaut */
function blickziel(s) { const b = B['Eye' + s], f = Math.tan(GE.bx * R), h = Math.tan(GE.by * R); b.getWorldPosition(gV); gD.copy(cam.position).sub(gV).normalize().addScaledVector(gR, f).addScaledVector(gO, h).normalize();
  b.parent.getWorldQuaternion(gq).multiply(b.userData.q).invert(); gD.applyQuaternion(gq); const nah = glatt(-.25, .25, gD.y); return { nah, x: klemm(Math.asin(klemm(gD.z, -1, 1)) / R, -13, 13), z: klemm(Math.atan2(-gD.x, Math.max(gD.y, .02)) / R, -22, 22) } }
function schritt(dt, t) {
  const lang = Math.max(0, dt); lauf.value += lang * ruhig; const bw = B_[einmal?.n || S.bewegung] || B_.Ruhe; if (einmal && t > einmal.bis) { einmal = null; spiele(S.bewegung) }
  tempo += (bw[1] - tempo) * (1 - Math.exp(-lang * 1.1)); fluss = 1 - Math.exp(-tempo * S.partikel.tempo / 2.24); PU.weg.value += tempo * S.partikel.tempo * lang * ruhig;
  for (const s of body) { s.b.quaternion.copy(s.q); s.b.position.copy(s.p) } for (const s of M) s.a.forEach((a, i) => s.m.morphTargetInfluences[i] = a);
  mixer.update(lang); for (const s of body) { s.q.copy(s.b.quaternion); s.p.copy(s.b.position) } for (const s of M) s.a = [...s.m.morphTargetInfluences];
  for (const [o, f] of [[lenk, 1.8], [blick, 6]]) { const a = 1 - Math.exp(-lang * f); o.ix += (o.x - o.ix) * a; o.iy += (o.y - o.iy) * a }
  halter.rotation.set(-lenk.iy * 16 * R, lenk.ix * 30 * R, -lenk.ix * 14 * R, 'YXZ'); halter.position.copy(Z0); halter.position.y += Math.sin(lauf.value * .55) * .05; folgeGesicht(lang);
  gR.setFromMatrixColumn(cam.matrixWorld, 0); gO.setFromMatrixColumn(cam.matrixWorld, 1);
  if (GE.an) { halter.quaternion.premultiply(q.setFromAxisAngle(Y, GE.gier * R)).multiply(q.setFromEuler(e.set(-GE.nick * R, 0, -GE.roll * R, 'YXZ'))); halter.position.addScaledVector(gR, GE.x).addScaledVector(gO, GE.y).addScaledVector(v.setFromMatrixColumn(cam.matrixWorld, 2), GE.z) }
  hoere(lang); const st = S.stimme, mund = Math.max(klemm(stimme.mund * st.ausschlag * Math.min(1, aktiv * 1.3), 0, 1.25) * (1 - .4 * GE.an), GE.an ? klemm(GE.mund * st.ausschlag, 0, 1.25) : 0), zuS = aktiv * klemm(1 - mund * 2.2, 0, 1) * .42;
  const mi = mischung(), summe = f => mi.reduce((a, [n, x]) => a + (f(E[n] || {}) || 0) * x, 0), k = 1 - Math.exp(-lang * 8); for (const n in cur) cur[n] += (summe(G => G[n]) - cur[n]) * k; for (const n of KN) ck[n] += (summe(G => G.k?.[n]) - ck[n]) * k;
  haltung(lang, mi);
  blink -= lang; if (blink < -.2) blink = 2.5 + Math.random() * 3.5; const bl = blink < 0 ? Math.sin(-blink / .2 * Math.PI) : 0, mx = (a, b, x) => a + (b - a) * x, zuW = {}, quer = Math.sin(ist.winkel * R), gw = GE.an * klemm(S.gesicht.blick, 0, 1);
  for (const [s, m] of [['L', 1], ['R', -1]]) { let lid = 0; if (GE.an) { const vorn = Math.abs(quer) < .35, li = (m * Math.cos(ist.winkel * R) < 0) === true; lid = vorn ? (li ? GE.lidL : GE.lidR) : m * quer > 0 ? Math.max(GE.lidL, GE.lidR) : Math.min(GE.lidL, GE.lidR) } const ww = klemm(Math.max(bl * (1 - GE.an), lid, s === 'L' ? cur.wink : 0), 0, 1); zuW['Lid_Unten' + s] = ww;
    for (const n of ['Lid_Up', 'Lid_Low', 'Eye']) B[n + s].quaternion.copy(B[n + s].userData.q);
    dreh('Lid_Up' + s, mx(cur.lu, 43, ww), -cur.lt * m * (1 - ww)); dreh('Lid_Low' + s, mx(cur.ll, -14, ww)); { let x = cur.ex - blick.iy * 13, z = blick.ix * 20; if (gw) { const b_ = blickziel(s), a = gw * b_.nah; x = mx(x, b_.x + cur.ex * .3, a); z = mx(z, b_.z, a) } dreh('Eye' + s, x, 0, z) }
    const b = B['Brow' + s], br = b.userData; v.copy(b.position).sub(br.p).applyQuaternion(q.copy(br.q).invert()); braue(s, b, br, v.x, v.z - cur.bz - cur.ba * m - .035 * mund * st.kopf, -(cur.br + cur.bra * m) * m * R) }
  const auf = Math.max(handWeich, 0) * 24, zu = Math.max(-handWeich, 0), kiefer = cur.jaw * (1 - zu) * (1 - Math.max(aktiv * .75, GE.an * .85)) + auf + mund * 21;
  if (zu) B.Jaw.quaternion.slerp(B.Jaw.userData.q, zu); dreh('Jaw', kiefer); dreh('Tongue', -.35 * kiefer); dreh('Head', cur.head - .25 * auf - mund * 5 * st.kopf - klemm(blick.iy * 7 + (GE.an && GE.kx), -7, 7), 0, Math.sin(t * .0011) * 1.5 * aktiv * st.kopf + klemm(blick.ix * 9 + (GE.an && GE.kz), -9, 9));
  for (const s of M) for (const n of KN) { const i = s.m.morphTargetDictionary[n]; if (i !== undefined) s.m.morphTargetInfluences[i] = klemm(s.a[i] + ck[n] * (n === 'Unterlid_Bogen' ? 1 - (zuW[s.m.name.replace(/[._]?([LR])$/, '$1')] || 0) : n === 'Mund_Zu' ? 1 - klemm(mund * 2, 0, 1) : 1) + (n === 'Mund_Zu' ? zu + zuS + (GE.an && GE.press * .6 * klemm(1 - mund * 2.5, 0, 1)) : n === 'Glanz_Gross' ? .28 * cur.puls * Math.sin(t * .0032) : 0), -1, 1) }
  sc.updateMatrixWorld(true); acc = Math.min(acc + lang, .1); while (acc >= 1 / 60) { schal(1 / 60); acc -= 1 / 60 }
}
function male(t) { baueSpiegel(t); maleGrund(); PU.px.value = rd.domElement.height * cam.projectionMatrix.elements[5] * .5; quellen.forEach(q_ => { q_.h.visible = zeigen; q_.k.quaternion.copy(cam.quaternion) }); rd.render(sc, cam) }
// Läuft die Seite verdeckt weiter (Schwebefenster), übernimmt ein Worker den Takt
let takt = null; function hintergrundtakt(an_) { if (!an_) { takt?.terminate(); takt = null; return } if (takt) return; try { takt = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); takt.onmessage = () => { if (document.hidden) bildlauf(performance.now()) } } catch { } }
let aus = false; function schleife(t) { if (aus) return; requestAnimationFrame(schleife); bildlauf(t) }
function bildlauf(t) { const dt = klemm((t - last) / 1000, 0, .1); last = t; schritt(dt, t); kamera(dt); cam.updateMatrixWorld(); male(t); melde('bild', t) }

/* ---------- Schnittstelle ---------- */
const istFarbe = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x);
const api = {
  S, STIMMUNG, FARBWELTEN, MOTIVE, MUSTER: Object.keys(MUSTER), EMOTIONEN: Object.keys(E), BEWEGUNGEN: Object.keys(B_), stimme, intern: { T, rd, sc, cam, B, M, chains, E, quellen, stoss, KM, KI, augenMat, bildlauf, GE, halter, ck, cur, hal },
  auf: (n, f) => (horcher[n] ??= []).push(f), neu: setzeWelt,
  stimmung(n, eigene) { const s = eigene || STIMMUNG[n]; if (!s) return; const art = S.hintergrund.art; mische(S, s); if (!eigene) S.hintergrund.art = art; S.stimmung = n; setzeWelt(); melde('alles') },
  farbwelt(n) { if (FARBWELTEN[n]) { S.farben = { ...structuredClone(FARBWELTEN[n]), schatten: S.farben.schatten }; setzeFarben(); melde('alles') } }, faerben(x) { const F = S.farben; for (const k in FARBEN) { const w_ = x?.[k]; if (k === 'schatten' ? Number.isFinite(w_) && w_ >= 0 && w_ <= 1 : k === 'muster' ? Object.hasOwn(MUSTER, w_) : k === 'schal' ? Array.isArray(w_) && w_.length === 4 && w_.every(istFarbe) : istFarbe(w_)) F[k] = structuredClone(w_) } setzeFarben(); melde('alles') },
  emotion(n) { if (E[n]) { S.emotion = n; melde('emotion') } }, bewegung(n) { if (B_[n]) { S.bewegung = n; einmal = null; spiele(n); melde('bewegung') } },
  kurz({ bewegung, emotion, dauer }) { einmal = { n: bewegung, e: emotion, bis: performance.now() + dauer * 1000 }; if (bewegung) spiele(bewegung) },
  lenken(x, y) { lenk.x = klemm(x, -1, 1); lenk.y = klemm(y, -1, 1) }, blick(x, y) { blick.x = klemm(x, -1, 1); blick.y = klemm(y, -1, 1) },
  gesicht(z) { GE.ziel = z },
  mund(x) { hand = klemm(x, -1, 1) }, blinzeln() { blink = 0 }, stups() { stups = 1 }, zoom, datei, abspielen, stopp, mikAn, mikAus,
  kamera(k) { Object.assign(S.kamera, k); melde('kamera') }, lichterZeigen(x) { zeigen = x },
  einstellung() { const s = structuredClone(S); s.kamera = Object.fromEntries(Object.entries(s.kamera).map(([k, x]) => [k, +x.toFixed(2)])); s.lichter.forEach(l => { for (const k of ['winkel', 'hoehe', 'abstand', 'staerke']) l[k] = +l[k].toFixed(2) }); return s },
  anwenden(s) { if (!s || typeof s !== 'object' || !Array.isArray(s.lichter) || s.lichter.length !== 3 || !s.hintergrund) throw Error('Das ist kein Einstellungscode der Wal-Bühne.'); const farb = x => /^#[0-9a-f]{6}$/i.test(x), zahl = Number.isFinite;
    if (![...s.lichter.map(l => l.farbe), s.hintergrund.tief, s.hintergrund.mitte, s.hintergrund.akzent].every(farb) || !s.lichter.every(l => [l.staerke, l.winkel, l.hoehe, l.abstand].every(zahl))) throw Error('Im Einstellungscode sind Farben oder Zahlen ungültig.');
    const { farben, ...rest } = s; mische(S, rest); { const h = S.hintergrund, o = s.hintergrund; if (!MOTIVE.includes(o.motiv)) h.motiv = MOTIV[s.stimmung] || 'Riff'; h.weich = zahl(o.weich) ? klemm(o.weich, 0, 1) : .45; h.tiefe = zahl(o.tiefe) ? klemm(o.tiefe, 0, 2) : 1 } S.tracht = { muetze: s.tracht?.muetze !== false, schal: s.tracht?.schal !== false }; S.flossen = Number.isFinite(S.flossen) ? klemm(S.flossen, 0, 1) : 1; const gs = { staerke: .5, traegheit: .5, blick: 1, mimik: .9, empfindlich: .5 }; if (!S.gesicht || typeof S.gesicht !== 'object') S.gesicht = {}; if (s.gesicht && !('empfindlich' in s.gesicht)) { if (S.gesicht.traegheit === .4) S.gesicht.traegheit = .5; if (S.gesicht.mimik === .8) S.gesicht.mimik = .9 } for (const n in gs) S.gesicht[n] = zahl(S.gesicht[n]) ? klemm(S.gesicht[n], 0, 1) : gs[n]; if (farben) api.faerben(farben); setzeWelt(); if (E[S.emotion]) api.emotion(S.emotion); api.bewegung(B_[S.bewegung] ? S.bewegung : 'Ruhe'); melde('alles') },
  sprechkurve(fps = 24) { if (!stimme.kurve) return null; const o = []; let m = 0; const st = S.stimme; for (let i = 0; i < stimme.kurve.length; i++) { let z = stimme.kurve[i]; z = z < st.schwelle ? 0 : Math.pow((z - st.schwelle) / (1 - st.schwelle), .75); m += (z - m) * (1 - Math.exp(-1 / 60 / (z > m ? .012 + .05 * st.weich : .035 + .16 * st.weich))); o.push(m * st.ausschlag) } const n = Math.floor(o.length / 60 * fps); return { bilder_pro_sekunde: fps, kiefer_grad: Array.from({ length: n }, (_, i) => +(klemm(o[Math.round(i / fps * 60)] || 0, 0, 1.25) * 21).toFixed(2)) } },
  bild(breite = 3840, durchsichtig = false) { const art = S.hintergrund.art, a = cam.aspect; const h = Math.round(breite / a); fest = 1; rd.setPixelRatio(1); rd.setSize(breite, h, false); if (durchsichtig) { S.hintergrund.art = 'transparent'; setzeWelt() } const z = zeigen; zeigen = false; male(performance.now()); const p = new Promise(ok => cv.toBlob(ok, 'image/png')); zeigen = z; S.hintergrund.art = art; setzeWelt(); fest = 0; groesse(); return p },
  hintergrundtakt,
  /* Beim Tierwechsel: alles anhalten und den Grafikspeicher freigeben */
  ende() { aus = true; hintergrundtakt(false); stopp(); if (stimme.el) URL.revokeObjectURL(stimme.el.src); ac?.close(); waechter.disconnect(); for (const n in horcher) delete horcher[n]; rd.dispose(); rd.forceContextLoss() },
  tonspur: () => { klang(); return ton.stream.getAudioTracks()[0] },
};
setzeWelt(); spiele('Ruhe'); requestAnimationFrame(t => { last = t; schleife(t) });
return api;
};
