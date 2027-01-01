/* Gimpel auf Anthurie: Buehne mit Rig, Licht, Lichtfiltern, Hintergruenden, Farben, Stimme und Webcam-Folgen, ohne Bedienoberflaeche.
   Der Koerper hat keine Knochen: eine Raumverformung (biege) dreht den Kopf weich ein, plustert und wabbelt.
   Einbau: const vogel = await VogelBuehne(canvas, {T, GLTFLoader}, {glb: VOGEL_GLB, meta: VOGEL_META});
   Danach: vogel.gefuehl('Freude'), vogel.bewegung('Singen'), vogel.mund(0..1), vogel.anwenden(einstellung), vogel.einstellung() */
window.VogelBuehne = async function (cv, { T, GLTFLoader }, { glb, meta }) {
const R = Math.PI / 180, ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches, zuf = (a, b) => a + Math.random() * (b - a), klemm = (x, a, b) => Math.min(b, Math.max(a, x));
const sst = (a, b, x) => { x = Math.min(1, Math.max(0, (x - a) / (b - a))); return x * x * (3 - 2 * x) }, sq = x => x * x;

/* ---------- Einstellungen: reines JSON, vollstaendig speicherbar ---------- */
const L = (name, farbe, staerke, winkel, hoehe) => ({ name, an: true, farbe, staerke, winkel, hoehe }), Fi = (art, staerke = .7, groesse = 1, weich = .45, wind = .5, drehung = 20) => ({ art, staerke, groesse, weich, wind, drehung });
const STIMMUNG = {
  Blattgrün: { hintergrund: { motiv: 'Weich', tief: '#7f9468', mitte: '#d2dbb6', akzent: '#ededcc', weich: .7, wind: .4 }, filter: Fi('Ohne'), schatten: .5, umgebung: .62, belichtung: 1, spiegelung: 1.5,
    lichter: [L('Hauptlicht', '#fff3e4', 2, -35, 38), L('Aufheller', '#dfe8f0', 1.05, 51, 12), L('Gegenlicht', '#fff6e4', 1.5, 153, 30)] },
  Regenwald: { hintergrund: { motiv: 'Laub', tief: '#0d2a1c', mitte: '#3d6b3a', akzent: '#c9df7c', weich: .55, wind: .6 }, filter: Fi('Blätterdach', .75, 1, .4, .6, 15), schatten: .45, umgebung: .60, belichtung: 1.05, spiegelung: 1.7,
    lichter: [L('Hauptlicht', '#fff2c8', 3.6, -28, 50), L('Aufheller', '#9fd0a8', .9, 60, 5), L('Gegenlicht', '#d9ff9a', 2.6, 160, 38)] },
  Morgentau: { hintergrund: { motiv: 'Lichtpunkte', tief: '#6f9a9a', mitte: '#c4dccb', akzent: '#fff7dc', weich: .45, wind: .3 }, filter: Fi('Lichttupfer', .4, 1.1, .6, .4, 0), schatten: .7, umgebung: .75, belichtung: 1.02, spiegelung: 1.7,
    lichter: [L('Hauptlicht', '#fff0d0', 1.9, -55, 22), L('Aufheller', '#cfe8ee', 1.2, 40, 15), L('Gegenlicht', '#ffe9b8', 2.6, 145, 20)] },
  'Goldene Stunde': { hintergrund: { motiv: 'Lichtpunkte', tief: '#6b3d22', mitte: '#d98f45', akzent: '#ffe2a0', weich: .4, wind: .35 }, filter: Fi('Palmwedel', .55, 1.1, .45, .4, -25), schatten: .45, umgebung: .50, belichtung: 1.02, spiegelung: 1.5,
    lichter: [L('Hauptlicht', '#ffc27a', 2.9, -62, 18), L('Aufheller', '#c99ab0', .8, 48, 12), L('Gegenlicht', '#ff9a4a', 3.4, 150, 16)] },
  Kirschblüte: { hintergrund: { motiv: 'Zweige', tief: '#a88fa6', mitte: '#e9d3dc', akzent: '#ffc3d6', weich: .5, wind: .4 }, filter: Fi('Zweige', .4, 1, .55, .4, 10), schatten: .65, umgebung: .74, belichtung: 1, spiegelung: 1.5,
    lichter: [L('Hauptlicht', '#fff1ee', 1.9, -30, 42), L('Aufheller', '#f3dcec', 1.0, 55, 10), L('Gegenlicht', '#ffd9e6', 1.9, 155, 32)] },
  Winterlicht: { hintergrund: { motiv: 'Zweige', tief: '#8197aa', mitte: '#d5e0e8', akzent: '#ffffff', weich: .6, wind: .2 }, filter: Fi('Ohne'), schatten: .8, umgebung: .85, belichtung: 1, spiegelung: 1.6,
    lichter: [L('Hauptlicht', '#f3f7ff', 1.6, -40, 30), L('Aufheller', '#cddcf2', 1.2, 50, 14), L('Gegenlicht', '#ffeccf', 1.8, 158, 18)] },
  Sommerhimmel: { hintergrund: { motiv: 'Himmel', tief: '#5b9fce', mitte: '#a9d4ea', akzent: '#ffffff', weich: .6, wind: .4 }, filter: Fi('Ohne'), schatten: .3, umgebung: .70, belichtung: 1.03, spiegelung: 1.6,
    lichter: [L('Hauptlicht', '#fff6e2', 2.8, -38, 52), L('Aufheller', '#bfe0f7', 1.0, 55, 8), L('Gegenlicht', '#ffffff', 1.7, 150, 34)] },
  Fensterplatz: { hintergrund: { motiv: 'Weich', tief: '#7c6a5a', mitte: '#cbb79c', akzent: '#f4e6c8', weich: .8, wind: .1 }, filter: Fi('Fenster', .85, 1, .22, 0, 12), schatten: .35, umgebung: .48, belichtung: 1.03, spiegelung: 1.6,
    lichter: [L('Hauptlicht', '#ffe8c4', 3.3, -48, 32), L('Aufheller', '#c9cfe0', .7, 50, 10), L('Gegenlicht', '#ffe2ba', 1.1, 160, 30)] },
  Mondnacht: { hintergrund: { motiv: 'Laub', tief: '#070d1f', mitte: '#1e3256', akzent: '#8fb2e8', weich: .6, wind: .35 }, filter: Fi('Zweige', .6, 1, .4, .35, 5), schatten: .4, umgebung: .95, belichtung: 1.22, spiegelung: 2,
    lichter: [L('Hauptlicht', '#bcd2ff', 2.3, -30, 52), L('Aufheller', '#7d95d6', 1.5, 45, -6), L('Gegenlicht', '#9fc0ff', 3, 155, 34)] },
  Studio: { hintergrund: { motiv: 'Weich', tief: '#a9a8a4', mitte: '#dcdad4', akzent: '#f6f3ec', weich: 1, wind: 0 }, filter: Fi('Ohne'), schatten: .7, umgebung: .75, belichtung: 1, spiegelung: 1.5,
    lichter: [L('Hauptlicht', '#fff9f1', 2, -38, 42), L('Aufheller', '#eef3fa', 1.2, 48, 14), L('Gegenlicht', '#ffffff', 1.8, 155, 35)] },
};
const GEFIEDER = { brust: '#d64a3a', mantel: '#85858d', kappe: '#232328', bauch: '#efe8e0', schwung: '#4b4b54', binde: '#e9e6ea', deck: '#75757c', schnabel: '#4a423f', iris: '#6c442b', fuesse: '#5b4a44' };
const BLUETE = { herz: '#c01038', blatt: '#ee5a22', spitze: '#f59a3c', rand: '#ff9468', kolben0: '#fdfaea', kolben1: '#f4df74', kolben2: '#cbd05a', stiel0: '#7c8a34', stiel1: '#7a4836', stiel2: '#a5453f' }, FARBEN = { ...GEFIEDER, ...BLUETE };
const f_ = (...a) => Object.fromEntries(Object.keys(GEFIEDER).map((k, i) => [k, a[i] || GEFIEDER[k]])), b_ = (...a) => Object.fromEntries(Object.keys(BLUETE).map((k, i) => [k, a[i] || BLUETE[k]]));
const FARBWELTEN = {
  Gimpel: GEFIEDER,
  Weibchen: f_('#b3917c', '#87807d', '#232328', '#ece4d8', '#4b4a50', '#e4dcd4', '#7b7371'),
  Rosé: f_('#e58f98', '#a9a0ac', '#4a3a48', '#fbeeee', '#6d6074', '#fff3f4', '#a497a8', '#5a4650', '#5e3a44', '#7d5f66'),
  Eisvogel: f_('#e2762c', '#1f8fb0', '#13506e', '#fbeed8', '#155f86', '#a4e2ea', '#2a9dba', '#2c2a2e', '#3a2a22', '#b5492f'),
  Kanarie: f_('#f0bb2c', '#d3a52e', '#7d6a26', '#fdf4cf', '#6a6243', '#fff6d2', '#b9a044', '#c9957a', '#3d2c20', '#b98370'),
  Schneegimpel: f_('#f1ece6', '#cfd0d3', '#34343a', '#ffffff', '#77777f', '#ffffff', '#b9b9bf', '#5b524c', '#503426', '#5f5650'),
  Waldgrün: f_('#a9b54a', '#5f7748', '#26321f', '#eeedcf', '#3a4a33', '#e2e8b4', '#667f4c', '#4c463a', '#7a5a24', '#5c5140'),
  Nachtblau: f_('#4c6fc4', '#3b4468', '#12141f', '#cfd8f0', '#22283f', '#a9baf0', '#3d4870', '#2c2d38', '#c98f32', '#40404e'),
};
const BLUETEN = {
  Feuerrot: BLUETE,
  Rosa: b_('#d8437c', '#f08aa8', '#f9bccb', '#ffd6dc', '', '', '', '', '#86604c', '#b8596a'),
  Weiß: b_('#dcd8bd', '#f4efe0', '#fbf6ea', '#ffffff', '', '', '', '#7f9a44', '#7f8f4a', '#8f9c58'),
  Limette: b_('#5f8f2c', '#a4bf4c', '#d2d877', '#e2e8a0', '', '#f6e88e', '#e3dc62', '#6f8c34', '#718a3a', '#7c9640'),
  Lila: b_('#5b2170', '#8d4aa6', '#c08ccd', '#d9b4e0', '', '', '', '', '#5f4250', '#6f3a6c'),
  Schokolade: b_('#4a0f18', '#7b2a22', '#a4552f', '#b8705a', '', '', '', '', '#5d3a2c', '#6e2c2a'),
};
const MOTIVE = ['Weich', 'Laub', 'Lichtpunkte', 'Zweige', 'Himmel'], FILTER = ['Ohne', 'Blätterdach', 'Palmwedel', 'Zweige', 'Lichttupfer', 'Fenster', 'Jalousie'];
for (const [n, x] of Object.entries({ Blattgrün: .45, Regenwald: .85, Morgentau: .5, 'Goldene Stunde': .55, Kirschblüte: .45, Winterlicht: .2, Sommerhimmel: .3, Fensterplatz: .2, Mondnacht: .3, Studio: 0 })) { STIMMUNG[n].filter.flecken = x; STIMMUNG[n].hintergrund.tiefe = 1 }
const S0 = { version: 1, stimmung: 'Blattgrün', hintergrund: { art: 'natur', flaeche: '#d2dbb6' }, filter: {}, schatten: .5, umgebung: .62, belichtung: 1, spiegelung: 1.5, lichter: [], farben: structuredClone(FARBEN),
  gefuehl: 'Ruhe', bewegung: 'Lebendig', koerper: { ausdruck: 1, lebhaft: 1, wabbeln: .8, flaum: 1, wind: 1 }, kopfhoerer: { an: true, polster: '#f28a1c' }, kamera: { winkel: -14, hoehe: 6, abstand: 10.2, x: 1.3, y: 1.12 },
  gesicht: { staerke: .5, traegheit: .5, blick: 1, mimik: .9, empfindlich: .5 }, stimme: { ausschlag: 1, weich: .3, kopf: .5, schwelle: .12 } }, E_ = S0;
const mische = (z, q) => { for (const k of Object.keys(q)) { if (k === '__proto__') continue; const v = q[k]; if (Array.isArray(v)) z[k] = structuredClone(v); else if (v && typeof v === 'object') mische(z[k] ??= {}, v); else z[k] = v } return z };
mische(E_, STIMMUNG.Blattgrün);

/* ---------- Szene ---------- */
const rd = new T.WebGLRenderer({ canvas: cv, antialias: true, alpha: true });
rd.toneMapping = T.NeutralToneMapping; rd.shadowMap.enabled = true; rd.shadowMap.type = T.PCFSoftShadowMap; rd.setClearColor(0, 0);
const sc = new T.Scene(), cam = new T.PerspectiveCamera(28, 1, .1, 80), Z0 = new T.Vector3(1.1, 1.05, 0);
/* Hintergrund: haengt an der Blickrichtung und wandert beim Drehen mit. Alle Motive sind unscharf, wie hinter einem Teleobjektiv */
const BU = { t: { value: 0 }, lupe: { value: 1 }, flimmer: { value: 0 }, flT: { value: 0 }, motiv: { value: 0 }, weich: { value: .7 }, wind: { value: .4 }, tief: { value: new T.Color() }, mitte: { value: new T.Color() }, akzent: { value: new T.Color() }, inv: { value: new T.Matrix4() }, foto: { value: null }, fotoAn: { value: 0 }, fv: { value: new T.Vector3(1, 1, 0) } };
const hgRT = new T.WebGLRenderTarget(4, 4, { type: T.HalfFloatType, depthBuffer: false }), hgSc = new T.Scene(), hgM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: BU,
  vertexShader: 'uniform mat4 inv;uniform float lupe;varying vec3 vd;varying vec2 q;void main(){q=uv;vec4 a=inv*vec4(position.xy/lupe,1.,1.);vd=a.xyz/a.w-cameraPosition;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: `varying vec3 vd;varying vec2 q;uniform float t,motiv,weich,wind,fotoAn,lupe,flimmer,flT;uniform vec3 tief,mitte,akzent,fv;uniform sampler2D foto;
  vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*f*(f*(f*6.-15.)+10.);float s=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1),w=mix(1.-f,f,o);s+=w.x*w.y*w.z*h3(i+o+50.).x;}return s;}
  /* Formen in Zellen rund um den Horizont: art 0 Scheibe, 1 Blatt */
  float hoch;
  vec2 lage(vec2 p,float n,float se,float art,float w,float dichte){vec2 u=p*n/6.2831853,c=floor(u);vec2 z=vec2(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 e=c+vec2(x,y);vec3 r=h3(vec3(mod(e.x,n),e.y+60.,se)),r2=h3(vec3(mod(e.x,n)+31.,e.y+60.,se+9.));if(r2.z>dichte)continue;
    vec2 m=u-e-.25-.5*r.xy-wind*.10*vec2(sin(t*(.3+.3*r.x)+r.y*20.),cos(t*(.25+.3*r.y)+r.x*20.));m.x*=max(cos(hoch),.74);float g;
    if(art<.5)g=length(m)/(.22+.42*r.z);else{float a=r2.x*6.2832+wind*.12*sin(t*.5+r.z*20.),co=cos(a),si=sin(a);m=vec2(co*m.x+si*m.y,co*m.y-si*m.x)/(.62+.35*r.z);float b=.36*(1.-m.x*m.x)*(1.-.35*m.x);g=max(abs(m.x),1.-(b-abs(m.y))/.36);}
    float d=1.-smoothstep(1.-w,1.+w*.35,g);if(art<.5)d*=.80+.35*smoothstep(1.-w*1.5,1.,g)*(1.-w);if(art<.5)z+=d*vec2(1.,r2.y);else z=vec2(max(z.x,d),mix(z.y,r2.y,d));}return z;}
  vec3 natur(vec3 d){float az=atan(d.x,d.z),el=asin(clamp(d.y,-1.,1.)),s=t*.05*wind,w=mix(.12,.95,weich);vec2 p=vec2(az,el);hoch=el;vec3 q3=mat3(.36,.48,-.8,-.8,.6,0.,.48,.64,.6)*d,ve=.30*(vec3(n3(q3*5.),n3(q3*5.+9.),n3(q3*5.+17.))-.5);
    float o=smoothstep(-.50,.42,el+.25*(n3(q3*3.+ve+s)-.5));vec3 c=mix(tief,mitte,o);
    c=mix(c,akzent,.60*smoothstep(.50,.82,n3((q3+ve)*4.6+vec3(s,0.,3.)))*(.35+.65*o));c=mix(c,tief,.42*smoothstep(.52,.85,n3((q3-ve)*5.2+vec3(7.,s,1.))));
    if(motiv>.5&&motiv<1.5){vec2 a=lage(p,34.,1.,1.,w,.95);c=mix(c,mix(tief,mitte,a.y),.55*a.x);a=lage(p+.3,24.,2.,1.,w,.75);c=mix(c,mix(mitte,akzent,a.y*.8),.45*a.x*(.3+.7*o));a=lage(p+.7,15.,3.,1.,min(w*1.2,1.),.55);c=mix(c,tief*(.7+.5*a.y),.62*a.x);a=lage(p+.1,46.,4.,0.,w*.7,.22);c+=akzent*.20*a.x*o;}
    else if(motiv>1.5&&motiv<2.5){vec2 a=lage(p,62.,5.,0.,w*.8,.55);c+=akzent*(.05*a.x+.13*a.y)*(.35+.65*o);a=lage(p+.4,38.,6.,0.,w*.7,.6);c+=(akzent-c*.35)*min(.05*a.x+.26*a.y,.6)*(.4+.6*o);a=lage(p+.9,22.,7.,0.,w*.7,.35);c+=(akzent-c*.5)*min(.04*a.x+.16*a.y,.5);}
    else if(motiv>2.5&&motiv<3.5){for(int i=0;i<4;i++){float k=float(i),n=3.+k,ne=(h3(vec3(k,3.,8.)).x-.5)*2.4,u=(az+el*ne+.09*sin(el*5.+k*2.)+.02*wind*sin(t*.3+k)*el)*n/6.2831853*2.;float dd=abs(fract(u+k*.37)-.5),b=.016+.010*sin(k*3.);c=mix(c,tief*.80,(.62-.1*k)*(1.-smoothstep(b*(1.-w*.8),b*(1.+3.*w),dd)));}
      vec2 a=lage(p+.2,44.,8.,0.,w,.40);c=mix(c,akzent,min(.62*(.4*a.x+.6*a.y),.9));a=lage(p+.6,24.,9.,0.,w,.38);c=mix(c,akzent,min(.50*a.x,.7));}
    else if(motiv>3.5){vec3 v=vec3(d.x*4.+s*3.,d.y*10.,d.z*4.);float n=n3(v)*.55+n3(v*2.1+4.)*.28+n3(v*4.3+9.)*.17,r=mix(.05,.30,weich);c=mix(tief,mitte,smoothstep(.45,-.35,el));c=mix(c,akzent,.88*smoothstep(.52-r,.52+r,n)*smoothstep(-.7,.1,el+.25));}
    if(flimmer>.001){float k=n3((q3+ve*.6)*8.+vec3(0.,flT*.16,flT*.07)),m=n3(q3*15.+vec3(flT*.13,4.,-flT*.10));c+=(max(akzent,c)-c*.55)*flimmer*(.34*smoothstep(.55,.88,k)+.16*smoothstep(.60,.90,m)*k)*(.30+.70*o);}
    return c;}
  void main(){vec3 c;if(fotoAn>.5){vec2 u=(q-.5)*fv.xy*.872/lupe+.5;float l=weich*6.;c=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.7854;c+=textureLod(foto,u+vec2(cos(a),sin(a))*.012*weich*weich*fv.xy*(1.+float(i&1)),l*.8).rgb;}c/=8.;}else c=natur(normalize(vd));
  gl_FragColor=vec4(clamp(c,0.,1.),1.);}` }));
hgM.frustumCulled = false; hgSc.add(hgM);
/* Gerechnet wird in halber Aufloesung, das genuegt fuer Unschaerfe; feines Korn in voller Aufloesung verhindert Farbstufen */
const HGU = { value: new T.Vector2() }, hg = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: { b: { value: hgRT.texture }, t: BU.t, un: HGU }, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,1.,1.);}',
  fragmentShader: 'varying vec2 q;uniform sampler2D b;uniform float t;uniform vec2 un;void main(){vec3 c=texture2D(b,q).rgb;if(un.x>.0005){for(int i=1;i<37;i++){float a=float(i)*2.39996;c+=texture2D(b,q+vec2(cos(a),sin(a))*sqrt(float(i)/36.)*un).rgb;}c/=37.;}gl_FragColor=vec4(c+(fract(sin(dot(gl_FragCoord.xy+fract(t)*61.,vec2(12.99,78.23)))*43758.5)-.5)/200.,1.);}' }));
hg.frustumCulled = false; hg.renderOrder = -10; sc.add(hg);

/* ---------- Lichtfilter: ein Muster liegt vor dem Hauptlicht, wie Sonne durch Blaetter oder ein Fenster ---------- */
/* Lichtflecken: kleine Sonnenflecken, die langsam aufglimmen und vergehen. Einmal je Bild in eine kleine kachelbare Textur gerechnet, das spart die Rechnung in jeder Flaumschicht */
const flRT = new T.WebGLRenderTarget(256, 256, { depthBuffer: false, wrapS: T.RepeatWrapping, wrapT: T.RepeatWrapping }), FLU = { t: { value: 0 } }, flSc = new T.Scene(), flM = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, toneMapped: false, uniforms: FLU, vertexShader: 'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',
  fragmentShader: `varying vec2 q;uniform float t;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  void main(){float s=0.;for(int l=0;l<2;l++){float n=l==0?7.:11.;vec2 u=q*n,c=floor(u);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++){vec2 e=c+vec2(x,y);vec3 r=h3(vec3(mod(e,n)+3.,float(l)*7.+2.));vec2 m=u-e-.5-.5*(r.xy-.5)-.07*vec2(sin(t*.7+r.z*20.),cos(t*.53+r.x*20.));float a=r.z*6.28;m=vec2(cos(a)*m.x+sin(a)*m.y,1.45*(cos(a)*m.y-sin(a)*m.x));
    float g=1.-smoothstep(.10,.30+.28*r.x,length(m)),b=max(0.,sin(t*(.32+.45*r.y)+r.x*6.28));b=b*b*(.86+.14*sin(t*(2.1+1.7*r.z)+r.y*20.));s+=g*b*(l==0?.85:.6);}}gl_FragColor=vec4(vec3(1.-exp(-s)),1.);}` }));
flM.frustumCulled = false; flSc.add(flM);
const GU = { fleckT: { value: flRT.texture }, fleckS: { value: 0 }, goboT: { value: null }, goboA: { value: new T.Vector4() }, goboB: { value: new T.Vector4() } }, muster = {};
/* Diese Bausteine teilt sich die ganze Seite: ende() stellt sie wieder her, sonst bekaeme das naechste Tier den Lichtfilter ab */
const { shadowmap_pars_fragment, lights_fragment_begin } = T.ShaderChunk;
T.ShaderChunk.shadowmap_pars_fragment += `
uniform sampler2D goboT,fleckT;uniform vec4 goboA,goboB;uniform float fleckS;
float gobo(vec2 p){float fl=fleckS*textureLod(fleckT,p+goboA.zw*.5,0.).r;p=(p-.5)*goboA.y;p=vec2(goboB.x*p.x+goboB.y*p.y,goboB.x*p.y-goboB.y*p.x);float a=textureLod(goboT,p+goboA.zw+.5,goboB.z).r,b=textureLod(goboT,p*1.31-goboA.wz*1.4+.2,goboB.z+.7).r;return mix(1.,a*mix(1.,b,goboB.w)*1.12,goboA.x)+fl;}
`;
{ const a = 'directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ]'; if (!T.ShaderChunk.lights_fragment_begin.includes(a)) console.warn('Lichtfilter: Schattenstelle nicht gefunden'); T.ShaderChunk.lights_fragment_begin = T.ShaderChunk.lights_fragment_begin.replace(a, 'directLight.color *= receiveShadow ? gobo( vDirectionalShadowCoord[ i ].xy ) : 1.0;\n\t\t' + a) }
function baueMuster(n) { if (muster[n]) return muster[n]; const N = 1024, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'); let s = 7; const z = (a = 0, b = 1) => a + (b - a) * ((s = s * 16807 % 2147483647) / 2147483647); x.fillStyle = '#fff'; x.fillRect(0, 0, N, N); x.fillStyle = x.strokeStyle = '#000'; if (n !== 'Fenster' && n !== 'Jalousie') x.filter = 'blur(3px)';
  const rund = f => { for (const i of [-N, 0, N]) for (const j of [-N, 0, N]) { x.save(); x.translate(i, j); f(); x.restore() } }, blatt = (px, py, w, l, b) => { x.save(); x.translate(px, py); x.rotate(w); x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(l * .4, -b, l, 0); x.quadraticCurveTo(l * .4, b, 0, 0); x.fill(); x.restore() };
  if (n === 'Blätterdach') for (let i = 0; i < 74; i++) { const p = [z(0, N), z(0, N), z(0, 6.3), z(110, 210), z(34, 66)]; rund(() => blatt(...p)) }
  if (n === 'Palmwedel') for (let i = 0; i < 4; i++) { const px = z(0, N), py = z(0, N), w = z(-.5, .5) + (i % 2 ? 3 : 0), l = z(560, 760); rund(() => { x.save(); x.translate(px, py); x.rotate(w); for (let k = 0; k < 13; k++) { const q = k / 13, b = 250 * Math.sin(Math.PI * (.12 + .82 * q)); blatt(q * l, q * q * 90, .95 - .5 * q, b, 27); blatt(q * l, q * q * 90, -.95 + .5 * q, b, 27) } x.restore() }) }
  if (n === 'Zweige') for (let i = 0; i < 9; i++) { const px = z(0, N), py = z(0, N), w = z(-.7, .7) + (i % 2 ? 3.1 : 0), A = Array.from({ length: 9 }, () => [z(.1, 1), z(-1, 1), z(60, 170), z() < .55]); rund(() => { x.save(); x.translate(px, py); x.rotate(w); x.lineCap = 'round'; x.lineWidth = 17; x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(260, 50, 620, -10); x.stroke(); for (const [q, r, l, bl] of A) { x.save(); x.translate(q * 600, 40 * Math.sin(q * 3)); x.rotate(r); x.lineWidth = 7; x.beginPath(); x.moveTo(0, 0); x.lineTo(l, 0); x.stroke(); if (bl) blatt(l, 0, .3, 70, 24); x.restore() } x.restore() }) }
  if (n === 'Lichttupfer') { x.fillRect(0, 0, N, N); x.fillStyle = '#fff'; for (let i = 0; i < 70; i++) { const p = [z(0, N), z(0, N), z(26, 80)]; rund(() => { x.globalAlpha = .8; x.beginPath(); x.ellipse(p[0], p[1], p[2], p[2] * .8, 1, 0, 7); x.fill() }) } }
  if (n === 'Fenster') { x.fillRect(0, 0, N, N); x.fillStyle = '#fff'; for (let i = 0; i < 2; i++) for (let j = 0; j < 3; j++) x.fillRect(150 + i * 376, 90 + j * 290, 342, 262) }
  if (n === 'Jalousie') for (let i = 0; i < 12; i++) x.fillRect(0, i * N / 12, N, N / 12 * .46);
  const t = new T.CanvasTexture(c); t.wrapS = t.wrapT = T.RepeatWrapping; t.colorSpace = T.NoColorSpace; return muster[n] = t }

/* ---------- Licht ---------- */
const quellen = [0, 1, 2].map(i => { const l = new T.DirectionalLight('#fff', 0); l.target.position.copy(Z0); sc.add(l, l.target);
  const g = new T.Mesh(new T.SphereGeometry(.12, 20, 14), new T.MeshBasicMaterial({ toneMapped: false, depthTest: false, transparent: true })), k = new T.Mesh(new T.RingGeometry(.18, .21, 40), new T.MeshBasicMaterial({ toneMapped: false, side: 2, transparent: true, depthTest: false })), h = new T.Group(); g.renderOrder = k.renderOrder = 40; h.add(g, k); h.visible = false; sc.add(h);
  return { l, h, g, k, spiegel: new T.Mesh(new T.CircleGeometry(1, 48), new T.MeshBasicMaterial({ side: 2, toneMapped: false })) } });
const haupt = quellen[0].l; haupt.castShadow = true; haupt.shadow.mapSize.set(2048, 2048); Object.assign(haupt.shadow.camera, { left: -4.4, right: 4.4, top: 3.9, bottom: -3.9, near: 1, far: 18 }); haupt.shadow.bias = -.0006; haupt.shadow.normalBias = .03;
const richtung = (l, v = new T.Vector3()) => v.set(Math.sin(l.winkel * R) * Math.cos(l.hoehe * R), Math.sin(l.hoehe * R), Math.cos(l.winkel * R) * Math.cos(l.hoehe * R));
const spSc = new T.Scene(), SPU = { unten: { value: new T.Color() }, oben: { value: new T.Color() } }, pm = new T.PMREMGenerator(rd); let spiegel = null, schmutzig = true, letzteSp = -1e9;
spSc.add(new T.Mesh(new T.SphereGeometry(20, 32, 16), new T.ShaderMaterial({ side: 1, uniforms: SPU, vertexShader: 'varying vec3 d;void main(){d=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', fragmentShader: 'varying vec3 d;uniform vec3 unten,oben;void main(){gl_FragColor=vec4(mix(unten,oben,smoothstep(-.7,.8,normalize(d).y)),1.);}' })), ...quellen.map(q => q.spiegel));
function baueSpiegel(t) { if (!schmutzig || t - letzteSp < 110) return; letzteSp = t; schmutzig = false; const alt = spiegel; spiegel = pm.fromScene(spSc, 0, .1, 60); sc.environment = spiegel.texture; alt?.dispose() }
const hell = c => c.r * .2126 + c.g * .7152 + c.b * .0722;
function setzeWelt() { const h = E_.hintergrund, f = E_.filter, roh = x => new T.Color().setStyle(x, T.LinearSRGBColorSpace), foto = h.art === 'bild' && BU.foto.value;
  for (const k of ['tief', 'mitte', 'akzent']) BU[k].value.copy(roh(h[k])); BU.motiv.value = Math.max(0, MOTIVE.indexOf(h.motiv)); BU.wind.value = ruhig ? 0 : h.wind; BU.fotoAn.value = foto ? 1 : 0;
  hg.visible = h.art === 'natur' || h.art === 'bild'; sc.background = h.art === 'flaeche' ? new T.Color(h.flaeche) : null;
  const grau = (c, a, m) => { const l = hell(c); return c.lerp(new T.Color(l, l, l), a).multiplyScalar(m) }; SPU.unten.value.copy(grau(new T.Color(h.tief), .5, 1.4)); SPU.oben.value.copy(grau(new T.Color(h.mitte), .5, 1.18));
  rd.toneMappingExposure = E_.belichtung; sc.environmentIntensity = E_.umgebung; haupt.shadow.radius = 2 + 10 * E_.schatten;
  quellen.forEach((q, i) => { const e = E_.lichter[i]; if (!e) return; const r = richtung(e); q.l.position.copy(r).multiplyScalar(8.6).add(Z0); q.l.color.set(e.farbe); q.l.intensity = e.an ? e.staerke : 0; q.h.position.copy(r).multiplyScalar(2.5).add(Z0); q.g.material.color.set(e.farbe); q.k.material.color.set(e.an ? '#fff' : '#555');
    q.spiegel.visible = e.an && e.staerke > 0 && i < 2; q.spiegel.position.copy(r).multiplyScalar(13.5); q.spiegel.lookAt(0, 0, 0); q.spiegel.scale.setScalar(i ? 2.2 : 3.8); q.spiegel.material.color.set(e.farbe).multiplyScalar(e.staerke * (i ? 2.9 : 4.5)) });
  if (f.art !== 'Ohne') GU.goboT.value = baueMuster(FILTER.includes(f.art) ? f.art : 'Blätterdach'); else GU.goboT.value ??= baueMuster('Jalousie'); const natur = !['Fenster', 'Jalousie'].includes(f.art);
  GU.goboA.value.x = f.art === 'Ohne' ? 0 : f.staerke; GU.goboA.value.y = (natur ? 1.25 : 1) / f.groesse; GU.goboB.value.set(Math.cos(f.drehung * R), Math.sin(f.drehung * R), f.weich * 6.5, natur && f.art !== 'Lichttupfer' ? .55 : 0);
  GU.fleckS.value = 1.5 * klemm(+f.flecken || 0, 0, 1); BU.flimmer.value = klemm(+f.flecken || 0, 0, 1);
  /* Farbe und Helligkeit der gemalten Glanzpunkte folgen der Stimmung */
  { const g = new T.Color(0, 0, 0); let su = 0; for (const l of E_.lichter) if (l.an) { const c = new T.Color(l.farbe); su += l.staerke * hell(c); g.add(c.multiplyScalar(l.staerke)) } const m = Math.max(g.r, g.g, g.b, .001); GLANZ.value.setRGB(g.r / m, g.g / m, g.b / m).lerp(new T.Color(1, 1, 1), .5).multiplyScalar(.45 + .55 * (1 - Math.exp(-su * .7))); U.punkte.value = klemm(E_.spiegelung / 1.5, 0, 1.7) }
  KH?.zeige(E_.kopfhoerer.an); KH?.farbe(E_.kopfhoerer.polster);
  setzeFarben(); schmutzig = true }
function windweg(t) { FLU.t.value = BU.flT.value = ruhig ? 9 : t; const w = E_.filter.wind * (ruhig ? 0 : 1); GU.goboA.value.z = w * (.020 * Math.sin(t * .55) + .012 * Math.sin(t * 1.27 + 1)); GU.goboA.value.w = w * (.016 * Math.sin(t * .43 + 2) + .010 * Math.sin(t * 1.06)) }
/* Farben: Flaum ueber Masken, Federn und Bluete ueber Zonen im Modell, Schnabel, Lider und Fuesse im Verhaeltnis zur gemalten Farbe */
const ZU = {}; for (const k of ['schwung', 'binde', 'deck', 'herz', 'blatt', 'spitze', 'rand', 'tint', 'kolben0', 'kolben1', 'kolben2', 'stiel0', 'stiel1', 'stiel2', 'hinten', 'iris']) ZU[k] = { value: new T.Color() };
const SU = { wind: { value: new T.Vector4() }, weite: { value: new T.Vector2(2, 8) }, nahe: { value: 10 } };
function setzeFarben() { const F = E_.farben, c = x => new T.Color(x), teil = (a, b) => { a = c(a); b = c(b); return a.setRGB(Math.min(a.r / b.r, 14), Math.min(a.g / b.g, 14), Math.min(a.b / b.b, 14)) };
  for (const k in ZU) if (F[k]) ZU[k].value.set(F[k]); FU.rot.value.set(F.brust); FU.grau.value.set(F.mantel); FU.weiss.value.set(F.bauch); FU.schwarz.value.set(F.kappe);
  const h = c(F.herz), m = Math.max(h.r, h.g, h.b, .001); ZU.tint.value.setRGB(...[h.r, h.g, h.b].map(x => Math.pow(Math.max(x / m, .001), .13))); const d = teil(F.deck, FARBEN.deck); ZU.hinten.value.setRGB(.36 * Math.min(d.r, 2), .36 * Math.min(d.g, 2), .385 * Math.min(d.b, 2));
  M.Horn.color.copy(teil(F.schnabel, FARBEN.schnabel)); M.Haut.color.copy(teil(F.fuesse, FARBEN.fuesse)); const l = teil(F.kappe, FARBEN.kappe); M.Lid.color.copy(l); LU.color.copy(l) }

/* Haerchenmuster: einmal auf eine Wuerfelkarte gerechnet. r = Haarquerschnitt mal Laenge, g = Zufall je Haar, b = Buescheligkeit */
const haarkarte = (f, gr) => { const haarT = new T.WebGLCubeRenderTarget(gr, { generateMipmaps: true, minFilter: T.LinearMipmapLinearFilter, anisotropy: 4 });
{ const s = new T.Scene(); s.add(new T.Mesh(new T.BoxGeometry(2, 2, 2), new T.ShaderMaterial({ side: 1, toneMapped: false, vertexShader: 'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader: `varying vec3 d;vec3 h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
  float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);float s=0.;for(int k=0;k<8;k++){vec3 o=vec3(k&1,(k>>1)&1,(k>>2)&1);vec3 w=mix(1.-f,f,o);s+=w.x*w.y*w.z*h3(i+o).x;}return s;}
  void main(){vec3 n=normalize(d),p=n*${f}.+200.,c=floor(p);float b=9.;vec3 z=vec3(0.);for(int x=-1;x<2;x++)for(int y=-1;y<2;y++)for(int w=-1;w<2;w++){vec3 q=c+vec3(x,y,w),r=h3(q);vec3 e=q+.15+.7*r;e=normalize(e-200.)*${f}.+200.;float l=distance(e,p);if(l<b){b=l;z=h3(q+7.);}}
  gl_FragColor=vec4(clamp(1.-b/.72,0.,1.),z.x,vn(n*11.+40.)*.6+vn(n*24.+60.)*.4,1.);}` })));
  const kc = new T.CubeCamera(.1, 10, haarT), tm = rd.toneMapping; rd.toneMapping = 0; kc.update(rd, s); rd.toneMapping = tm } return haarT.texture };

const g = await new Promise((ok, nein) => new GLTFLoader().parse(Uint8Array.from(atob(glb), c => c.charCodeAt(0)).buffer, '', ok, nein));
const O = {}, U = { iris: { value: 1.7 }, pup: { value: 1.12 }, blick: { value: new T.Vector2() }, nass: { value: 0 }, punkte: { value: 1 } }; sc.add(g.scene);
g.scene.traverse(o => { if (o.isMesh) O[o.name.replace('.', '')] = o });
/* ---- Rig: dieselbe Verformung im Shader (Koerper, Flaum, angelegte Fluegel) und in JS (starre Teile) */
const RG = { achse: { value: new T.Vector3(0, 1, 0) }, wink: { value: 0 }, dreh: { value: new T.Vector3(0, 1.5, -.02) }, hebe: { value: new T.Vector3() }, plus: { value: 0 }, wab: { value: 0 }, wu: { value: new T.Vector3() }, wo: { value: new T.Vector3() }, zwirn: { value: 0 } };
const BIEGE = `uniform vec3 achse,dreh,hebe,wu,wo;uniform float wink,plus,wab,zwirn;
vec3 biege(vec3 p){float y=p.y,k=smoothstep(.12,1.88,y),g=1.-smoothstep(1.15,1.84,y),b=exp(-pow((y-.92)/.56,2.))*g,v=.42+.58*smoothstep(-.7,.9,p.z);
  float r=1.+plus*smoothstep(-.45,.45,y)*(1.-smoothstep(1.05,1.92,y))+wab*b*v;p.x*=r;p.z=(p.z+.06)*r-.06;
  float a=zwirn*b,c=cos(a),s=sin(a);p.xz=vec2(c*p.x+s*p.z,c*p.z-s*p.x);
  p+=wu*exp(-pow((y-.72)/.46,2.))*v+wo*exp(-pow((y-1.30)/.42,2.))*g*v;
  a=wink*k;c=cos(a);s=sin(a);vec3 q=p-dreh;q=q*c+cross(achse,q)*s+achse*dot(achse,q)*(1.-c);return q+dreh+hebe*(.45*k+.55*smoothstep(-.1,1.9,y)/.997);}
void biegeN(vec3 p,inout vec3 n){vec3 t=normalize(abs(n.y)<.9?cross(n,vec3(0.,1.,0.)):cross(n,vec3(1.,0.,0.))),u=cross(n,t),o=biege(p);n=normalize(cross(biege(p+t*.012)-o,biege(p+u*.012)-o));}
`;
const _q = new T.Vector3(), _a = new T.Vector3();
function biege(p, z = new T.Vector3()) { const y = p.y, k = sst(.12, 1.88, y), g = 1 - sst(1.15, 1.84, y), b = Math.exp(-sq((y - .92) / .56)) * g, v = .42 + .58 * sst(-.7, .9, p.z), r = 1 + RG.plus.value * sst(-.45, .45, y) * (1 - sst(1.05, 1.92, y)) + RG.wab.value * b * v;
  const x0 = p.x * r, z0 = (p.z + .06) * r - .06, a = RG.zwirn.value * b, c = Math.cos(a), s = Math.sin(a); z.set(c * x0 + s * z0, y, c * z0 - s * x0);
  z.addScaledVector(RG.wu.value, Math.exp(-sq((y - .72) / .46)) * v).addScaledVector(RG.wo.value, Math.exp(-sq((y - 1.30) / .42)) * g * v);
  return z.sub(RG.dreh.value).applyAxisAngle(RG.achse.value, RG.wink.value * k).add(RG.dreh.value).addScaledVector(RG.hebe.value, .45 * k + .55 * sst(-.1, 1.9, y)) }
/* Lage eines starren Teils auf der verformten Haut: Ort und Drehung aus den Ableitungen */
const _x = new T.Vector3(), _y = new T.Vector3(), _z = new T.Vector3(), _o = new T.Vector3(), _m = new T.Matrix4();
function anker(p, q) { const e = .05; biege(p, _o); biege(_q.set(p.x + e, p.y, p.z), _x).sub(_o); biege(_q.set(p.x, p.y + e, p.z), _y).sub(_o); _x.normalize(); _y.addScaledVector(_x, -_y.dot(_x)).normalize(); _z.crossVectors(_x, _y); q.setFromRotationMatrix(_m.makeBasis(_x, _y, _z)); return _o }
/* Flaum: Haut plus Schichten nach aussen, je Schicht bleiben nur die Haarquerschnitte stehen */
const N = 30, FU = { haar: { value: haarkarte(66, 1024) }, dicht: { value: 66 }, mitte: { value: new T.Vector3(meta.mitte[0], meta.mitte[2], -meta.mitte[1]) }, lang: { value: 1 }, zu: { value: new T.Vector2(1, 1) }, nS: { value: N } };
for (const k of ['rot', 'grau', 'weiss', 'schwarz']) FU[k] = { value: new T.Color() };
const flaumMat = (schicht, UU = FU, rig = false) => { const m = new T.MeshStandardMaterial({ roughness: 1, metalness: 0, alphaToCoverage: schicht });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, UU, rig ? RG : {});
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\n${rig ? BIEGE : ''}attribute vec3 _maske;attribute vec3 _strich;attribute float _flaum,_kurz;uniform vec2 zu;uniform vec3 mitte;uniform float lang,nS;varying vec3 vM,vD;varying float vH,vL;`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\nvH=${schicht ? '(float(gl_InstanceID)+1.)/nS' : '0.'};vL=_flaum;vM=_maske;vD=position-mitte;${rig ? 'biegeN(position,objectNormal);' : ''}objectNormal=normalize(objectNormal+_strich*.32*vH);`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvec3 aus=normalize(normal+_strich*(.35+1.25*vH));transformed+=aus*_flaum*vH*(min(lang,1.)+max(lang-1.,0.)*mix(1.,pow(_kurz,7.),position.x>0.?zu.x:zu.y))*mix(1.,_kurz,position.x>0.?zu.x:zu.y);${rig ? 'transformed=biege(transformed);' : ''}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nuniform samplerCube haar;uniform float dicht;uniform vec3 rot,grau,weiss,schwarz;varying vec3 vM,vD;varying float vH,vL;`)
      .replace('#include <color_fragment>', `vec4 hr=textureCube(haar,vD);float fern=smoothstep(.12,.60,length(fwidth(vD))*dicht);float zu=(hr.g-.5)*.10+(hr.b-.5)*.10;
        vec3 fb=mix(rot,rot*vec3(1.04,1.30,1.25),smoothstep(.1,.9,vD.y+.3)*.35);float hell=mix(mix(.80,1.16,hr.g),1.,fern*.25)*mix(.70,1.22,hr.b);
        fb=mix(fb,grau,smoothstep(-.035,.035,vM.y+zu));fb=mix(fb,weiss,smoothstep(-.07,.07,vM.z+zu*1.6));fb=mix(fb,schwarz,smoothstep(-.02,.02,vM.x+zu*.6));
        diffuseColor.rgb=fb*hell*mix(mix(.72,1.06,smoothstep(0.,.75,vH)),.95,fern*.35);
        ${schicht ? 'float da=hr.r*1.55*(.62+.55*hr.g)*(.80+.40*hr.b);float gr=da-vH*.92;float br=max(fwidth(gr)*.8,.05);diffuseColor.a=smoothstep(-br,br,gr)*step(.006,vL);if(diffuseColor.a<.04)discard;' : ''}`) };
  m.customProgramCacheKey = () => 'flaum' + schicht + rig; return m };
const schatten = (uni, vor, ein) => { const m = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking }); m.onBeforeCompile = s => { Object.assign(s.uniforms, uni); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + vor).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + ein) }; m.customProgramCacheKey = () => 'sch' + ein; return m };
const pelz = (K, UU, rig) => { K.material = flaumMat(false, UU, rig); K.castShadow = K.receiveShadow = true; const H = new T.InstancedMesh(K.geometry, flaumMat(true, UU, rig), N); const e = new T.Matrix4(); for (let i = 0; i < N; i++) H.setMatrixAt(i, e); H.receiveShadow = true; H.frustumCulled = false; K.add(H); return H };
const K = O.Koerper, H = pelz(K, FU, true); K.frustumCulled = false; K.customDepthMaterial = schatten(RG, BIEGE, 'transformed=biege(transformed);');
/* Daunenpolster am Ansatz der offenen Fluegel */
{ const klein = haarkarte(24, 512); for (const s of 'LR') { const a = meta.achsel[s]; pelz(O['Achsel' + s], { ...FU, haar: { value: klein }, dicht: { value: 24 }, mitte: { value: new T.Vector3(a[0], a[2], -a[1]) } }) } }
/* Federn: Kiel, feine Aeste, weicher Schatten zum Ansatz */
const federBau = lage => { const m = new T.MeshStandardMaterial({ roughness: .86, side: 2 }); m.shadowSide = 2; m.customProgramCacheKey = () => 'feder' + !!lage;
m.onBeforeCompile = s => { if (lage) { Object.assign(s.uniforms, RG, lage); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform mat4 hin,her;' + BIEGE).replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n{vec3 n=normalize(mat3(hin)*objectNormal);biegeN((hin*vec4(position,1.)).xyz,n);objectNormal=normalize(mat3(her)*n);}').replace('#include <project_vertex>', 'transformed=(her*vec4(biege((hin*vec4(transformed,1.)).xyz),1.)).xyz;\n#include <project_vertex>') }
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _feder,_zone;varying vec3 vF,vZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvF=_feder;vZ=_zone;'); Object.assign(s.uniforms, { schwung: ZU.schwung, binde: ZU.binde, deck: ZU.deck, hinten: ZU.hinten });
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vF,vZ;uniform vec3 schwung,binde,deck,hinten;').replace('#include <color_fragment>', `#include <color_fragment>
    diffuseColor.rgb=schwung*vZ.x+binde*vZ.y+deck*vZ.z;
    float au=abs(vF.y),ph=(vF.x*46.-au*7.+vF.z*9.)*6.2832,w=fwidth(ph),ast=sin(ph)*smoothstep(3.,.8,w);
    diffuseColor.rgb*=(1.+.13*ast)*mix(.62,1.08,smoothstep(.10,.75,vF.x))*mix(1.10,.80,smoothstep(.62,1.,au));
    if(!gl_FrontFacing)diffuseColor.rgb=mix(diffuseColor.rgb,hinten*(.75+.35*vF.x)*(1.+.10*ast),.75);
    diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*1.7+.006,(1.-smoothstep(.02,.07,au))*.55*step(vF.x,.95));`) }; return m }, federMat = federBau();
const glatt = (r, cc = 0, x = {}) => new T.MeshPhysicalMaterial({ vertexColors: true, roughness: r, clearcoat: cc, clearcoatRoughness: .16, ...x });
const M = { Feder: federMat, Horn: glatt(.54, .14), Schwarz: new T.MeshBasicMaterial({ color: '#050404' }), Zunge: new T.MeshStandardMaterial({ color: '#574b45', roughness: .8 }), Lid: glatt(.75, 0, { side: 2 }), Stiel: glatt(.5, .2, { vertexColors: false, transparent: true }), Blatt: glatt(.32, 1, { vertexColors: false, side: 2, envMapIntensity: 1.7, clearcoatRoughness: .12 }), Kolben: glatt(.62, 0, { vertexColors: false }), Haut: glatt(.66),
  Auge: new T.MeshPhysicalMaterial({ roughness: .16, clearcoat: 1, clearcoatRoughness: .05, specularIntensity: .35, ior: 1.8, envMapIntensity: 1.5 }) };
M.Blatt.onBeforeCompile = s => { for (const k of ['herz', 'blatt', 'spitze', 'tint', 'kolben0', 'stiel2']) s.uniforms[k] = ZU[k]; s.uniforms.schimmer = ZU.rand; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _zone,_zonf;varying vec3 vB,vZ,vY;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvB=position;vZ=_zone;vY=_zonf;').replace('#include <shadowmap_vertex>', T.ShaderChunk.shadowmap_vertex.replace('inverseTransformDirection( transformedNormal, viewMatrix )', 'inverseTransformDirection( transformedNormal, viewMatrix ) * ( dot( transformedNormal, mvPosition.xyz ) > 0. ? -1. : 1. )'));
  s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vB,vZ,vY;uniform vec3 herz,blatt,spitze,schimmer,tint,kolben0,stiel2;float bh(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
    float bn(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(bh(i),bh(i+vec3(1,0,0)),f.x),mix(bh(i+vec3(0,1,0)),bh(i+vec3(1,1,0)),f.x),f.y),mix(mix(bh(i+vec3(0,0,1)),bh(i+vec3(1,0,1)),f.x),mix(bh(i+vec3(0,1,1)),bh(i+vec3(1,1,1)),f.x),f.y),f.z);}`)
    .replace('#include <color_fragment>', '{vec3 c=mix(mix(herz,blatt,vZ.x),spitze,vZ.y)*vZ.z*pow(tint,vec3(vY.x));diffuseColor.rgb=mix(mix(c,schimmer,vY.y),vY.z<0.?kolben0*.86:stiel2,abs(vY.z));}')
    .replace('#include <normal_fragment_maps>', `#include <normal_fragment_maps>\n{float b=bn(vB*13.)*.016+bn(vB*29.)*.005;b*=smoothstep(.08,.5,abs(dot(normal,normalize(vViewPosition))));vec3 sx=dFdx(vViewPosition),sy=dFdy(vViewPosition),r1=cross(sy,normal),r2=cross(normal,sx);float d=dot(sx,r1);vec3 gr=sign(d)*(dFdx(b)*r1+dFdy(b)*r2);normal=normalize(abs(d)*normal+gr);}`)
    .replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\nmaterial.clearcoat*=1.-.85*abs(vY.z);material.roughness=mix(material.roughness,.52,abs(vY.z));')
    .replace('#include <clearcoat_normal_fragment_maps>', '#include <clearcoat_normal_fragment_maps>\nclearcoatNormal=normal;')
    .replace(/float dotNVcc = saturate\(([^;]*)\);/, 'float dotNVcc = max(.5, saturate($1));')
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\n{float fl=smoothstep(.05,.55,abs(dot(normal,normalize(vViewPosition))));clearcoatSpecularIndirect*=mix(.12,1.,fl);reflectedLight.indirectSpecular*=mix(tint*tint*.3,vec3(1.),fl);reflectedLight.indirectDiffuse+=diffuseColor.rgb*.15*(1.-fl);if(!gl_FrontFacing||vY.z>.004){vec3 tr=vec3(0.);for(int k=0;k<NUM_DIR_LIGHTS;k++)tr+=directionalLights[k].color*(.25+.75*max(dot(-normal,directionalLights[k].direction),0.));reflectedLight.indirectDiffuse+=diffuseColor.rgb*tr*.16*(1.-abs(vY.z));}}') };
M.Kolben.onBeforeCompile = s => { for (const k of ['kolben0', 'kolben1', 'kolben2']) s.uniforms[k] = ZU[k]; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _zone;varying vec3 vZ;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZ=_zone;'); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vZ;uniform vec3 kolben0,kolben1,kolben2;').replace('#include <color_fragment>', 'diffuseColor.rgb=mix(mix(kolben0,kolben1,vZ.x),kolben2,vZ.y)*vZ.z;') };
/* Stiel laeuft weit nach links und loest sich weich auf: mit der Laenge und ueberall, wo er der Kamera naeher kommt als der Vogel */
M.Stiel.onBeforeCompile = s => { for (const k of ['stiel0', 'stiel1', 'stiel2']) s.uniforms[k] = ZU[k]; s.uniforms.weite = SU.weite; s.uniforms.wind = SU.wind; s.uniforms.nahe = SU.nahe; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 _zone;varying vec3 vZ;varying float vS;uniform vec4 wind;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvZ=_zone;vS=-position.x;{float u=clamp((position.x+9.)/12.7,0.,1.),q=max(position.x,0.);transformed.yz+=wind.xy*pow(u,2.4)+wind.zw*q*q/13.69;}');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vZ;varying float vS;uniform vec3 stiel0,stiel1,stiel2;uniform vec2 weite;uniform float nahe;').replace('#include <color_fragment>', `diffuseColor.rgb=stiel0*vZ.x+stiel1*vZ.y+stiel2*vZ.z;
    {float l=1.-smoothstep(weite.x,weite.y,vS),n=length(vViewPosition)/nahe;l*=mix(1.,smoothstep(.50,.90,n),smoothstep(.55,1.3,vS));diffuseColor.a=l*l*(3.-2.*l);if(diffuseColor.a<.004)discard;}`) };
/* Gemaltes Studio für Plastik und Metall: x = Licht, y = Schatten in Blickrichtung r. Kostet fast nichts, braucht keine Textur */
const GLANZ = { value: new T.Color(1, 1, 1) }, STUDIO = `
float kasten(vec2 p,vec2 h,float w){vec2 d=1.-smoothstep(h-w,h+w,abs(p));return d.x*d.y;}
vec2 studio(vec3 r){float a=atan(r.x,r.z)/6.28319+.5,e=asin(clamp(r.y,-1.,1.)),k=floor(a*5.),z=.55+.45*fract(sin(k*7.3+1.7)*43.7),f=fract(a*5.)-.5;
  float l=kasten(vec2(f,e-.66),vec2(.24,.26),.05)*z*(1.-.65*kasten(vec2(f-.02,0.),vec2(.018,1.),.012));l+=.50*kasten(vec2(fract(a*5.+.36)-.5,e-.02),vec2(.045,.36),.035);l+=.75*smoothstep(.93,.975,r.y);l+=.30*kasten(vec2(f,e+.78),vec2(.34,.07),.05);
  return vec2(l,max(kasten(vec2(0.,e+.38),vec2(1.,.15),.12)*.9,.6*kasten(vec2(fract(a*5.+.14)-.5,e-.45),vec2(.05,.5),.06)));}
`;
/* Auge wie beim Wal: Iris und Pupille als Winkel vom Blick, daher frei weit und eng */
M.Auge.onBeforeCompile = s => { Object.assign(s.uniforms, U, { irisF: ZU.iris, glanz: GLANZ }); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vA;varying vec2 vG;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvA=position;vG=normalize(normalMatrix*vec3(0.,0.,1.)).xy;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vA;varying vec2 vG;uniform vec3 glanz;uniform float nass,punkte;uniform float iris,pup;uniform vec2 blick;uniform vec3 irisF;').replace('#include <color_fragment>', `vec3 a=normalize(vA),bl=normalize(vec3(blick,1.));float w=acos(clamp(dot(a,bl),-1.,1.)),fw=fwidth(w)+.012,an=atan(a.y-bl.y,a.x-bl.x),q=clamp((w-pup)/max(iris-pup,.01),0.,1.);
    vec3 ir=mix(irisF*.4,irisF,smoothstep(0.,.6,q))*(.80+.28*sin(an*23.)*sin(an*9.+1.))*(1.+.9*smoothstep(.4,-.8,a.y));ir*=1.-.75*smoothstep(.72,1.,q);
    vec3 c=mix(vec3(.80,.775,.74),ir,1.-smoothstep(iris-fw,iris+fw,w));c=mix(c,vec3(.004),1.-smoothstep(pup-fw,pup+fw,w));diffuseColor.rgb=c;`)
    .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular=vec3(0.);clearcoatSpecularDirect=vec3(0.);reflectedLight.indirectSpecular*=.2;clearcoatSpecularIndirect*=.2;')
    /* Gemalte Lichtpunkte: haften am sichtbaren Augapfel, nicht an den Lichtern. nass = zusätzliche Reflexe bei Trauer */
    .replace('#include <opaque_fragment>', `{vec2 p=normalize(vNormal).xy-vG*.55;float ra=length(p);
    #define FL(c,r,w) (1.-smoothstep(1.-w,1.+w,length((p-c)/(r))))
    float l=1.5*FL(vec2(-.23,.24),vec2(.15,.18)*(1.+.22*nass),.22)+1.0*FL(vec2(.24,-.18),vec2(.065,.08)*(1.+.3*nass),.3)+.55*FL(vec2(.13,-.32),vec2(.035),.4);
    float si=smoothstep(.30,.60,ra)*(1.-smoothstep(.66,.90,ra))*(1.-smoothstep(-.5,.05,p.y));outgoingLight+=si*glanz*(irisF*.75+.035);
    l+=nass*(.85*FL(vec2(-.10,-.36),vec2(.17,.05),.45)+1.1*FL(vec2(-.30,-.06),vec2(.05,.06),.3)+.7*FL(vec2(.02,.10),vec2(.035),.4));
    outgoingLight+=glanz*l*punkte;}
    #include <opaque_fragment>`) };
for (const n in O) { const o = O[n]; if (o === K || /Achsel/.test(n)) continue; o.material = M[o.material.name] || o.material; o.castShadow = !/Auge|Rachen|Zunge|Stiel/.test(n); if (n === 'Stiel') { o.renderOrder = 10; o.frustumCulled = false } o.receiveShadow = !/Auge/.test(n) }
/* Teile haengen im Leib (dehnt und neigt sich ueber den Fuessen), das Gesicht im Kopf */
const leib = new T.Group(); leib.rotation.order = 'YXZ'; sc.add(leib); for (const n in O) if (!/Fuss|Stiel|Hochblatt|Kolben|Blattansatz/.test(n)) leib.attach(O[n]);
/* Im Wind schwingende Teile: Bluete und Fuesse sitzen starr an ihrer Stelle des Stiels, der Stiel selbst biegt sich im Shader */
const trage = (re, x, y, z) => { const g = new T.Group(); g.position.set(x, y, z); g.userData.o = g.position.clone(); sc.add(g); g.updateMatrixWorld(); for (const n in O) if (re.test(n)) g.attach(O[n]); return g }, TRAG = [trage(/Hochblatt|Kolben|Blattansatz/, 3.7, .80, .54), trage(/FussL/, .4, -.03, .24), trage(/FussR/, -.4, -.15, .24)];
const kopf = new T.Group(); leib.add(kopf); for (const n in O) if (/Auge|Lid|Schnabel|Rachen|Zunge/.test(n)) kopf.add(O[n]);
const LAGE = {}; for (const s of 'LR') { const o = O['Fluegel_zu' + s]; LAGE[s] = { hin: { value: new T.Matrix4() }, her: { value: new T.Matrix4() } }; o.material = federBau(LAGE[s]); o.frustumCulled = false; o.customDepthMaterial = schatten({ ...RG, ...LAGE[s] }, 'uniform mat4 hin,her;' + BIEGE, 'transformed=(her*vec4(biege((hin*vec4(transformed,1.)).xyz),1.)).xyz;'); O['Fluegel_auf' + s].frustumCulled = false }
/* Unterlid schiebt sich als Bogen hoch: lachende Augen */
const lidBogen = { value: 0 }, LU = M.Lid.clone(); LU.onBeforeCompile = s => { s.uniforms.bog = lidBogen; const r = f => `{float t=-bog*pow(max(0.,1.-pow(position.x/${(meta.auge.L.r * 1.1).toFixed(4)},2.)),.8),c=cos(t),i=sin(t);${f}.yz=vec2(${f}.y*c-${f}.z*i,${f}.y*i+${f}.z*c);}`;
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float bog;').replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + r('objectNormal')).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + r('transformed')) }; LU.customProgramCacheKey = () => 'lidbogen'; for (const s of 'LR') O['Lid_unten' + s].material = LU;
const Q0 = {}, P0 = {}; for (const n in O) { Q0[n] = O[n].quaternion.clone(); P0[n] = O[n].position.clone() }
const q = new T.Quaternion(), q2 = new T.Quaternion(), X = new T.Vector3(1, 0, 0), ZZ = new T.Vector3(0, 0, 1), eu = new T.Euler(0, 0, 0, 'YXZ');
const VORN = { x: 25, y: 13 };   // Grad, um die sich die Pupillen bei grossen Augen zum Schnabel drehen
const dreh = (n, w, r = 0) => { O[n].quaternion.copy(Q0[n]); if (r) O[n].quaternion.multiply(q.setFromAxisAngle(ZZ, r)); O[n].quaternion.multiply(q.setFromAxisAngle(X, w)) };

/* Gefuehle. Winkel in Grad. hoch: strecken/ducken, vor: Koerper neigen, kh: Kopf heben, dick: aufplustern, fl: Flaumlaenge, nick/schief/dreh: Kopf,
   au: Augenweiss und Augengroesse, lo/lu: Lid oben/unten zu, zorn: Lidneigung (+ boese, - traurig), auf: Schnabel, sw: Schwanz, takt: Pause zwischen Kopfrucken, weit: Weite der Rucke */
const RUHE = { hoch: 0, vor: 0, kh: 0, dick: 0, fl: 1, nick: 0, schief: 0, dreh: 0, au: 0, lo: 0, lu: 0, bogen: 0, zorn: 0, auf: 0, sw: 0, nass: 0, takt: [.9, 3.2], weit: 1, atem: 1, beb: 0 };
const GEFUEHL = {
  Ruhe: {},
  Freude: { hoch: .05, kh: .05, nick: -7, schief: 5, lu: 0, bogen: .50, lo: 0, auf: .30, sw: 12, takt: [.35, 1.1], weit: .8, atem: 1.4 },
  Neugier: { hoch: .08, vor: 9, kh: .11, nick: 3, schief: 24, au: .12, sw: 6, takt: [.45, 1.3], weit: 1.25 },
  Überraschung: { hoch: .13, vor: -5, kh: .15, nick: -5, fl: .55, au: 1, auf: .75, sw: 16, takt: [1.2, 2.4], weit: .35, atem: 1.8 },
  Ärger: { hoch: -.05, vor: 10, kh: -.04, dick: .10, fl: 1.32, nick: 5, lo: .46, lu: .22, zorn: .42, auf: .12, sw: 18, takt: [.7, 1.8], weit: .55, atem: 1.7 },
  Trauer: { hoch: -.06, vor: 10, kh: -.08, dick: .03, fl: 1.1, nick: 11, schief: -7, lo: .36, lu: .05, zorn: -.42, sw: -14, nass: 1, takt: [2.4, 5], weit: .45, atem: .65 },
  Angst: { hoch: .20, vor: -9, kh: .18, dick: -.045, fl: .35, nick: 4, au: .72, lu: .10, zorn: -.20, sw: -8, nass: .35, takt: [.22, .7], weit: 1.35, atem: 2.6, beb: 1 },
  Müde: { hoch: -.07, vor: 5, kh: -.07, dick: .085, fl: 1.3, nick: 6, schief: 6, lo: .80, lu: .34, sw: -8, takt: [3.5, 7], weit: .25, atem: .5 } };
let nassW = 0, G = { ...RUHE }, gName = 'Ruhe'; const BEWEGUNGEN = ['Lebendig', 'Still', 'Singen', 'Wippen', 'Flattern'], lenk = { x: 0, y: 0, ix: 0, iy: 0 }, blick = { x: 0, y: 0, ix: 0, iy: 0 };
/* Ausdruck = eingestelltes Gefuehl, anteilig ueberblendet mit der erkannten Mimik */
function mischG() { const o = GE.an ? Object.entries(GE.w).filter(x => x[1] > .001) : [], su = o.reduce((a, x) => a + x[1], 0), L_ = [[gName, Math.max(0, 1 - su)], ...o.map(([n, x]) => [n, su > 1 ? x / su : x])], a = Math.max(E_.koerper.ausdruck, Math.min(1.4, E_.koerper.ausdruck * (1 + .28 * Math.min(1, su) * E_.gesicht.mimik))); for (const k in RUHE) { if (k === 'takt') continue; let z = 0; for (const [n, x] of L_) z += (GEFUEHL[n][k] ?? RUHE[k]) * x; G[k] = RUHE[k] + (z - RUHE[k]) * a } G.takt = GEFUEHL[gName].takt || RUHE.takt }
/* Federn: jeder Kanal x mit Tempo f (Hz) und Daempfung d */
const feder = (f, d, x = 0) => ({ x, v: 0, z: x, f, d }), schritt = (F, dt) => { const w = F.f * 6.2832; F.v += ((F.z - F.x) * w * w - 2 * F.d * w * F.v) * dt; F.x += F.v * dt };
const S = { hoch: feder(3.6, .42), vor: feder(3.0, .55), seit: feder(3.2, .5), gier: feder(3.4, .62), kh: feder(5, .6), dick: feder(2.6, .55), fl: feder(3.2, .7, 1), dreh: feder(7.5, .74), nick: feder(7.5, .70), schief: feder(7, .66), au: feder(6, .5), lo: feder(7, .8), lu: feder(7, .8), bogen: feder(7, .7), zorn: feder(6, .8), auf: feder(9, .7), sw: feder(6, .38), swg: feder(6, .4) };
/* Wabbelbauch: weiche Massen, die der Bewegung hinterherschwingen */
const W = { ux: feder(2.7, .15), uy: feder(3.1, .15), uz: feder(2.7, .15), ox: feder(3.7, .19), oy: feder(4.1, .19), oz: feder(3.7, .19), r: feder(3.3, .15), zw: feder(2.9, .17) }; let wabbel = .8;   // Staerke des Nachschwingens, 1 = Entwurf 5
/* ---------- Webcam: Signale aus vogel_gesicht.js. Der Kopf der Person ist eine kleine Abweichung von der eingestellten Ansicht */
const GE = { ziel: null, an: 0, w: {} }, fd = {};
const folgeFeder = (n, ziel_, tau, dt) => { const f = fd[n] ??= { x: 0, v: 0 }, o = 2 / tau, a = o * dt, e_ = 1 / (1 + a + .48 * a * a + .235 * a * a * a), d = f.x - ziel_, h = (f.v + o * d) * dt; f.v = (f.v - o * h) * e_; return f.x = ziel_ + (d + h) * e_ };   // kritisch gedämpft: kein Ruck, kein Überschwingen
const sanft = (x, m) => m * Math.tanh(x / m), tot = (x, d) => Math.sign(x) * Math.max(0, Math.abs(x) - d);
/* Vogel statt Wal: Der Kopf haelt still und ruckt schnell nach, sobald die Person weit genug weg ist, mit kleinem Ueberschwingen. Traegheit 0 = fast direkt, 1 = groessere, seltenere Rucke; langsam schwebend wird es nie.
   Der Koerper dreht einen Moment spaeter nach. Gefuehle schalten schnell um und loesen beim Erkennen eine kleine Reaktion aus */
const RK = { gier: 0, nick: 0, roll: 0, t: 9, rest: 0, an: {}, seit: 9 }, KF = { gier: feder(10, .52), nick: feder(10, .55), roll: feder(9, .55) };
const JUBEL = { Freude: () => { flattern(2); S.hoch.v += 1.2 }, Überraschung: () => { S.hoch.v += 2.4; S.kh.v += 1.5; fluegel('L', 1); fluegel('R', 1); spaeter(.55, () => { fluegel('L', 0); fluegel('R', 0) }) }, Ärger: () => { stoss(-.7, .9); S.hoch.v -= 1.1 }, Trauer: () => stoss(-.6, .4) };
function folgeGesicht(dt) { const z = GE.ziel, st = E_.gesicht, a = st.staerke * 2, tr = klemm(st.traegheit, 0, 1), q_ = z || {}, g_ = n => q_[n] || 0; GE.an = klemm(folgeFeder('an', z ? 1 : 0, .28, dt), 0, 1);
  if (GE.an < .001 && !z) { GE.an = 0; for (const n in fd) fd[n].x = fd[n].v = 0; for (const n in KF) RK[n] = KF[n].x = KF[n].v = KF[n].z = 0; for (const n in GE.w) GE.w[n] = 0; RK.an = {}; return }
  const zi = { gier: sanft(g_('gier') * .58 * a, 36), nick: sanft(g_('nick') * .50 * a, 20), roll: sanft(g_('roll') * .55 * a, 24) }, weg = Math.hypot(zi.gier - RK.gier, (zi.nick - RK.nick) * 1.3, (zi.roll - RK.roll) * 1.1);
  RK.t += dt; RK.rest = weg > .5 ? RK.rest + dt : 0;
  if (ruhig) for (const n in KF) KF[n].x = folgeFeder('k' + n, zi[n], .12, dt);
  else { if (weg > .4 + 4.6 * tr && RK.t > .02 + .16 * tr || RK.rest > .10 + .35 * tr) { for (const n in KF) RK[n] = KF[n].z = zi[n]; if (weg > 8) S.hoch.v += .30 * Math.min(1, weg / 24); RK.t = RK.rest = 0 }
    const m = Math.max(1, Math.ceil(dt / .006)); for (const n in KF) { KF[n].f = 11 - 3 * tr; for (let i = 0; i < m; i++) schritt(KF[n], dt / m) } }
  GE.gier = KF.gier.x * GE.an; GE.nick = KF.nick.x * GE.an; GE.roll = KF.roll.x * GE.an; GE.koerper = folgeFeder('koerper', RK.gier, .16 + .14 * tr, dt) * GE.an;
  GE.bx = folgeFeder('bx', klemm(tot(g_('gier') + g_('bx') * 35, 4), -48, 48), .02 + .07 * tr, dt); GE.by = folgeFeder('by', klemm(tot(g_('nick') + g_('by') * 22, 5), -30, 30), .02 + .07 * tr, dt);
  for (const n of ['lidL', 'lidR']) GE[n] = folgeFeder(n, g_(n), .03, dt) * GE.an; GE.mund = folgeFeder('mund', g_('mund'), .045, dt) * GE.an; RK.seit += dt;
  for (const n in JUBEL) { const w = sst(.08, .52, q_.w?.[n] || 0); GE.w[n] = klemm(folgeFeder('w' + n, w * Math.min(1, st.mimik * 1.2), .035 + .12 * tr, dt) * GE.an, 0, 1); if (w > .6 && !RK.an[n]) { RK.an[n] = 1; if (!ruhig && RK.seit > 1.2 && st.mimik > .15) { RK.seit = 0; JUBEL[n]() } } else if (w < .2) RK.an[n] = 0 } }

const B = { dreh: 0, nick: 0, schief: 0, gier: 0, seit: 0, warte: 1, folge: 9, blinz: 2, bt: 9, schuett: 9, extra: 9, extraArt: '', zuck: 9, zuckS: 'L', tsch: 9, wart2: 6, plust: 9, zwink: 9, leben: true }; let zeit = 0, augenHand = null, schnabelHand = null;
const F = { L: { auf: 0, t: 9 }, R: { auf: 0, t: 9 } }; let puls = 9; const nach = [];
const spaeter = (t, f) => nach.push([zeit + t, f]);
function fluegel(s, auf) { auf = +!!auf; if (F[s].auf !== auf) { F[s].auf = auf; F[s].t = ruhig ? 9 : 0; if (!ruhig) puls = 0 } }
const stoss = (y, r = 0, x = 0, z = 0) => { if (ruhig) return; W.uy.v += y; W.oy.v += y * .7; W.r.v += r; W.ux.v += x; W.ox.v += x * .8; W.uz.v += z; W.oz.v += z * .8 };
function flattern(n = 4) { if (ruhig) return; for (let i = 0; i < n; i++) { spaeter(i * .30, () => { fluegel('L', 1); fluegel('R', 1); S.hoch.v += 1.1 }); spaeter(i * .30 + .16, () => { fluegel('L', 0); fluegel('R', 0); S.hoch.v -= .8 }) } }
function schuetteln() { if (B.schuett < 1.5) return; B.schuett = 0; B.warte = Math.max(B.warte, 1.6) }
function plustern() { B.plust = 0; stoss(-.6, .8) }
function zwitschern() { B.tsch = 0; S.hoch.v += .9; B.warte = Math.max(B.warte, 1.4) }
function gefuehl(n) { const vor = gName; gName = n; mischG(); nach.length = 0; for (const s of 'LR') fluegel(s, 0); B.dreh = B.nick = B.schief = 0; B.warte = zuf(...G.takt) + .5; B.extra = 0; if (ruhig || vor === n && n === 'Ruhe') return;
  if (n === 'Freude') { flattern(3); S.hoch.v += 1.6 } if (n === 'Überraschung') { S.hoch.v += 3.2; S.kh.v += 2; fluegel('L', 1); fluegel('R', 1); spaeter(.75, () => { fluegel('L', 0); fluegel('R', 0) }) }
  if (n === 'Ärger') { stoss(-.8, 1.0); S.hoch.v -= 1.2; spaeter(.35, () => fluegel(Math.random() < .5 ? 'L' : 'R', 1)); spaeter(.85, () => { fluegel('L', 0); fluegel('R', 0) }) } if (n === 'Neugier') { S.vor.v += 1.2; B.schief = 0 } if (n === 'Angst') { S.hoch.v += 1.8; stoss(.7) } if (n === 'Trauer' || n === 'Müde') stoss(-.7, .5) }
/* Bewegung: Lebendig macht alles von selbst, die anderen legen eine Schleife darueber */
function schleifen(dt) { const b = E_.bewegung; if (ruhig || b === 'Lebendig' || b === 'Still' || (B.wart2 -= dt) > 0) return; if (b === 'Singen') { zwitschern(); B.wart2 = zuf(.95, 1.7) } else if (b === 'Wippen') { S.sw.v += 210; S.hoch.v += .9; B.wart2 = zuf(.55, 1.0) } else { flattern(2); B.wart2 = zuf(.9, 1.5) } }
/* Vogelverhalten: Kopf ruckt und steht dann still, Koerper setzt sich spaeter nach, dazwischen kleine Gesten */
function verhalten(dt) { schleifen(dt); if (!B.leben || ruhig) return; const le = E_.koerper.lebhaft * (1 - .92 * GE.an); if (le < .05) { B.dreh *= 1 - Math.min(1, dt * 3); B.nick *= 1 - Math.min(1, dt * 3); B.schief *= 1 - Math.min(1, dt * 3); return } B.warte -= dt * le; B.folge -= dt; const frei_ = E_.bewegung === 'Lebendig'; if (frei_) B.wart2 -= dt * le;
  if (B.warte < 0) { const w = G.weit, alt = B.dreh; let n = 0; do { B.dreh = zuf(-52, 52) * w } while (Math.abs(B.dreh - alt) < 14 * w && n++ < 8); B.nick = zuf(-9, 9) * w; B.schief = (Math.random() < .35 ? zuf(-22, 22) : zuf(-5, 5)) * w; B.warte = zuf(...G.takt); if (Math.random() < .28) B.warte = zuf(.14, .3); B.folge = zuf(.18, .5); if (Math.random() < .3 && B.bt > .5) B.bt = 0 }
  if (B.folge < 0) { B.folge = 1e9; const g = B.dreh * .30; if (Math.abs(g - B.gier) > 5) { S.hoch.v += .55; S.swg.v += (g - B.gier) * .12 } B.gier = g; B.seit = B.dreh * .05 }
  if (frei_ && B.wart2 < 0) { B.wart2 = zuf(4, 9) / Math.min(1.5, Math.max(.6, G.atem)); const r = Math.random(); if (gName === 'Freude') r < .35 ? flattern(2) : r < .7 ? zwitschern() : S.hoch.v += 1.5; else if (gName === 'Angst') r < .5 ? (S.hoch.v -= 1.6) : (B.zuck = 0); else if (gName === 'Müde') { if (r < .5) { S.nick.v += 90; spaeter(.5, () => { S.kh.v += 1.6; S.nick.v -= 160; B.bt = 0 }) } } else if (gName === 'Ärger') r < .5 ? (S.hoch.v -= 1.5, stoss(-.5, .7)) : schuetteln(); else if (r < .34) schuetteln(); else if (r < .62) { B.zuck = 0; B.zuckS = Math.random() < .5 ? 'L' : 'R' } else if (r < .82) { S.sw.v += 190 } else if (gName !== 'Trauer') zwitschern() } }
/* Wind: ab und zu eine Boee. Stiel und Bluete haben eigene Federn und pendeln aus. Der Koerper geht mit dem Stiel mit, der Kopf bleibt im Raum stehen und zuckt erst nach, wenn der Abstand zu gross wird */
const WI = { y: feder(.62, .10), z: feder(.52, .11), by: feder(.98, .075), bz: feder(.84, .085) }, HALT_ = { y: feder(8, .82), z: feder(8, .82), t: 9 }; let boe = null, ruhe_ = zuf(5, 9); const sitz = { y: 0, z: 0, wy: 0, wz: 0, ky: 0, kz: 0 };
function windstoss(s = 1) { if (!ruhig) boe = { t: 0, d: zuf(1.3, 2.1), y: (Math.random() < .65 ? -1 : 1) * zuf(.75, 1) * s, z: (Math.random() < .5 ? -1 : 1) * zuf(.5, 1) * s }; ruhe_ = zuf(10, 25) }
function wind(dt) { const m = klemm(+(E_.koerper.wind ?? 1) || 0, 0, 2); if (B.leben && m > 0 && E_.bewegung === 'Lebendig' && (ruhe_ -= dt) < 0) windstoss();
  let f = 0; if (boe) { boe.t += dt; if (boe.t > boe.d) boe = null; else f = m * sq(Math.sin(Math.PI * boe.t / boe.d)) }
  WI.y.z = .125 * f * (boe?.y || 0); WI.z.z = .15 * f * (boe?.z || 0); WI.by.z = .085 * f * (boe?.y || 0); WI.bz.z = .11 * f * (boe?.z || 0); const n = Math.max(1, Math.ceil(dt / .008)); for (let i = 0; i < n; i++) for (const k in WI) schritt(WI[k], dt / n);
  if (ruhig) for (const k in WI) WI[k].x = WI[k].v = 0; const y = WI.y.x, z = WI.z.x, by = WI.by.x, bz = WI.bz.x; SU.wind.value.set(y, z, by, bz);
  for (const g of TRAG) { const o = g.userData.o, u = klemm((o.x + 9) / 12.7, 0, 1), w = u ** 2.4, w1 = 2.4 * u ** 1.4 / 12.7, q = Math.max(o.x, 0), v = q * q / 13.69, v1 = q / 6.845; g.position.set(o.x, o.y + y * w + by * v, o.z + z * w + bz * v); g.rotation.set(0, -(z * w1 + bz * v1), y * w1 + by * v1) }
  sitz.y = y * .438; sitz.z = z * .438; sitz.wy = y * .23; sitz.wz = -z * .30; const vy = WI.y.v * .438, vz = WI.z.v * .438;
  HALT_.t += dt; const weg_ = Math.hypot(sitz.y - HALT_.y.z, sitz.z - HALT_.z.z), still = Math.hypot(sitz.y, sitz.z) < .008 && Math.hypot(vy, vz) < .03; if (weg_ > .04 && HALT_.t > .22 || still && weg_ > .001) { HALT_.t = 0; HALT_.y.z = still ? 0 : sitz.y + vy * .10; HALT_.z.z = still ? 0 : sitz.z + vz * .10 }
  for (let i = 0; i < n; i++) { schritt(HALT_.y, dt / n); schritt(HALT_.z, dt / n) } if (ruhig) HALT_.y.x = HALT_.z.x = 0; sitz.ky = klemm(HALT_.y.x - sitz.y, -.13, .13); sitz.kz = klemm(HALT_.z.x - sitz.z, -.13, .13) }
const mundWert = () => { const st = E_.stimme, x = Math.max(klemm(stimme.mund * st.ausschlag * Math.min(1, aktiv * 1.3), 0, 1.1) * (1 - .4 * GE.an), GE.an ? klemm(GE.mund * st.ausschlag, 0, 1.1) : 0); return Math.max(x, handWeich) };
let mAlt = null;
function rig(dt) { zeit += dt; wind(dt); mischG(); wabbel = E_.koerper.wabbeln; for (const [o, f] of [[lenk, 5], [blick, 9]]) { const a = 1 - Math.exp(-dt * f); o.ix += (o.x - o.ix) * a; o.iy += (o.y - o.iy) * a } for (let i = nach.length; i--;) if (nach[i][0] <= zeit) { const f = nach[i][1]; nach.splice(i, 1); f() } verhalten(dt); for (const k of ['schuett', 'extra', 'zuck', 'tsch', 'bt', 'plust', 'zwink']) B[k] += dt;
  if (!ruhig && (B.blinz -= dt) < 0) { B.blinz = zuf(1.6, 5); B.bt = 0 }
  const sch = B.schuett < .95 ? Math.sin(B.schuett / .95 * Math.PI) : 0, wel = Math.sin(B.schuett * 2 * Math.PI * 8.5) * sch, vor = sst(0, .22, B.schuett) * (1 - sst(1.0, 1.9, B.schuett)) + sst(0, .35, B.plust) * (1 - sst(1.5, 2.6, B.plust)), mu = mundWert(), kontakt = GE.an * E_.gesicht.blick * klemm((((ist.winkel + 540) % 360 + 360) % 360 - 180) * .8, -46, 46);
  S.hoch.z = G.hoch - .02 * vor + .17 * lenk.iy; S.vor.z = G.vor; S.seit.z = B.seit; S.gier.z = B.gier + G.dreh * .3 + lenk.ix * 38 + kontakt * .35; S.kh.z = G.kh - .03 * vor; S.dick.z = G.dick + .06 * vor; S.fl.z = G.fl + .75 * vor;
  S.dreh.z = B.dreh * .70 + G.dreh + blick.ix * 48 + kontakt * .6; S.nick.z = G.nick + B.nick - blick.iy * 20 - mu * 7 * E_.stimme.kopf; S.schief.z = G.schief * (gName === 'Neugier' && B.dreh < 0 ? -1 : 1) + B.schief; S.au.z = augenHand ?? G.au; S.lo.z = augenHand ? 0 : G.lo; S.lu.z = augenHand ? 0 : G.lu; S.zorn.z = G.zorn; S.bogen.z = augenHand ? 0 : G.bogen; S.sw.z = G.sw;
  const ts = B.tsch < .85 ? Math.max(0, Math.sin(B.tsch * 2 * Math.PI * 4.7)) : 0; S.auf.z = schnabelHand ?? Math.max(G.auf * (1 - .8 * Math.max(aktiv, GE.an * .85)) * (1 + Math.min(handWeich, 0)), ts, mu); S.swg.z = 0;
  if (ruhig) for (const k in S) { S[k].x = S[k].z; S[k].v = 0 } else { const n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) for (const k in S) schritt(S[k], h) }
  puls += dt; const kn = puls > 1.6 ? 0 : (puls < .07 ? -.045 * Math.sin(puls / .07 * Math.PI / 2) : -.045 * Math.exp(-(puls - .07) * 6.5) * Math.cos((puls - .07) * 25));
  const at = ruhig ? 0 : Math.sin(zeit * 6.2832 * .62 * G.atem), beb = ruhig ? 0 : G.beb * Math.sin(zeit * 6.2832 * 13) * (.6 + .4 * Math.sin(zeit * 2.1)), dh = klemm(S.hoch.x, -.24, .28), hy = 1 + dh * .72 + kn + ts * .012;
  leib.scale.set(1 / Math.sqrt(hy), hy, 1 / Math.sqrt(hy)); leib.rotation.set((S.vor.x) / 57.3, (S.gier.x + beb * .35 + (GE.koerper || 0) * .35) / 57.3, (-S.seit.x + wel * 1.6 - (GE.roll || 0) * .25) / 57.3 + sitz.wy); leib.position.set(beb * .004, sitz.y, sitz.z);
  RG.plus.value = S.dick.x + .009 * at; FU.lang.value = klemm(E_.koerper.flaum * S.fl.x * (1 + Math.abs(kn) * 2.5), .25, 2.1); RG.hebe.value.set(0, S.kh.x + .004 * at + sitz.ky / hy, Math.max(0, S.vor.x) * .004 + sitz.kz * Math.sqrt(hy));
  eu.set((S.nick.x - ts * 5 - S.vor.x * .55 - (GE.nick || 0) * 1.1) / 57.3, (S.dreh.x + wel * 15 + (GE.gier || 0) * 1.15) / 57.3, (-S.schief.x + wel * 7 - (GE.roll || 0) * 1.3) / 57.3 - sitz.wy); q2.setFromEuler(eu); { const w = 2 * Math.acos(klemm(q2.w, -1, 1)), s = Math.sqrt(1 - q2.w * q2.w); RG.wink.value = w; s > 1e-4 ? RG.achse.value.set(q2.x / s, q2.y / s, q2.z / s) : RG.achse.value.set(0, 1, 0) }
  /* Bauch: haengt mit Federn an der Koerpermitte; Beschleunigung der Mitte laesst ihn nachschwingen */
  if (!ruhig && dt > 0) { const m = [Math.sin((S.seit.x - wel * 1.6) / 57.3) * 1.1, hy + S.kh.x * .25 + sitz.y, Math.sin(S.vor.x / 57.3) * 1.1 + sitz.z, (S.gier.x + S.dreh.x * .22 + wel * 5) / 57.3]; if (mAlt) { const d = m.map((x, i) => klemm(x - mAlt[i], -.05, .05)); for (const [n, i, g] of [['ux', 0, 1.3], ['ox', 0, .8], ['uy', 1, 1.5], ['oy', 1, .9], ['uz', 2, 1.3], ['oz', 2, .8]]) W[n].x -= d[i] * g; W.r.x -= d[1] * .55; W.zw.x -= d[3] * .8 } mAlt = m; const n = Math.max(1, Math.ceil(dt / .006)), h = dt / n; for (let i = 0; i < n; i++) for (const k in W) schritt(W[k], h); for (const k in W) { const g = k === 'r' ? .10 : k === 'zw' ? .20 : .13; if (Math.abs(W[k].x) > g) { W[k].x = Math.sign(W[k].x) * g; W[k].v *= .5 } } }
  RG.wu.value.set(W.ux.x, W.uy.x, W.uz.x).multiplyScalar(wabbel); RG.wo.value.set(W.ox.x, W.oy.x, W.oz.x).multiplyScalar(wabbel); RG.wab.value = W.r.x * wabbel; RG.zwirn.value = W.zw.x * wabbel;
  kopf.quaternion.copy(q2); kopf.position.copy(RG.dreh.value).applyQuaternion(q2).negate().add(RG.dreh.value).add(RG.hebe.value);
  /* Augen, Lider, Schnabel */
  nassW += (G.nass - nassW) * (ruhig ? 1 : 1 - Math.exp(-dt * 5)); U.nass.value = nassW * (ruhig ? 1 : 1 + .14 * Math.sin(zeit * 3.1));
  lidBogen.value = S.bogen.x * (1 - (B.bt < .16 && GE.an < .5 ? 1 : 0)); const a = klemm(S.au.x, 0, 1.15), bl0 = B.bt < .16 ? Math.sin(B.bt / .16 * Math.PI) * (1 - GE.an) : 0, gr = 1 + .32 * a; U.iris.value = 1.7 - 1.0 * Math.min(a, 1.05); U.pup.value = Math.max(.35, .92 - .57 * a);
  const cq = Math.cos(ist.winkel * R), sq_ = Math.sin(ist.winkel * R);
  for (const s of 'LR') { const m_ = s === 'L' ? 1 : -1; let lid = 0; if (GE.an) lid = Math.abs(sq_) < .35 ? (m_ * cq < 0 ? GE.lidL : GE.lidR) : m_ * sq_ > 0 ? Math.max(GE.lidL, GE.lidR) : Math.min(GE.lidL, GE.lidR); const bl = Math.max(bl0, lid, s === (sq_ < 0 ? 'R' : 'L') && B.zwink < .55 ? Math.sin(B.zwink / .55 * Math.PI) ** .5 : 0);
    /* Je mehr Augenweiss, desto weiter drehen beide Pupillen zum Schnabel nach vorn. Der freie Blick bewegt beide Augen gemeinsam */
    O['Auge' + s].quaternion.setFromEuler(eu.set((VORN.y * Math.min(a, 1) - (blick.iy * 7 + (GE.an && GE.by * .25)) * Math.min(1, .3 + a)) * R, (-m_ * VORN.x * Math.min(a, 1) + (blick.ix * 9 + (GE.an && GE.bx * .22)) * Math.min(1, .3 + a)) * R, 0)).multiply(Q0['Auge' + s]);
    const lo = klemm(Math.max(S.lo.x, bl * 1.02), 0, 1.02), lu = klemm(Math.max(S.lu.x, bl * .98), 0, 1), v = s === 'L' ? 1 : -1; dreh('Lid_oben' + s, -(.72 + .48 * a) * (1 - lo) + .16 * lo, v * S.zorn.x * (1 - bl)); dreh('Lid_unten' + s, (.80 + .37 * a) * (1 - lu) + .12 * lu); for (const n of ['Auge', 'Lid_oben', 'Lid_unten']) { const o = O[n + s]; o.scale.setScalar(n === 'Auge' ? gr : gr * (1 - .035 * a)); o.position.copy(P0[n + s]).addScaledVector(_q.set(0, 0, 1).applyQuaternion(Q0['Auge' + s]), (n === 'Auge' ? .035 : .010) * a) } }
  const sa = klemm(S.auf.x, 0, 1.1); dreh('Schnabel_unten', .50 * sa); dreh('Schnabel_oben', -.30 * sa); dreh('Zunge', .40 * sa);
  /* Schwanz und offene Fluegel sitzen starr auf der verformten Haut */
  { const o = O.Schwanz; o.position.copy(anker(P0.Schwanz, q)); o.quaternion.copy(q).multiply(q2.setFromEuler(eu.set(-S.sw.x / 57.3, (S.swg.x + wel * 9) / 57.3, 0))).multiply(Q0.Schwanz) }
  for (const s of 'LR') { const f = F[s]; f.t += dt; const v = f.t < .07, off = v ? !f.auf : f.auf, zu = O['Fluegel_zu' + s], of = O['Fluegel_auf' + s], ac = O['Achsel' + s]; zu.visible = !off; of.visible = ac.visible = !!off; FU.zu.value[s === 'L' ? 'x' : 'y'] = off ? 0 : 1;
    let k = 1; if (v) k = 1 - .45 * Math.sin(f.t / .07 * Math.PI / 2); else { const t = f.t - .07; k = 1 - .45 * Math.exp(-t * 11) * Math.cos(t * 34) } if (f.t > 2) k = 1;
    if (off) { for (const o of [of, ac]) { o.scale.setScalar(k); o.position.copy(anker(P0[o.name.replace('.', '')], q)); o.quaternion.copy(q).multiply(Q0[o.name.replace('.', '')]) } }
    else { const zk = B.zuck < .5 && B.zuckS === s ? Math.sin(B.zuck * 2 * Math.PI * 6) * Math.exp(-B.zuck * 5) : 0, p = 1 + (k - 1) * .12 + .035 * Math.abs(zk) + .02 * vor; zu.scale.set(p, p, p); zu.rotation.set(0, 0, 0); zu.quaternion.copy(q.setFromAxisAngle(X, zk * .10 + wel * .03)).multiply(Q0['Fluegel_zu' + s]); zu.updateMatrix(); LAGE[s].hin.value.copy(zu.matrix); LAGE[s].her.value.copy(zu.matrix).invert() } } }
function stups(r) { stoss(.9, -.9, r.x * 1.8, r.z * 1.8); S.hoch.v -= 1.0; S.vor.v += r.z * 60; S.seit.v += r.x * 60; B.bt = 0 }

/* Ansatz von Stiel und Kolben: laeuft weich ins Blatt aus, statt mit einer Kante aufzuliegen */
{ const m = M.Blatt.clone(), alt_ = M.Blatt.onBeforeCompile; m.transparent = true; m.polygonOffset = true; m.polygonOffsetFactor = m.polygonOffsetUnits = -2; m.onBeforeCompile = (s, r) => { alt_(s, r); s.fragmentShader = s.fragmentShader.replace('#include <opaque_fragment>', '#include <opaque_fragment>\nif(!gl_FrontFacing&&vY.z<.06)discard;gl_FragColor.a=vY.z<0.?smoothstep(.01,.42,-vY.z):smoothstep(.001,.05,vY.z);') };
  sc.traverse(o => { if (o.isMesh && /Blattansatz/.test(o.name)) { o.material = m; o.castShadow = false; o.renderOrder = 11 } }) }

/* ---------- Lichtfilter in alle Materialien haengen, weiche Deckung in volle Deckung wandeln ---------- */
sc.traverse(o => { const m = o.material; if (!m || !m.isMeshStandardMaterial || m.userData.gobo) return; m.userData.gobo = 1; const key = m.customProgramCacheKey === T.Material.prototype.customProgramCacheKey ? 'mat' + m.id : m.customProgramCacheKey(), alt = m.onBeforeCompile; m.onBeforeCompile = (s, r) => { alt.call(m, s, r); Object.assign(s.uniforms, GU) }; m.customProgramCacheKey = () => key });
/* Haarkanten schreiben Teildeckung ins Alpha. Jeder getroffene Bildpunkt wird verdoppelt, bis er voll deckt, danach erst kommt der weich auslaufende Stiel */
{ const p = new T.InstancedMesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, toneMapped: false, blending: T.CustomBlending, blendSrc: T.ZeroFactor, blendDst: T.OneFactor, blendSrcAlpha: T.DstAlphaFactor, blendDstAlpha: T.OneFactor, vertexShader: 'void main(){gl_Position=vec4(position.xy,0.,1.);}', fragmentShader: 'void main(){gl_FragColor=vec4(1.);}' }), 6); p.frustumCulled = false; p.renderOrder = 5; sc.add(p) }

/* ---------- Kamera: weich nachlaufend, beim Heranzoomen wandert der Blick zum Gesicht ---------- */
const AN = { Schräg: [-14, 6, 10.2, 1.3, 1.12], Vorn: [0, 4, 10.4, 1.45, 1.05], Seite: [-90, 4, 8.2, 0, 1.1], Hinten: [180, 10, 8.4, 0, 1.1], Gesicht: [-24, 4, 4.6, 0, 1.75], Blüte: [36, 12, 7, 3.8, .62], Oben: [-20, 52, 10.5, 1.1, .9], Weit: [-10, 5, 17, .2, .75] };
const KK = ['winkel', 'hoehe', 'abstand', 'x', 'y'], ist = { ...E_.kamera }, ziel = new T.Vector3(); let zeigen = false, dKam = 10;
const horcher = {}, melde = (n, x) => (horcher[n] || []).forEach(f => f(x));
function kameraLauf(dt) { const k = 1 - Math.exp(-dt * 5.5), z = E_.kamera; for (const n of KK) ist[n] += (z[n] - ist[n]) * k; const w = ist.winkel * R, e = ist.hoehe * R; dKam = ist.abstand * Math.max(1, 1.5 / cam.aspect, cam.aspect < 1 ? 1.85 / cam.aspect : 0);
  ziel.set(ist.x, ist.y, 0); cam.position.set(Math.sin(w) * Math.cos(e), Math.sin(e), Math.cos(w) * Math.cos(e)).multiplyScalar(dKam).add(ziel); cam.lookAt(ziel); cam.updateMatrixWorld();
  /* Stiel: er laeuft bis kurz vor den Bildrand und verliert sich dort, egal wie nah oder schraeg die Kamera steht; was naeher an die Kamera reicht als der Vogel, loest sich auf */
  const dv = Math.hypot(cam.position.x, cam.position.y - 1, cam.position.z); SU.nahe.value = dv; const vorn = Math.abs(Math.cos(w)), hw = dKam * Math.tan(14 * R) * cam.aspect, rand = klemm((hw - ist.x * Math.cos(w)) * 1.22, 2.7, 13.5), ende = rand * vorn + (1.6 + dv * .36) * (1 - vorn); SU.weite.value.set(ende * .30, ende) }
/* n: Name, Feld [winkel,hoehe,abstand,x,y] oder Objekt. sofort springt ohne Fahrt */
function kamera(n, sofort = false) { const a = typeof n === 'string' ? AN[n] : n; if (!a) return; const z = E_.kamera, neu = Array.isArray(a) ? Object.fromEntries(KK.map((k, i) => [k, a[i]])) : a; Object.assign(z, neu); z.winkel = ist.winkel + (((z.winkel - ist.winkel + 540) % 360 + 360) % 360 - 180); if (sofort) { Object.assign(ist, z); kameraLauf(0) } melde('kamera') }
const finger = new Map(); let griff = -1, kneif = 0, weg = 0; const ray = new T.Raycaster(), rp = new T.Vector2(), pv = new T.Vector3(); cv.style.touchAction = 'none';
cv.addEventListener('pointerdown', ev => { try { cv.setPointerCapture(ev.pointerId) } catch { } finger.set(ev.pointerId, [ev.clientX, ev.clientY]); griff = -1; if (finger.size === 1) weg = 0; else weg = 99;
  if (zeigen) { const b = cv.getBoundingClientRect(); let mn = 30; quellen.forEach((q_, i) => { pv.copy(q_.h.position).project(cam); const d = Math.hypot((pv.x * .5 + .5) * b.width + b.left - ev.clientX, (.5 - pv.y * .5) * b.height + b.top - ev.clientY); if (pv.z < 1 && d < mn) { mn = d; griff = i } }) } });
cv.addEventListener('pointermove', ev => { const a = finger.get(ev.pointerId); if (!a) return; const dx = ev.clientX - a[0], dy = ev.clientY - a[1]; finger.set(ev.pointerId, [ev.clientX, ev.clientY]); weg += Math.hypot(dx, dy);
  if (finger.size > 1) { const [p, r] = [...finger.values()], d = Math.hypot(p[0] - r[0], p[1] - r[1]); if (kneif) zoom(kneif / d); kneif = d; return }
  if (griff >= 0) { const l = E_.lichter[griff], vorn = Math.cos((l.winkel - ist.winkel) * R) > 0 ? 1 : -1; l.winkel = ((l.winkel + dx * .35 * vorn + 540) % 360 + 360) % 360 - 180; l.hoehe = klemm(l.hoehe - dy * .3, -60, 88); setzeWelt(); melde('licht', griff); return }
  E_.kamera.winkel -= dx * .32; E_.kamera.hoehe = klemm(E_.kamera.hoehe + dy * .25, -28, 72); melde('kamera') });
for (const n of ['pointerup', 'pointercancel']) cv.addEventListener(n, ev => { if (!finger.delete(ev.pointerId)) return; kneif = 0; if (griff >= 0) melde('fertig'); else if (n === 'pointerup' && weg < 6) { const r = cv.getBoundingClientRect(); rp.set((ev.clientX - r.left) / r.width * 2 - 1, 1 - (ev.clientY - r.top) / r.height * 2); ray.setFromCamera(rp, cam); if (ray.intersectObject(K, false).length) stups(ray.ray.direction) } griff = -1 });
function zoom(f) { const z = E_.kamera; z.abstand = klemm(z.abstand * f, 3, 24); if (z.x < 2.6) { const n = 1 - sst(4.4, 9.5, z.abstand); z.x = 1.3 * (1 - n); z.y = 1.12 + .63 * n } melde('kamera') }
cv.addEventListener('wheel', ev => { ev.preventDefault(); zoom(Math.exp(klemm(ev.deltaY, -120, 120) * .0016)) }, { passive: false });
let br = 0, ho = 0, fest = 0; function groesse() { if (fest) return; const b = cv.clientWidth, h = cv.clientHeight; if (!b || !h || b === br && h === ho) return; br = b; ho = h; rd.setPixelRatio(Math.min(devicePixelRatio, 2)); rd.setSize(b, h, false); cam.aspect = b / h; cam.updateProjectionMatrix() }

/* ---------- Stimme: Lautstaerke -> Schnabel. Quelle ist eine Datei oder das Mikrofon ---------- */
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
let hand = 0, handWeich = 0, aktiv = 0;
function hoere(dt) { let z = 0; const st = E_.stimme;
  if (stimme.art === 'datei' && stimme.el && !stimme.el.paused) { const p = stimme.el.currentTime * 60, i = p | 0; z = (stimme.kurve[i] ?? 0) * (1 - p + i) + (stimme.kurve[i + 1] ?? 0) * (p - i) }
  else if (stimme.art === 'text') z = klemm(stimme.text?.() || 0, 0, 1);
  else if (stimme.art === 'mikrofon') { an.getFloatTimeDomainData(puffer); let s = 0; for (const x of puffer) s += x * x; const r = Math.sqrt(s / puffer.length);
    boden += (r - boden) * (r < boden ? 1 - Math.exp(-dt * 6) : 1 - Math.exp(-dt * .15)); spitze = Math.max(r, spitze * Math.exp(-dt * .12), boden * 5, .012); z = klemm((r - boden * 1.6) / (spitze - boden * 1.6), 0, 1) }
  z = z < st.schwelle ? 0 : Math.pow((z - st.schwelle) / (1 - st.schwelle), .75); stimme.pegel = z;
  const auf = 1 - Math.exp(-dt / (.012 + .05 * st.weich)), zu = 1 - Math.exp(-dt / (.035 + .16 * st.weich)); stimme.mund += (z - stimme.mund) * (z > stimme.mund ? auf : zu);
  const laeuft = stimme.art === 'mikrofon' || stimme.art === 'text' || (stimme.art === 'datei' && !stimme.el.paused); aktiv += ((laeuft ? 1 : 0) - aktiv) * (1 - Math.exp(-dt * 4)); handWeich += (hand - handWeich) * (1 - Math.exp(-dt * 12)) }



/* ---------- Bildschleife ---------- */
const KH = window.VogelKopfhoerer?.({ T, sc, leib, K, biege, GU, FU, F, GLANZ, STUDIO, ruhig }); let alt = performance.now();
function fotoMass() { const b = BU.foto.value?.image; if (!b) return; const a = b.width / b.height; BU.fv.value.set(Math.min(1, cam.aspect / a), Math.min(1, a / cam.aspect), 0) }
/* Kameratiefe: der Hintergrund geht beim Zoomen nur einen Bruchteil mit; nah wird er deutlich weicher, fern klarer, aber nie ganz scharf */
function tiefe() { const h = E_.hintergrund, m = klemm(+(h.tiefe ?? 1) || 0, 0, 2), n = Math.log(10.2 / ist.abstand); BU.lupe.value = Math.exp(n * .24 * m); BU.weich.value = klemm(h.weich + .5 * n * m, Math.min(h.weich, .15), 1); const u = m * (.003 + .042 * Math.max(0, n)); HGU.value.set(u, u * cam.aspect) }
function male(t) { tiefe(); if (GU.fleckS.value > 0) { rd.setRenderTarget(flRT); rd.render(flSc, cam); rd.setRenderTarget(null) } baueSpiegel(t); BU.inv.value.multiplyMatrices(cam.matrixWorld, cam.projectionMatrixInverse); fotoMass(); quellen.forEach(q_ => { q_.h.visible = zeigen; q_.k.quaternion.copy(cam.quaternion) }); if (hg.visible) { const f = BU.fotoAn.value ? 1 : .5, b = Math.max(2, Math.round(cv.width * f)), h = Math.max(2, Math.round(cv.height * f)); if (hgRT.width !== b || hgRT.height !== h) hgRT.setSize(b, h); rd.setRenderTarget(hgRT); rd.render(hgSc, cam); rd.setRenderTarget(null) }
  rd.render(sc, cam) }
function bild(t) { const dt = klemm((t - alt) / 1000, 0, .05); alt = t; groesse(); BU.t.value += dt; windweg(BU.t.value); hoere(dt); folgeGesicht(dt); rig(dt); KH?.bild(dt); kameraLauf(dt); male(t); melde('bild', t) }
let takt = null; function hintergrundtakt(an_) { if (!an_) { takt?.terminate(); takt = null; return } if (takt) return; try { takt = new Worker(URL.createObjectURL(new Blob(['setInterval(()=>postMessage(0),33)']))); takt.onmessage = () => { if (document.hidden) bild(performance.now()) } } catch { } }

/* ---------- Schnittstelle ---------- */
const istFarbe = x => typeof x === 'string' && /^#[0-9a-f]{6}$/i.test(x), zahl = Number.isFinite;
const AKTION = { schütteln: schuetteln, zwitschern, flattern: () => flattern(4), plustern, flügel: () => { const n = +!F.L.auf; fluegel('L', n); fluegel('R', n); if (n) spaeter(1.4, () => { fluegel('L', 0); fluegel('R', 0) }) }, stupsen: () => stups(new T.Vector3(0, 0, -1)), blinzeln: () => B.bt = 0, windstoß: () => windstoss(1), zwinkern: () => B.zwink = 0, nicken: () => { B.warte = Math.max(B.warte, 1); for (let i = 0; i < 3; i++) spaeter(i * .22, () => S.nick.v += 420) }, kopfschütteln: () => { B.warte = Math.max(B.warte, 1.2); for (let i = 0; i < 5; i++) spaeter(i * .13, () => S.dreh.v += (i % 2 ? -1 : 1) * (i ? 1050 : 560)) } };
const SPANNE = { umgebung: [0, 2], belichtung: [.3, 2.2], spiegelung: [0, 4], schatten: [0, 1] };
const api = {
  S: E_, STIMMUNG, FARBWELTEN, BLUETEN, FARBEN, MOTIVE, FILTER, stimme, GEFUEHLE: Object.keys(GEFUEHL), BEWEGUNGEN, ANSICHTEN: Object.keys(AN), AKTIONEN: Object.keys(AKTION),
  auf: (n, f) => (horcher[n] ??= []).push(f), neu: setzeWelt,
  stimmung(n, eigene) { const s = eigene || (Object.hasOwn(STIMMUNG, n) && STIMMUNG[n]); if (!s) return; mische(E_, structuredClone(s)); if (E_.hintergrund.art === 'bild') E_.hintergrund.art = 'natur'; E_.stimmung = n; setzeWelt(); melde('alles') },
  farbwelt(n) { if (Object.hasOwn(FARBWELTEN, n)) { Object.assign(E_.farben, FARBWELTEN[n]); setzeFarben(); melde('alles') } }, bluete(n) { if (Object.hasOwn(BLUETEN, n)) { Object.assign(E_.farben, BLUETEN[n]); setzeFarben(); melde('alles') } },
  faerben(x) { for (const k in FARBEN) if (istFarbe(x?.[k])) E_.farben[k] = x[k]; setzeFarben(); melde('alles') },
  gefuehl(n) { if (Object.hasOwn(GEFUEHL, n)) { clearTimeout(kurzT); kurzT = 0; E_.gefuehl = n; gefuehl(n); melde('gefuehl') } }, bewegung(n) { if (BEWEGUNGEN.includes(n)) { E_.bewegung = n; B.wart2 = .1; B.leben = n !== 'Still'; if (!B.leben) B.dreh = B.nick = B.schief = B.gier = B.seit = 0; melde('bewegung') } },
  kurz({ gefuehl: g_, aktion, dauer = 1.5 } = {}) { if (aktion) api.aktion(aktion); if (Object.hasOwn(GEFUEHL, g_ ?? '')) { clearTimeout(kurzT); gefuehl(g_); kurzT = setTimeout(() => { kurzT = 0; gefuehl(E_.gefuehl) }, klemm(+dauer || 1.5, .2, 60) * 1000) } }, aktion(n) { if (Object.hasOwn(AKTION, n)) AKTION[n]() },
  lenken(x, y) { lenk.x = klemm(x, -1, 1); lenk.y = klemm(y, -1, 1) }, blick(x, y) { blick.x = klemm(x, -1, 1); blick.y = klemm(y, -1, 1) }, gesicht(z) { GE.ziel = z }, mund(x) { hand = klemm(x, -1, 1) },
  zoom, datei, abspielen, stopp, mikAn, mikAus, kamera,
  /* Beim Tierwechsel: alles anhalten und den Grafikspeicher freigeben */
  ende() { rd.setAnimationLoop(null); Object.assign(T.ShaderChunk, { shadowmap_pars_fragment, lights_fragment_begin }); hintergrundtakt(false); clearTimeout(kurzT); stopp(); if (stimme.el) URL.revokeObjectURL(stimme.el.src); ac?.close(); for (const n in horcher) delete horcher[n]; rd.dispose(); rd.forceContextLoss() },
  lichterZeigen(x) { zeigen = x }, hintergrundtakt, tonspur: () => { klang(); return ton.stream.getAudioTracks()[0] },
  async hintergrundbild(f) { const b = await createImageBitmap(f), m = Math.min(1, 2048 / Math.max(b.width, b.height)), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(b.width * m)); c.height = Math.max(1, Math.round(b.height * m)); c.getContext('2d').drawImage(b, 0, 0, c.width, c.height); b.close(); BU.foto.value?.dispose(); const t = new T.CanvasTexture(c); t.colorSpace = T.NoColorSpace; t.generateMipmaps = true; t.minFilter = T.LinearMipmapLinearFilter; BU.foto.value = t; E_.hintergrund.art = 'bild'; setzeWelt(); melde('alles') }, hatBild: () => !!BU.foto.value,
  einstellung() { const s = structuredClone(E_); for (const k of KK) s.kamera[k] = +s.kamera[k].toFixed(2); s.lichter.forEach(l => { for (const k of ['winkel', 'hoehe', 'staerke']) l[k] = +l[k].toFixed(2) }); return s },
  anwenden(s) { if (!s || typeof s !== 'object' || !Array.isArray(s.lichter) || s.lichter.length !== 3 || !s.hintergrund || !s.farben || !('brust' in s.farben)) throw Error('Das ist kein Einstellungscode der Vogel-Bühne.');
    if (![...s.lichter.map(l => l?.farbe), s.hintergrund.tief, s.hintergrund.mitte, s.hintergrund.akzent].every(istFarbe) || !s.lichter.every(l => [l.staerke, l.winkel, l.hoehe].every(zahl))) throw Error('Im Einstellungscode sind Farben oder Zahlen ungültig.');
    const alt_ = structuredClone(E_), { farben, ...rest } = s, pr = (z, v) => { for (const k in v) { if (!z || typeof z !== 'object') return; if (typeof v[k] === 'number') { if (!zahl(z[k])) z[k] = v[k] } else if (v[k] && typeof v[k] === 'object') { if (!z[k] || typeof z[k] !== 'object') z[k] = v[k]; else pr(z[k], v[k]) } else if (typeof z[k] !== typeof v[k]) z[k] = v[k] } }; mische(E_, rest); pr(E_, alt_); for (const k in SPANNE) E_[k] = klemm(E_[k], ...SPANNE[k]); for (const k in E_.gesicht) E_.gesicht[k] = klemm(E_.gesicht[k], 0, 1);
    const k = E_.kamera; k.abstand = klemm(k.abstand, 3, 24); k.hoehe = klemm(k.hoehe, -28, 72); k.x = klemm(k.x, -2, 5); k.y = klemm(k.y, -1, 3); if (!MOTIVE.includes(E_.hintergrund.motiv)) E_.hintergrund.motiv = 'Weich'; if (!FILTER.includes(E_.filter.art)) E_.filter.art = 'Ohne'; if (!istFarbe(E_.kopfhoerer.polster)) E_.kopfhoerer.polster = '#f28a1c'; E_.filter.groesse = klemm(E_.filter.groesse, .3, 4); if (!istFarbe(E_.hintergrund.flaeche)) E_.hintergrund.flaeche = '#d2dbb6'; if (!['natur', 'flaeche', 'transparent', 'bild'].includes(E_.hintergrund.art) || E_.hintergrund.art === 'bild' && !BU.foto.value) E_.hintergrund.art = 'natur';
    api.faerben(farben); setzeWelt(); { const n = Object.hasOwn(GEFUEHL, E_.gefuehl) ? E_.gefuehl : 'Ruhe'; if (n !== gName) api.gefuehl(n) } api.bewegung(BEWEGUNGEN.includes(E_.bewegung) ? E_.bewegung : 'Lebendig'); melde('alles') },
  sprechkurve(fps = 24) { if (!stimme.kurve) return null; const o = []; let m = 0; const st = E_.stimme; for (let i = 0; i < stimme.kurve.length; i++) { let z = stimme.kurve[i]; z = z < st.schwelle ? 0 : Math.pow((z - st.schwelle) / (1 - st.schwelle), .75); m += (z - m) * (1 - Math.exp(-1 / 60 / (z > m ? .012 + .05 * st.weich : .035 + .16 * st.weich))); o.push(m * st.ausschlag) } const n = Math.floor(o.length / 60 * fps); return { bilder_pro_sekunde: fps, schnabel: Array.from({ length: n }, (_, i) => +klemm(o[Math.round(i / fps * 60)] || 0, 0, 1).toFixed(3)) } },
  bild(breite = 3840, durchsichtig = false) { const h = Math.round(breite / cam.aspect), art = E_.hintergrund.art, z = zeigen; fest = 1; rd.setPixelRatio(1); rd.setSize(breite, h, false); zeigen = false; if (durchsichtig) { E_.hintergrund.art = 'transparent'; setzeWelt() } male(performance.now()); const p = new Promise(ok => cv.toBlob(ok, 'image/png')); zeigen = z; if (durchsichtig) { E_.hintergrund.art = art; setzeWelt() } fest = 0; br = 0; groesse(); male(performance.now()); return p },
  fluegel, schuetteln, zwitschern, flattern, plustern, stups: AKTION.stupsen, leben: v => api.bewegung(v ? 'Lebendig' : 'Still'), augen: v => augenHand = v, schnabel: v => schnabelHand = v,
  intern: { T, rd, sc, cam, O, bild, H, FU, F, S, W, B, RG, GU, BU, SU, GE, M, K, biege, KH, WI, HALT_, sitz, TRAG, G: () => G, leib, kopf, ist, quellen } };
let kurzT = 0;
groesse(); kamera('Schräg', true); setzeWelt(); rig(0); rd.setAnimationLoop(() => bild(performance.now()));
return api;
};
