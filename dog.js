/* The K9: a small 3D shepherd with real fur, drawn with plain WebGL. No library.
   dog-model.js holds one mesh with a baked shape per pose; this file blends the shapes, grows the fur and moves it.
   window.K9(canvas, options) returns { command(name) }, or null if WebGL is missing. */
(function () {
  var S = 2.5 / 32767, HS = 1.32;

  /* view: camera fixed, object turned. w' = view space with z toward the viewer negative */
  var VSH = [
    'precision highp float;',
    'uniform mat3 Rv;uniform vec3 Tv;uniform vec4 Pj;',
    'vec4 proj(vec3 w){vec3 v=Rv*w+Tv;float d=-v.z;return vec4(v.xy*Pj.xy,(d*(Pj.w+Pj.z)-2.*Pj.w*Pj.z)/(Pj.w-Pj.z),d);}'
  ].join('\n');
  var EASE = [
    'uniform float tt,lead;',
    'float ez(float z){float k=smoothstep(-1.1,.9,z);k=lead>0.?1.-k:k;float x=clamp(tt*1.4-.4*k,0.,1.);float y=1.-x;return 1.-y*y*y*(1.+1.6*x);}'
  ].join('\n');

  /* Light is worked out per point, not per pixel: the mesh is dense enough, and it keeps the fur cheap to draw. */
  var LIGHT = [
    'uniform vec3 L,L2,Eye,cTan,cDark,cCream;varying vec3 vM,vAd,vQ,vC;varying vec4 vF;varying vec2 vU;',
    'const mat3 TW=mat3(.80,.36,-.48,-.60,.48,-.64,0.,.80,.60);',
    'void light(vec3 p,vec3 n,vec3 T,float ao,float sh,float fur){vec3 V=normalize(Eye-p);',
    ' float d=dot(n,L);float df=clamp(d*.72+.28,0.,1.)*mix(.30,1.,sh);float sky=.5+.5*n.y;float fr=pow(1.-clamp(dot(n,V),0.,1.),3.);',
    ' vec3 li=vec3(1.42,1.28,1.06)*df+vec3(.30,.37,.52)*sky*ao+vec3(.32,.25,.16)*(1.-sky)*ao;',
    ' float th=dot(T,normalize(L+V));float sp=pow(max(1.-th*th,0.),24.)*fur*sh*.38*clamp(d+.3,0.,1.);',
    ' vec3 rim=vec3(1.,.80,.5)*clamp(dot(n,L2)+.2,0.,1.)*fr*1.5*ao;',
    ' vM=li*mix(.42,1.,ao)+sp*.5+rim*.7;vAd=vec3(sp*.05)+rim*.05+vec3(.5,.65,1.)*fr*.03*ao;}'
  ].join('\n');
  var V_BODY = [VSH, EASE, LIGHT,
    'attribute vec4 pa,pb,na,nb;attribute vec3 rq;attribute float id;',
    'uniform float h;uniform vec3 comb,neckOff,kick;uniform float breath,wag,shake,fl;',
    'float furlen(vec3 r,float i){',
    ' if(i<.5){float ruff=smoothstep(1.02,1.42,r.y+(r.z-.5)*.35)*smoothstep(.15,.5,r.z);float und=smoothstep(.95,.72,r.y);return .036+.044*ruff+.012*und;}',
    ' if(i<2.5)return mix(.007,.032,smoothstep(.45,1.02,r.y));',
    ' if(i<4.5)return mix(.007,.040,smoothstep(.42,.80,r.y))+.022*smoothstep(-.62,-.85,r.z)*smoothstep(.55,.8,r.y);',
    ' return .078*smoothstep(1.2,.95,r.y)+.03;}',
    'void main(){vec3 rs=rq*2.5;',
    ' float e=ez(rs.z);vec3 p=mix(pa.xyz,pb.xyz,e)*2.5;vec3 n=normalize(mix(na.xyz,nb.xyz,e));',
    ' float ao=mix(pa.w,pb.w,e),sh=mix(na.w,nb.w,e);',
    ' float nk=smoothstep(.62,.05,length(rs-vec3(0.,1.70,.84)));p+=neckOff*nk;',
    ' float rb=id<.5?exp(-pow(length((rs-vec3(0.,1.08,.25))/vec3(.4,.45,.5)),2.)):0.;p+=n*breath*rb;',
    ' float fr=smoothstep(-.3,.6,rs.z)*(id<.5?1.:.35);p+=kick*fr;',
    ' if(id>4.5){float w=clamp((1.12-rs.y)/.8,0.,1.);p.x+=wag*w*sqrt(w)*.42;p.z+=abs(wag)*w*w*.06;}',
    ' if(id>1.5&&id<2.5){float w=smoothstep(.8,.2,rs.y);p.y+=shake*w*.10;}',
    ' float len=furlen(rs,id)*fl;vec3 c=id<.5?comb:id>4.5?normalize(comb+vec3(0.,-.3,0.)):vec3(0.,-1.,-.25);c-=n*dot(c,n);',
    ' p+=n*len*h*.82+c*len*h*h*1.15;p.y=max(p.y,.004);',
    /* strand cells, turned and gently warped so no grid shows */
    ' vec3 st=id<.5?vec3(1.,.8,.42)*92.:id>4.5?vec3(66.,28.,66.):vec3(1.,.42,1.)*112.;',
    ' vQ=TW*(rs*st)+vec3(sin(rs.y*31.+rs.z*17.),sin(rs.z*29.+rs.x*23.),sin(rs.x*37.+rs.y*19.))*.9;',
    ' vU=id<.5?vec2(rs.z*9.+rs.x*5.,(rs.y+rs.x*.8)*34.):vec2(rs.y*9.,(rs.x+rs.z*.8)*34.);vU/=128.;',
    /* coat fields: >0 is dark (x) or cream (y) */
    ' float ax=abs(rs.x),A,B,st2=.85;float yb=1.07+.22*smoothstep(.18,.62,rs.z)-.03*smoothstep(-.2,-.7,rs.z);A=rs.y-yb;',
    ' if(id<.5){float na=.62+(rs.y-1.36)*.56;A=mix(A,(na-rs.z-.02)*.9,smoothstep(1.28,1.46,rs.y));B=max(.835-rs.y,min(rs.z-.78,min(1.49-rs.y,(.17-ax)*.8)));}',
    ' else if(id<4.5){B=max(min(.095-ax,.85-rs.y),(.20-rs.y)*.6);st2=.55;if(id>2.5)B=max(B,min(-rs.z-.80,rs.y-.55));A=max(A,(.028-rs.y)*2.);}',
    ' else{A=max(-.86-(1.14-rs.y)*.46-rs.z,.50-rs.y);B=0.;st2=.6;}',
    ' vF=vec4(A,B,st2,len);vC=cTan;',
    ' light(p,n,normalize(comb-n*dot(comb,n)+.001),ao,sh,1.);gl_Position=proj(p);}'
  ].join('\n');

  var FURF = [
    'precision highp float;',
    'uniform vec3 cTan,cDark,cCream;uniform float h;uniform sampler2D Nz;varying vec3 vM,vAd,vQ,vC;varying vec4 vF;varying vec2 vU;',
    'float hs(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}',
    /* one strand per cell; coverage at this layer, r = the strand's own random */
    'float strand(out float r){if(h<.001){r=.5;return 1.;}vec3 i=floor(vQ),f=fract(vQ)-.5;r=hs(i);f+=(fract(r*vec3(17.3,31.7,53.9))-.5)*.4;float R=.66*(1.-h/(.40+.60*fract(r*91.7)));return smoothstep(R,R-.30,length(f));}',
    'vec3 tone(vec3 c){c=c/(1.+.16*c);return pow(clamp(c,0.,1.),vec3(.4545));}'
  ].join('\n');
  var F_BODY = [FURF,
    'void main(){float r;float a=strand(r);if(a<.06)discard;',
    ' float n1=texture2D(Nz,vU).r-.5,n2=texture2D(Nz,vU*2.13+.37).r-.5;float j=n1*.17+n2*.07+(r-.5)*.035;',
    ' vec3 c=mix(vC,cCream,smoothstep(-.06,.10,vF.y+j)*vF.z);c=mix(c,cDark,smoothstep(-.05,.07,vF.x+j));',
    ' c*=mix(.86,1.13,r)*(1.+.34*n2)*mix(.55,1.06,h>.001?h:.14);',
    ' gl_FragColor=vec4(tone(c*vM+vAd)*a,a);}'
  ].join('\n');

  var V_HEAD = [VSH, LIGHT,
    'attribute vec4 pa,na;uniform mat3 Hm;uniform vec3 Hp;uniform float h,fl,kind,jw,earT;varying vec3 vN,vP;',
    'float bump(vec3 q,vec3 c,float r0,float r1){return smoothstep(r1,r0,length(q-c));}',
    'void main(){vec3 p=pa.xyz*2.5;vec3 n=normalize(na.xyz),nl=n;vec3 q=p/1.32;vec3 m=vec3(abs(q.x),q.yz);float ax=m.x;',
    ' float len=0.;if(kind<.5){len=.011+.040*smoothstep(.10,-.06,q.z)*smoothstep(.27,.18,q.y)+.020*smoothstep(.09,.0,q.y)*smoothstep(.16,.02,q.z);len*=mix(1.,.30,smoothstep(.17,.27,q.z));',
    '  float er=smoothstep(.28,.33,q.y);len=mix(len,.0085,er);len*=1.-bump(m,vec3(.083,.168,.196),.030,.050);len*=1.-bump(q,vec3(0.,.110,.437),.040,.056);}',
    ' else if(kind<1.5)len=.007*smoothstep(.37,.27,q.z);len*=fl;',
    ' vec3 c=vec3(0.,-.45,-.9);c-=n*dot(c,n);if(q.y>.30)c=vec3(0.,1.,0.)-n*n.y;p+=n*len*h*.8+c*len*h*h*1.1;',
    ' if(kind<.5&&q.y>.28){float w=(q.y-.28)*4.;p.x+=earT*w*.035;p.z-=abs(earT)*w*.03;}',
    ' if(kind>.5){float k=jw*(kind>1.5?.86:1.);vec3 o=vec3(0.,.045,.055)*1.32;float cs=cos(k),sn=sin(k);p-=o;p=vec3(p.x,cs*p.y-sn*p.z,sn*p.y+cs*p.z)+o;n=vec3(n.x,cs*n.y-sn*n.z,sn*n.y+cs*n.z);',
    '  if(kind>1.5)p.y-=smoothstep(.27,.37,q.z)*jw*.09;}',
    ' vec3 col=cTan*1.04;float A=-1.;',
    ' if(kind>1.5)col=vec3(.74,.24,.25)*mix(.7,1.1,smoothstep(0.,.02,ax));',
    ' else if(kind>.5){A=(q.z-.185);col=mix(col,cDark,smoothstep(.02,.07,A));if(nl.y>.45&&q.y>.018&&q.z>.07){col=mix(vec3(.17,.045,.05),vec3(.03,.02,.02),smoothstep(.030,.044,ax));A=-1.;len=0.;}}',
    ' else{',
    '  col=mix(col,cCream,smoothstep(.10,.03,q.y)*smoothstep(.02,.10,ax)*.55);',
    '  A=max((q.z-ax*.42-.220),min(.040-ax,min(q.z-.115,(q.y-.165)))*1.1);',
    '  float eye=length((m-vec3(.084,.166,.185))*vec3(1.,1.25,.7));A=max(A,(.044-eye)*2.2);',
    '  float br=length((m-vec3(.058,.226,.165))*vec3(.8,1.2,.5));float bw=smoothstep(.034,.016,br);col=mix(col,cTan*1.35+.03,bw);A=mix(A,-.12,bw);',
    '  A=max(A,min(min(q.y-q.z*.35-.262,.02),(.085-ax)*.6));A=max(A,min(-q.z-.035,(q.y-.075))*1.);',
    '  col=mix(col,cDark,smoothstep(.03,.07,A));float er=smoothstep(.262,.350,q.y+.35*max(ax-.12,0.));if(er>0.){float inn=smoothstep(.20,.55,nl.z)*smoothstep(.470,.440,q.y);float cx=(ax-.112-(q.y-.28)*.20)/(.074*pow(max(1.-(q.y-.262)/.245,.02),.72)+.004);float mid=smoothstep(.95,.35,abs(cx));vec3 ic=mix(cTan*.72,vec3(.40,.20,.15),mid)*mix(.45,1.1,pa.w);vec3 ec=mix(cDark*1.1,ic,inn*smoothstep(1.02,.84,abs(cx)));ec=mix(ec,cTan*.8,smoothstep(.345,.285,q.y)*.7*(1.-inn));col=mix(col,ec,er);A=mix(A,-.2,er);}',
    '  if(q.y<.10&&q.y>.012&&q.z>.150&&nl.y<-.14&&(q.y<.050||(q.z<.20&&ax<.072))){float ins=max(smoothstep(.02,.12,jw),smoothstep(.215,.26,q.z));if(ins>.3)A=-1.;col=mix(col*mix(.82,1.,ins),mix(vec3(.10,.035,.04),vec3(.018),smoothstep(.030,.050,ax)),ins);}',
    ' }',
    ' vC=col;vF=vec4(A,0.,0.,len);vQ=TW*(q*vec3(190.,190.,105.))+vec3(sin(q.y*70.+q.z*31.),sin(q.z*63.+q.x*41.),sin(q.x*83.+q.y*37.))*.8;vU=vec2(q.z*34.,(q.y+q.x*.9)*88.)/128.;',
    ' vN=q;n=Hm*n;p=Hm*p+Hp;vP=p;vec3 T=Hm*vec3(0.,-.2,-.98);light(p,n,normalize(T-n*dot(T,n)+.001),pa.w,1.,kind>1.5?0.:.8);',
    ' if(q.z>.33&&kind<.5||kind>1.5){vec3 V=normalize(Eye-p);float g=pow(max(dot(n,normalize(L+V)),0.),kind>1.5?40.:34.);vF.z=g;}gl_Position=proj(p);}'
  ].join('\n');
  var F_HEAD = [FURF,
    'uniform float kind;varying vec3 vN,vP;',
    'void main(){vec3 q=vN;',
    ' if(kind>1.5){gl_FragColor=vec4(tone(vC*vM+vAd+.35*vF.z),1.);return;}',
    ' if(kind<.5&&q.z>.385&&length((q-vec3(0.,.112,.438))/vec3(1.0,.80,.95))<.047){float ns=smoothstep(1.,.55,length(vec2(abs(q.x)-.023-(q.y-.108)*.25,q.y-.106)/vec2(.0085,.0125)));if(h>.001)discard;gl_FragColor=vec4(tone(vec3(.030,.028,.030)*(1.-ns*.8)*vM+vAd+vec3(.41,.45,.52)*vF.z*(1.-ns)),1.);return;}',
    ' float r;float a=1.;if(vF.w<.0012){if(h>.001)discard;r=.5;}else a=strand(r);if(a<.06)discard;',
    ' float n1=texture2D(Nz,vU).r-.5,n2=texture2D(Nz,vU*2.13+.37).r-.5;float j=n1*.050+n2*.022+(r-.5)*.014;',
    ' vec3 c=mix(vC,cDark,smoothstep(-.018,.022,vF.x+j));',
    ' c*=mix(.87,1.12,r)*(1.+.28*n2);if(vF.w>.0012)c*=mix(.64,1.05,h>.001?h:.2);',
    ' gl_FragColor=vec4(tone(c*vM+vAd)*a,a);}'
  ].join('\n');

  /* small solid pieces are lit per pixel */
  var SOLID = [
    'precision highp float;uniform vec3 L,L2,Eye,cDark;',
    'vec3 lit(vec3 al,vec3 n,vec3 V,vec3 T,float ao,float sh,float fur){float d=dot(n,L);float df=clamp(d*.72+.28,0.,1.);float sky=.5+.5*n.y;float fr=pow(1.-clamp(dot(n,V),0.,1.),3.);',
    ' vec3 li=vec3(1.42,1.28,1.06)*df+vec3(.30,.37,.52)*sky*ao+vec3(.32,.25,.16)*(1.-sky)*ao;return al*li*mix(.42,1.,ao)+vec3(1.,.80,.5)*(al*.7+.05)*clamp(dot(n,L2)+.2,0.,1.)*fr*1.5*ao+vec3(.5,.65,1.)*fr*(.02+.12*al.g)*ao;}',
    'vec3 tone(vec3 c){c=c/(1.+.16*c);return pow(clamp(c,0.,1.),vec3(.4545));}'
  ].join('\n');

  /* eyes, collar, tag: small built meshes */
  var V_PROP = [VSH,
    'attribute vec3 pa,na;uniform mat3 Hm;uniform vec3 Hp,sc;varying vec3 vN,vP,vR;',
    'void main(){vR=pa;vN=normalize(Hm*(na/sc));vec3 p=Hm*(pa*sc)+Hp;vP=p;gl_Position=proj(p);}'].join('\n');
  var F_PROP = [SOLID,
    'uniform float kind,blink;uniform vec3 base;uniform vec2 gaze;varying vec3 vN,vP,vR;',
    'void main(){vec3 n=normalize(vN),V=normalize(Eye-vP);vec3 c;',
    ' if(kind<.5){vec3 d=normalize(vR);vec2 g=d.xy-gaze;float a=length(g);c=mix(vec3(.16,.075,.028),vec3(.055,.024,.012),smoothstep(.18,.62,a));c+=vec3(.16,.08,.03)*smoothstep(.2,-.6,g.y)*smoothstep(.75,.35,a);c=mix(vec3(.006),c,smoothstep(.30,.38,a));c=mix(c,vec3(.02,.014,.012),smoothstep(.66,.78,a));',
    '  c=lit(c,n,V,vec3(1.,0.,0.),.9,1.,0.);vec3 H=normalize(L+V);c+=1.7*smoothstep(.972,.985,dot(n,H));c+=vec3(.25,.33,.45)*smoothstep(.55,1.,n.y)*.5;c*=mix(.35,1.,smoothstep(.72,.35,d.y));',
    '  float lid=1.05-blink*1.9;if(d.y>lid)c=cDark*1.1*lit(vec3(1.),n,V,vec3(1.,0.,0.),.8,1.,0.);}',
    ' else if(kind<1.5){float st=smoothstep(.010,.006,abs(abs(vR.y)-.026));c=lit(mix(base,base*2.2+.03,st*step(.4,fract(atan(vR.x,vR.z)*14.))),n,V,vec3(0.,1.,0.),.9,1.,0.);c+=.16*pow(max(dot(n,normalize(L+V)),0.),18.);}',
    ' else{float a=length(vR.xy);c=base*mix(.62,1.,smoothstep(.80,.84,a)+smoothstep(.76,.72,a));float k=atan(vR.x,vR.y);float s=cos(floor(.5+k/1.2566)*1.2566-k)*a;c=mix(c,base*.42,smoothstep(.03,.0,s-.24)*smoothstep(.62,.58,a)*step(.8,abs(n.z)+.5));c=lit(c,n,V,vec3(1.,0.,0.),1.,1.,0.);c+=vec3(1.,.8,.4)*pow(max(dot(n,normalize(L+V)),0.),26.)*.8;}',
    ' gl_FragColor=vec4(tone(c),1.);}'].join('\n');

  var V_GND = [VSH, 'attribute vec2 pa;varying vec2 u;void main(){u=pa*.5+.5;gl_Position=proj(vec3(pa.x*1.7,0.,pa.y*1.7));}'].join('\n');
  var F_GND = 'precision mediump float;uniform sampler2D A,B;uniform float gt;varying vec2 u;void main(){float a=mix(texture2D(A,u).r,texture2D(B,u).r,gt);vec2 e=abs(u*2.-1.);a*=smoothstep(1.,.72,max(e.x,e.y));a=pow(a,1.15)*.82;gl_FragColor=vec4(vec3(.0,.02,.08)*a,a);}';

  var COATS = {
    shepherd: { cTan: [.56, .285, .105], cDark: [.030, .026, .026], cCream: [.80, .56, .32] },
    sable: { cTan: [.36, .21, .11], cDark: [.075, .052, .038], cCream: [.56, .40, .25] },
    cream: { cTan: [.86, .72, .52], cDark: [.62, .44, .26], cCream: [.96, .88, .74] }
  };
  var bin = null;
  function data() {
    if (bin) return bin;
    var s = atob(window.K9MODEL.data), n = s.length, b = new Uint8Array(n); for (var i = 0; i < n; i++) b[i] = s.charCodeAt(i);
    window.K9MODEL.data = null; return (bin = b.buffer);
  }
  function mul(a, b) { /* column-major 3x3 */
    var o = []; for (var c = 0; c < 3; c++) for (var r = 0; r < 3; r++) o.push(a[r] * b[c * 3] + a[3 + r] * b[c * 3 + 1] + a[6 + r] * b[c * 3 + 2]); return o;
  }
  function rx(a) { var c = Math.cos(a), s = Math.sin(a); return [1, 0, 0, 0, c, s, 0, -s, c]; }
  function ry(a) { var c = Math.cos(a), s = Math.sin(a); return [c, 0, -s, 0, 1, 0, s, 0, c]; }
  function rz(a) { var c = Math.cos(a), s = Math.sin(a); return [c, s, 0, -s, c, 0, 0, 0, 1]; }
  function app(m, v) { return [m[0] * v[0] + m[3] * v[1] + m[6] * v[2], m[1] * v[0] + m[4] * v[1] + m[7] * v[2], m[2] * v[0] + m[5] * v[1] + m[8] * v[2]]; }
  function inv(m, v) { return [m[0] * v[0] + m[1] * v[1] + m[2] * v[2], m[3] * v[0] + m[4] * v[1] + m[5] * v[2], m[6] * v[0] + m[7] * v[1] + m[8] * v[2]]; }
  function norm(v) { var l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function mix(a, b, t) { return a + (b - a) * t; }
  function mix3(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function sstep(a, b, x) { x = Math.max(0, Math.min(1, (x - a) / (b - a))); return x * x * (3 - 2 * x); }

  window.K9 = function (canvas, opt) {
    opt = opt || {};
    var M = window.K9MODEL; if (!M) return null;
    var gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, preserveDrawingBuffer: !!opt.still, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !opt.still });
    if (!gl) return null;
    var api = { command: function (n) { api.queued = n; } };

    function prog(v, f) {
      var p = gl.createProgram();
      [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (s) { var o = gl.createShader(s[0]); gl.shaderSource(o, s[1]); gl.compileShader(o); gl.attachShader(p, o); p['s' + s[0]] = o; });
      gl.linkProgram(p); return p;
    }
    var PB = prog(V_BODY, F_BODY), PH = prog(V_HEAD, F_HEAD), PP = prog(V_PROP, F_PROP), PG = prog(V_GND, F_GND), all = [PB, PH, PP, PG];
    var par = !opt.still && gl.getExtension('KHR_parallel_shader_compile');
    if (opt.still) return start();
    if (par) (function poll() { if (gl.isContextLost()) return; if (all.every(function (p) { return gl.getProgramParameter(p, par.COMPLETION_STATUS_KHR); })) start(); else setTimeout(poll, 40); })();
    else setTimeout(start, 0);
    return api;

    function start() {
      for (var i = 0; i < all.length; i++) {
        var p = all[i];
        if (!gl.getProgramParameter(p, gl.LINK_STATUS)) { console.warn(i, gl.getProgramInfoLog(p), gl.getShaderInfoLog(p['s' + gl.VERTEX_SHADER]), gl.getShaderInfoLog(p['s' + gl.FRAGMENT_SHADER])); return null; }
        p.u = {}; for (var k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k < n; k++) { var a = gl.getActiveUniform(p, k); p.u[a.name] = gl.getUniformLocation(p, a.name); }
        p.a = {}; for (k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_ATTRIBUTES); k < n; k++) { a = gl.getActiveAttrib(p, k); p.a[a.name] = gl.getAttribLocation(p, a.name); }
      }
      var B = data();
      function buf(arr, type) { var b = gl.createBuffer(); gl.bindBuffer(type || gl.ARRAY_BUFFER, b); gl.bufferData(type || gl.ARRAY_BUFFER, arr, gl.STATIC_DRAW); return b; }
      function tex(arr) {
        var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, M.gn, M.gn, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, arr);
        [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(function (q) { gl.texParameteri(gl.TEXTURE_2D, q[0], q[1]); });
        return t;
      }
      var body = { F: buf(new Uint16Array(B, M.F, M.f * 3), gl.ELEMENT_ARRAY_BUFFER), id: buf(new Uint8Array(B, M.id, M.n)), n: M.f * 3 }, poses = {};
      var legs = (function () { var I = new Uint16Array(B, M.F, M.f * 3), D = new Uint8Array(B, M.id, M.n), a = -1, b = 0; for (var i = 0; i < I.length; i += 3) { var d = D[I[i]]; if (d > 0 && d < 5) { if (a < 0) a = i; b = i + 3; } } return [a, b]; })();
      Object.keys(M.poses).forEach(function (k) {
        var q = M.poses[k], o = { P: new Int16Array(B, q.p, M.n * 4), Nn: new Int8Array(B, q.n, M.n * 4), G: new Uint8Array(B, q.g, M.gn * M.gn), N: q.N, B: q.B, pitch: q.pitch };
        o.p = buf(o.P); o.nb = buf(o.Nn); o.g = tex(o.G); poses[k] = o;
      });
      var parts = ['head', 'jaw', 'tongue'].map(function (k, i) {
        var q = M[k]; return { kind: i, p: buf(new Int16Array(B, q.p, q.n * 4)), m: buf(new Int8Array(B, q.m, q.n * 4)), F: buf(new Uint16Array(B, q.F, q.f * 3), gl.ELEMENT_ARRAY_BUFFER), n: q.f * 3 };
      });
      function grid(nu, nv, f) {
        var P = [], N = [], I = [];
        for (var i = 0; i <= nu; i++) for (var j = 0; j <= nv; j++) { var r = f(i / nu, j / nv); P.push.apply(P, r[0]); N.push.apply(N, r[1]); }
        for (i = 0; i < nu; i++) for (j = 0; j < nv; j++) { var a = i * (nv + 1) + j, b = a + nv + 1; I.push(a, b, a + 1, a + 1, b, b + 1); }
        return { p: buf(new Float32Array(P)), m: buf(new Float32Array(N)), F: buf(new Uint16Array(I), gl.ELEMENT_ARRAY_BUFFER), n: I.length };
      }
      var TAU = Math.PI * 2;
      var ball = grid(28, 18, function (u, v) { var a = u * TAU, b = v * Math.PI, d = [Math.sin(b) * Math.cos(a), Math.cos(b), Math.sin(b) * Math.sin(a)]; return [d, d]; });
      var band = grid(72, 16, function (u, v) {
        var a = u * TAU, b = v * TAU, c = Math.cos(b), s = Math.sin(b), e = .5, x = Math.sign(c) * Math.pow(Math.abs(c), e) * .014, y = Math.sign(s) * Math.pow(Math.abs(s), e) * .042, R = .218;
        return [[Math.cos(a) * (R + x), y, Math.sin(a) * (R + x)], norm([Math.cos(a) * c * 3, s, Math.sin(a) * c * 3])];
      });
      var disc = grid(40, 8, function (u, v) { /* rounded coin, unit radius */
        var a = u * TAU, pr = [[0, 1, 0, 1], [.86, 1, 0, 1], [.97, .8, .6, .8], [1, .3, 1, .1], [1, -.3, 1, -.1], [.97, -.8, .6, -.8], [.86, -1, 0, -1], [.4, -1, 0, -1], [0, -1, 0, -1]][Math.round(v * 8)];
        return [[Math.cos(a) * pr[0], Math.sin(a) * pr[0], pr[1]], norm([Math.cos(a) * pr[2], Math.sin(a) * pr[2], pr[3]])];
      });
      var noise = gl.createTexture(); (function () {
        var n = 128, a = new Uint8Array(n * n), x = 12345; for (var i = 0; i < a.length; i++) { x = (x * 1103515245 + 12345) & 0x7fffffff; a[i] = x >> 16 & 255; }
        gl.bindTexture(gl.TEXTURE_2D, noise); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.LUMINANCE, n, n, 0, gl.LUMINANCE, gl.UNSIGNED_BYTE, a);
      })(); gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      var quad = buf(new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]));

      var coat = COATS[opt.coat || 'shepherd'], collar = opt.collar || [.012, .085, .40];
      var reduce = window.matchMedia('(prefers-reduced-motion: reduce)'), coarse = window.matchMedia('(pointer: coarse)').matches;
      var shells = opt.shells || (opt.still ? 24 : coarse ? 10 : 15), dprMax = 2;
      var name = opt.pose || 'sit', from = poses[name], to = from, t = 1, lead = 0, base = opt.yaw == null ? -.5 : opt.yaw;
      var look = [0, 0], lookT = [0, 0], gaze = [0, 0], spin = 0, spinV = 0, drag = null, wagE = .3, clock = 0, cmdAt = -99, barkAt = -99, tmp = null;

      function ease(z, tt) { var k = sstep(-1.1, .9, z); k = lead > 0 ? 1 - k : k; var x = Math.max(0, Math.min(1, tt * 1.4 - .4 * k)), y = 1 - x; return 1 - y * y * y * (1 + 1.6 * x); }
      function vis(b, loc, n, type, nrm) { if (loc == null || loc < 0) return; gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, type, nrm, 0, 0); }
      function off() { for (var i = 0; i < 8; i++) gl.disableVertexAttribArray(i); }
      function u3(p, k, v) { if (p.u[k]) gl.uniform3f(p.u[k], v[0], v[1], v[2]); }
      function u1(p, k, v) { if (p.u[k]) gl.uniform1f(p.u[k], v); }

      function draw(T) {
        var w = canvas.width, h = canvas.height, still = opt.still || reduce.matches, asp = Math.min(w, h);
        gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 0); gl.clearDepth(1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        /* camera */
        var tilt = Math.atan2(1.85 - 1.06, 7.4), Rc = rx(tilt), Rm = mul(Rc, ry(base + spin)), cam = [0, 1.85, 7.4], tv = app(Rc, [-cam[0], -cam[1], -cam[2]]);
        var F = 4.95 * asp, near = 4, far = 12;
        var Lo = inv(ry(base + spin), norm([-.55, .95, .75])), L2 = inv(ry(base + spin), norm([.9, .4, -.5])), Eye = inv(ry(base + spin), cam);
        all.forEach(function (p) {
          gl.useProgram(p); gl.uniformMatrix3fv(p.u.Rv, false, Rm); u3(p, 'Tv', tv); gl.uniform4f(p.u.Pj, F / w, F / h, near, far);
          u3(p, 'L', Lo); u3(p, 'L2', L2); u3(p, 'Eye', Eye); u3(p, 'cTan', coat.cTan); u3(p, 'cDark', coat.cDark); u3(p, 'cCream', coat.cCream);
        });
        /* life */
        var en = ease(.84, t), eb = ease(.6, t), N = mix3(from.N, to.N, en), Bn = mix3(from.B, to.B, eb), pitch = mix(from.pitch, to.pitch, en);
        var br = still ? 0 : Math.sin(T * 1.9) * .5 + .5, b = T - barkAt, jaw = opt.jaw || 0, bark = 0;
        if (!still && b > .32 && b < 1.42) { var q = (b - .32) % .55; if (b < .32 + 1.1) bark = q < .30 ? Math.sin(q / .30 * Math.PI) : 0; jaw = .50 * Math.pow(bark, .7); }
        else if (name === 'speak' && still && !opt.jaw) jaw = .45;
        else if (!still) { var happy = Math.max(0, 1 - Math.abs(T - cmdAt - 2.1) / 1.6); if (T - cmdAt < 3.7 && name !== 'speak') jaw = happy > 0 ? Math.min(1, happy * 2.5) * (.20 + .045 * Math.sin(T * 13)) : 0; }
        var hop = (t < 1 && !still) ? Math.sin(Math.min(1, t) * Math.PI) : 0;
        var wag = still ? .25 : Math.sin(T * (6 + 5 * wagE)) * wagE;
        var no = [look[0] * .05, br * .006 + bark * .035, bark * .05 + (still ? 0 : hop * .02)], kick = [0, bark * .018, bark * .02];
        N = [N[0] + no[0] + kick[0] * .9, N[1] + no[1] + kick[1] * .9, N[2] + no[2] + kick[2] * .9];
        var shk = (name === 'paw' && !still && T - cmdAt > .5 && T - cmdAt < 2.3) ? Math.sin((T - cmdAt) * 11) * Math.min(1, (2.3 - T + cmdAt) * 1.5) : (name === 'paw' && !still ? Math.sin(T * 2) * .12 : 0);
        var roll = (opt.tilt || 0) + (still ? 0 : Math.sin(T * .55) * .035 + (name === 'paw' ? .10 * en : 0));
        var Hm = mul(ry(look[0]), mul(rx(look[1] + pitch - bark * .16 + hop * .10), rz(roll)));

        /* ground shadow */
        gl.depthMask(false); gl.useProgram(PG); off(); vis(quad, PG.a.pa, 2, gl.FLOAT, false); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, from.g); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, to.g);
        gl.uniform1i(PG.u.A, 0); gl.uniform1i(PG.u.B, 1); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, noise); u1(PG, 'gt', ease(0, t)); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.depthMask(true);

        /* eyes, collar, tag go first so fur can overlap them */
        gl.useProgram(PP); off();
        function prop(g, m, p, sc, kind, col) {
          vis(g.p, PP.a.pa, 3, gl.FLOAT, false); vis(g.m, PP.a.na, 3, gl.FLOAT, false); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.F);
          gl.uniformMatrix3fv(PP.u.Hm, false, m); u3(PP, 'Hp', p); u3(PP, 'sc', sc); u1(PP, 'kind', kind); u3(PP, 'base', col || [0, 0, 0]); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
        }
        var bl = T % 4.7, blink = (!still && (bl < .15 || (bl > 2.9 && bl < 3.03 && T % 9.4 > 4.7))) ? 1 : 0; u1(PP, 'blink', blink);
        [-1, 1].forEach(function (s) {
          var c = app(Hm, [s * .0805 * HS, .1665 * HS, .1660 * HS]), er = .0365 * HS;
          if (PP.u.gaze) gl.uniform2f(PP.u.gaze, gaze[0] * .28 + s * .10, -gaze[1] * .28);
          prop(ball, Hm, [N[0] + c[0], N[1] + c[1], N[2] + c[2]], [er, er * .92, er], 0);
        });
        var ax = norm([N[0] - Bn[0], N[1] - Bn[1], N[2] - Bn[2]]), xx = norm([ax[1], -ax[0], 0]), zz = [xx[1] * ax[2] - xx[2] * ax[1], xx[2] * ax[0] - xx[0] * ax[2], xx[0] * ax[1] - xx[1] * ax[0]];
        var cm = xx.concat(ax, zz), cp = mix3(Bn, N, .52), cs = 1.10;
        prop(band, cm, cp, [cs, 1, cs], 1, collar);
        var tg = [cp[0] + zz[0] * .262 * cs, cp[1] + zz[1] * .262 * cs - .08, cp[2] + zz[2] * .262 * cs];
        prop(disc, mul(ry(Math.sin(T * 2.3) * (still ? 0 : .12)), rx(-.12)), tg, [.070, .070, .009], 2, [.78, .47, .07]);

        /* head base, then body base, then fur layers outward */
        function headPass(hh) {
          gl.useProgram(PH); off(); gl.uniform1i(PH.u.Nz, 2); gl.uniformMatrix3fv(PH.u.Hm, false, Hm); u3(PH, 'Hp', N); u1(PH, 'h', hh); u1(PH, 'fl', 1); u1(PH, 'jw', jaw); 
          u1(PH, 'earT', still ? 0 : (T % 6.3 < .35 ? Math.sin((T % 6.3) * 36) * .8 : 0) - bark * .5);
          parts.forEach(function (g) {
            if (hh > 0 && g.kind > 1) return; if (g.kind === 2 && jaw < .06) return;
            vis(g.p, PH.a.pa, 4, gl.SHORT, true); vis(g.m, PH.a.na, 4, gl.BYTE, true); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.F); u1(PH, 'kind', g.kind); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
          });
        }
        function bodyPass(hh, all) {
          gl.useProgram(PB); off(); gl.uniform1i(PB.u.Nz, 2);
          vis(from.p, PB.a.pa, 4, gl.SHORT, true); vis(to.p, PB.a.pb, 4, gl.SHORT, true); vis(from.nb, PB.a.na, 4, gl.BYTE, true); vis(to.nb, PB.a.nb, 4, gl.BYTE, true);
          gl.bindBuffer(gl.ARRAY_BUFFER, poses.stand.p); gl.enableVertexAttribArray(PB.a.rq); gl.vertexAttribPointer(PB.a.rq, 3, gl.SHORT, true, 8, 0); vis(body.id, PB.a.id, 1, gl.UNSIGNED_BYTE, false);
          gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, body.F);
          u1(PB, 'h', hh); u1(PB, 'fl', 1); u1(PB, 'tt', t); u1(PB, 'lead', lead); u1(PB, 'breath', br * .012); u1(PB, 'wag', wag); u1(PB, 'shake', shk); u3(PB, 'neckOff', no); u3(PB, 'kick', kick);
          u3(PB, 'comb', norm([-ax[0] * .4, -.55 - ax[1] * .3, -.5 - ax[2] * .3])); if (all) gl.drawElements(gl.TRIANGLES, body.n, gl.UNSIGNED_SHORT, 0);
          else { gl.drawElements(gl.TRIANGLES, legs[0], gl.UNSIGNED_SHORT, 0); gl.drawElements(gl.TRIANGLES, body.n - legs[1], gl.UNSIGNED_SHORT, legs[1] * 2); }
        }
        headPass(0); bodyPass(0, true);
        for (var i = 1; i <= shells; i++) { var hh = i / shells; bodyPass(hh, i % 2 === 0 || shells < 10); if (i % 2 === 0 || shells < 12) headPass(hh); }
      }

      function command(n) {
        if (!poses[n]) return;
        if (t < 1) { /* caught mid-move: freeze the current shape and go on from there */
          var R = poses.stand.P, a = from, z = to, P = new Int16Array(M.n * 4), Q = new Int8Array(M.n * 4);
          for (var i = 0; i < M.n; i++) { var e = ease(R[i * 4 + 2] * S, t); for (var j = 0; j < 4; j++) { var k = i * 4 + j; P[k] = mix(a.P[k], z.P[k], e); Q[k] = mix(a.Nn[k], z.Nn[k], e); } }
          var G = new Uint8Array(a.G.length), eg = ease(0, t); for (i = 0; i < G.length; i++) G[i] = mix(a.G[i], z.G[i], eg);
          var o = { P: P, Nn: Q, G: G, N: mix3(a.N, z.N, ease(.84, t)), B: mix3(a.B, z.B, ease(.6, t)), pitch: mix(a.pitch, z.pitch, ease(.84, t)) };
          if (tmp) { gl.deleteBuffer(tmp.p); gl.deleteBuffer(tmp.nb); gl.deleteTexture(tmp.g); }
          o.p = buf(P); o.nb = buf(Q); o.g = tex(G); tmp = o; from = o;
        } else from = to;
        var was = name; name = n; to = poses[n]; t = from === to ? 1 : 0; cmdAt = clock; if (n === 'speak') barkAt = clock;
        lead = n === 'down' ? 1 : n === 'stand' ? (was === 'down' ? 1 : -1) : -1; /* down: front first. sit: rear first. */
      }
      if (opt.still) { draw(1.2); return { draw: draw }; }

      function size() {
        var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, dprMax), w = Math.max(80, Math.round(r.width * d)), h = Math.max(80, Math.round(r.height * d));
        if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
      }
      var visible = true, raf = 0, last = 0, slow = 0, frames = 0, scrollAt = -999, skip = 0;
      function loop(now) {
        raf = 0; if (!visible || document.hidden) return; raf = requestAnimationFrame(loop);
        /* while the page is scrolling the dog holds still, so scrolling gets the whole machine */
        if (now - scrollAt < 120) { last = 0; return; }
        /* at rest only breathing and the tail move: half the frames are enough */
        var busy = drag || clock - cmdAt < 3.8 || Math.abs(lookT[0] - look[0]) + Math.abs(lookT[1] - look[1]) > .03 || Math.abs(spin) > .01;
        if (!busy && (skip = !skip)) return;
        var gap = last ? (now - last) : 16, dt = Math.min(.034, gap / 1000); last = now; clock += dt;
        t = Math.min(1, t + dt / .62);
        for (var i = 0; i < 2; i++) { look[i] += (lookT[i] - look[i]) * Math.min(1, dt * 6); gaze[i] += ((lookT[i] - look[i]) * 1.6 - gaze[i]) * Math.min(1, dt * 16); }
        if (!drag) { spinV += (-spin * 26 - spinV * 8) * dt; spin += spinV * dt; }
        wagE += ((clock - cmdAt < 3 ? 1 : .28) - wagE) * Math.min(1, dt * 3);
        size(); draw(clock);
        /* weak machines get fewer fur layers first, resolution only as a last resort */
        if (gap < 2000 && ++frames > 12) { slow += gap > 110 ? 5 : gap > (busy ? 24 : 44) ? 1 : -.4; if (slow < 0) slow = 0; if (slow > 18) { if (shells > 7) shells -= 3; else if (dprMax > 1.25) dprMax -= .25; else { visible = false; if (opt.onlost) opt.onlost(); return; } slow = 0; frames = 0; } }
      }
      function still() { t = 1; look = lookT.slice(); size(); draw(clock); }
      function wake() { if (reduce.matches) { still(); return; } if (!raf) { last = 0; raf = requestAnimationFrame(loop); } }
      new IntersectionObserver(function (e) { visible = e[e.length - 1].intersectionRatio > .12; if (visible) wake(); }, { threshold: [0, .12, .3] }).observe(canvas);
      document.addEventListener('visibilitychange', function () { if (!document.hidden) wake(); });
      window.addEventListener('scroll', function () { scrollAt = performance.now(); }, { passive: true });
      if (reduce.addEventListener) reduce.addEventListener('change', wake);
      window.addEventListener('resize', function () { if (reduce.matches) still(); });
      canvas.addEventListener('webglcontextlost', function (e) { e.preventDefault(); visible = false; if (opt.onlost) opt.onlost(); });
      function aim(x, y) {
        var r = canvas.getBoundingClientRect(), dx = (x - (r.left + r.width * .45)) / Math.max(innerWidth * .5, 300), dy = (y - (r.top + r.height * .32)) / Math.max(innerHeight * .6, 300);
        lookT = [Math.max(-.95, Math.min(1.05, dx * 1.2 - base * .8)), Math.max(-.40, Math.min(.42, dy * .5))];
      }
      lookT = [-base * .7, .02]; look = lookT.slice();
      window.addEventListener('pointermove', function (e) { if (!drag && !reduce.matches) aim(e.clientX, e.clientY); }, { passive: true });
      canvas.addEventListener('pointerdown', function (e) { if (reduce.matches) return; drag = { x: e.clientX, s: spin }; if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId); });
      canvas.addEventListener('pointermove', function (e) { if (drag) { spin = drag.s + (e.clientX - drag.x) * .011; spinV = 0; } });
      ['pointerup', 'pointercancel'].forEach(function (k) { canvas.addEventListener(k, function () { drag = null; }); });

      api.command = function (n) { command(n); wake(); };
      size(); draw(0);
      if (opt.onready) opt.onready();
      if (api.queued) api.command(api.queued);
      wake();
      return api;
    }
  };
})();
