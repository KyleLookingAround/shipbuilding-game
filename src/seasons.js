/* What the time of year does to the look of things: blossom, straw-coloured grass, turning leaves, bare trees and snow. Only shaders, and one set of numbers that they all share.
   The dates come from yearAt() in land.js: 0 is the first day of spring, .25 summer, .5 autumn, .75 winter. */
import * as THREE from 'three';
/* se: how far into autumn colour, blossom, snow and dry grass it is. bare: how many leaves are down */
export const se = { value: new THREE.Vector4() }, bare = { value: 0 }, dug = { value: 0 }; const ss = (a, b, v) => { v = Math.max(0, Math.min(1, (v - a) / (b - a))); return v * v * (3 - 2 * v); }, hump = (a, b, c, d, v) => ss(a, b, v) * (1 - ss(c, d, v));
export function setSeason(y) { se.value.set(hump(.46, .6, .74, .8, y), y > .9 ? ss(.95, 1.03, y) : 1 - ss(.12, .21, y), y < .1 ? 0 : hump(.76, .86, .92, .985, y), hump(.24, .4, .5, .62, y)); bare.value = y < .1 ? 1 - ss(-.04, .05, y) : ss(.68, .79, y); }
const HEAD = 'uniform vec4 se;uniform float bare;\n', add = q => { q.uniforms.se = se; q.uniforms.bare = bare; };
/* grass, given its colour at midsummer */
export const TURF = 'vec3 turf(vec3 c){float l=dot(c,vec3(.36));c=mix(c,vec3(1.3,1.08,.5)*l,se.w*.42);c=mix(c,vec3(1.2,1.02,.58)*l,se.x*.42);c=mix(c,vec3(1.,1.,.76)*l,bare*.4);return c*(1.+se.y*.1);}\n';
/* how much snow lies at a height, given some noise. The hills have it first and keep it longest */
export const DRIFT = 'float drift(float y,float n){return smoothstep(.25,.75,se.z*(1.+clamp(y,0.,40.)*.03)-.45*n);}\n';
const chain = (m, f) => { const was = m.onBeforeCompile; m.onBeforeCompile = (q, r) => { was?.call(m, q, r); f(q); }; m.customProgramCacheKey = () => m.uuid; return m; };
/* snow on whatever faces the sky: roofs, walls, barn tops */
export const snowy = (m, k = 1) => chain(m, q => { add(q); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD).replace('#include <lights_physical_fragment>', `{float up=inverseTransformDirection(normal,viewMatrix).y;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74),smoothstep(.35,.7,up)*smoothstep(.15,.6,se.z)*${k.toFixed(2)});}\n#include <lights_physical_fragment>`); });
/* a card of leaves with the leaves gone: a spray of twigs from the middle, each with a few smaller ones coming off it */
const TWIG = `float twig(vec2 q,vec3 p){float r=length(q),s=.7854,a=atan(q.y,q.x)+3.1416,h=fract(sin(floor(a/s)*7.31+floor(p.x)*3.7)*437.5);a=mod(a,s)-s*.5+(h-.5)*.3;
  float d=a*r,f=fwidth(r)*.6,w=max(.03*(1.15-r),f),m=step(abs(d),w)*step(r,.7+.3*h);
  for(int i=0;i<3;i++){float o=.2+.2*float(i)+.08*h,t=r-o;m=max(m,step(abs(abs(d)-t*.55),max(.017,f*.7))*step(0.,t)*step(t,.34));}return m;}
`;
/* leaves. The left half of the picture is broad leaves and the right half is needles, which stay green. One tree in four blossoms, and each turns its own colour */
export const leafy = m => chain(m, q => { add(q); q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying float vT;varying vec3 vL;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvL=position;\n#ifdef USE_INSTANCING\nvT=fract(sin(dot(instanceMatrix[3].xz,vec2(12.99,78.23)))*4375.85);\n#else\nvT=.6;\n#endif');
  q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vT;varying vec3 vL;\n' + HEAD + TWIG).replace('#include <alphatest_fragment>', `float leaf=step(vMapUv.x,.5),n=fract(sin(dot(floor(vL*2.3),vec3(12.7,78.1,37.7)))*4375.5),wood=leaf*step(n,bare*.98);
    if(wood>.5)diffuseColor=vec4(.33,.26,.2,twig(vMapUv*vec2(4.,2.)-1.,vL));
    #include <alphatest_fragment>
    {float l=dot(diffuseColor.rgb,vec3(.4));if(wood>.5){diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74),smoothstep(.2,.65,se.z)*step(.62,n)*.6);}else{
    vec3 fall=mix(vec3(1.9,.92,.14),vec3(1.75,.42,.12),smoothstep(.35,.9,vT));if(vT<.3)fall=vec3(1.75,1.35,.22);diffuseColor.rgb=mix(diffuseColor.rgb,fall*l*1.15,leaf*max(se.x,bare*.8)*(.6+.4*n));
    if(vT<.27)diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(1.,.72,.78),vec3(1.,.95,.92),n)*(.35+l*1.3),leaf*se.y*step(.3,n));
    diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.67,.74),smoothstep(.2,.65,se.z)*step(.45,n)*.75);}}`); });
/* the land. Past the edge of the map, and round the farm, it's fields as far as you can see. Where the canal is dug, there's a hole */
export const CUT = 'if(dug>.5&&(abs(vW.x-372.)<2.15&&(vW.z>95.&&vW.z<119.5||vW.z>227.5&&vW.z<250.5||vW.z>285.5&&vW.z<308.5)||abs(vW.x-372.)<4.9+6.*clamp((vW.z-316.)/8.,0.,1.)&&vW.z>308.5&&vW.z<347.||abs(vW.x-372.)<4.9&&(vW.z>119.5&&vW.z<227.5||vW.z>250.5&&vW.z<285.5)||abs(vW.x-372.)<5.5&&vW.z>36.&&vW.z<98.))discard;\n';
export const landed = (m, coat) => { chain(m, q => { add(q); q.uniforms.dug = dug; q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nuniform float dug;\n' + HEAD + TURF + DRIFT + `float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
  vec4 patchwork(vec2 w){vec2 q=mat2(.94,-.342,.342,.94)*w;q+=vec2(sin(q.y*.011+1.3),sin(q.x*.009))*22.;q/=vec2(150.,104.);float r=floor(q.y);q.x+=h2(vec2(r,3.))*.9;vec2 c=floor(q),f=fract(q);float h=h2(c),k=h2(c+7.);
    vec3 past=vec3(.115,.2,.035),corn=mix(vec3(.13,.2,.035),vec3(.37,.255,.095),clamp(se.w*1.4,0.,1.)),soil=vec3(.15,.095,.055),a=h<.42?turf(past*(.8+k*.5)):h<.72?mix(corn*(.85+k*.3),mix(soil,vec3(.36,.26,.12),k),max(se.x,bare*.7)):h<.86?mix(soil*(.9+k*.3),vec3(.1,.17,.04),clamp(se.w+se.x-bare,0.,1.)):turf(vec3(.17,.235,.05));
    a*=.94+.06*sin((k>.5?f.x*150.:f.y*104.)*1.05);vec2 e=min(f,1.-f)*vec2(150.,104.);float d=min(e.x,e.y),fw=length(fwidth(w));a=mix(turf(vec3(.045,.085,.02)),a,mix(1.,smoothstep(.7,1.5+fw,d),clamp(5./(fw+.01),0.,1.)));return vec4(a,h);}
  `).replace('float gr=', `${CUT}
  vec2 ed=min(vMapUv,1.-vMapUv);float wild=1.-smoothstep(.0,.006,min(ed.x,ed.y));wild=max(wild,smoothstep(349.,353.,vW.x+sin(vW.z*.05)*3.)*smoothstep(97.,101.,vW.z)*(1.-smoothstep(384.,394.,vW.z+(vW.x-372.)*.12)));wild=max(wild,smoothstep(330.,340.,vW.z+sin(vW.x*.04)*3.)*(1.-smoothstep(384.,392.,vW.z))*smoothstep(-140.,-120.,vW.x)*(1.-step(372.,vW.x)));if(wild>0.)diffuseColor.rgb=mix(diffuseColor.rgb,patchwork(vW.xz).rgb,wild);
  float gr=`).replace('if(vW.y<-1.)', `diffuseColor.rgb=mix(diffuseColor.rgb,turf(diffuseColor.rgb),gr*(1.-wild));{float n=texture2D(dt,vW.xz*.013).g*2.2;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.655,.73),drift(vW.y,n)*step(-1.,vW.y)*(.55+.45*max(gr,wild)));}if(vW.y<-1.)`); if (coat) q.fragmentShader = q.fragmentShader.replace('float wild=1.-smoothstep(.0,.006,min(ed.x,ed.y));', 'float wild=0.;').replace('/*coat*/', coat); }); return m; };
/* walls and quays that the canal goes through */
export const pierced = m => chain(m, q => { q.uniforms.dug = dug; q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvW=(modelMatrix*vec4(position,1.)).xyz;'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vW;uniform float dug;').replace('#include <map_fragment>', CUT.replace('5.5&&vW.z>36.', '2.6&&vW.z>36.') + '#include <map_fragment>'); });
/* the ground in the yard: its grass turns with the rest, and a little snow settles */
export const greens = m => chain(m, q => { add(q); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\n' + HEAD + TURF + DRIFT).replace('mix(diffuseColor.rgb,gr,w.g);', 'mix(diffuseColor.rgb,turf(gr),w.g);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.6,.655,.73),drift(0.,nz*.8)*(.3+.65*w.g));'); });
/* standing corn: thin dark and light stalks, close to. From a distance they'd only flicker, so they fade */
export const stalks = m => chain(m, q => { q.vertexShader = q.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=vec3(position.xz+instanceMatrix[3].xz,position.y);'); q.fragmentShader = q.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vS;').replace('#include <color_fragment>', '#include <color_fragment>\n{float f=fwidth(vS.x)+fwidth(vS.y),n=fract(sin(dot(floor(vS.xy*8.),vec2(12.9,78.2)))*4375.5);diffuseColor.rgb*=mix(1.,.55+.75*n,clamp(1.-f*6.,0.,1.));}'); });
