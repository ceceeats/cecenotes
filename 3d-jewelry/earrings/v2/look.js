// How it looks: warm studio light, polished metal, satin petals brushed from the heart outward, and a stone that really bends light.
// One light for everything: soft white boxes over a warm paper sweep, with grey cards so polished metal has an edge to it.
const STUDIO = `
float sbox(vec3 d, vec3 c, vec2 s, float k){ vec3 n=normalize(c), u=normalize(cross(vec3(0.,1.,0.),n)), v=cross(n,u); float t=dot(d,n); if(t<=0.) return 0.; vec2 p=vec2(dot(d,u),dot(d,v))/t; vec2 q=smoothstep(s*(1.+k),s*(1.-k),abs(p)); return q.x*q.y; }
vec3 studio(vec3 d){ float h=d.y*.5+.5; vec3 c=mix(vec3(.23,.19,.165),vec3(.66,.61,.56),smoothstep(.08,.6,h)); c=mix(c,vec3(.98,.95,.92),smoothstep(.55,.95,h));
 c*=1.-.72*sbox(d,vec3(.95,.15,.5),vec2(.16,1.1),.6); c*=1.-.62*sbox(d,vec3(-1.,-.1,.3),vec2(.2,1.2),.6); c*=1.-.58*sbox(d,vec3(.12,-.12,1.),vec2(.46,.42),.95);
 c+=vec3(2.5,2.45,2.36)*sbox(d,vec3(-.6,.8,.8),vec2(.44,.34),.3); c+=vec3(1.5,1.46,1.4)*sbox(d,vec3(.95,.75,.2),vec2(.16,.75),.35); c+=vec3(.75,.71,.66)*sbox(d,vec3(.55,-.45,.8),vec2(.3,.2),.7); c+=vec3(1.)*sbox(d,vec3(.35,.5,-1.),vec2(.7,.5),.4); c+=vec3(.6,.57,.52)*sbox(d,vec3(-.2,-.4,-1.),vec2(.7,.35),.6); return c; }`;
export function makeLook(THREE, renderer) {
  const sky = new THREE.Scene(); sky.add(new THREE.Mesh(new THREE.SphereGeometry(20, 64, 40), new THREE.ShaderMaterial({ side: THREE.BackSide, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: STUDIO + 'varying vec3 d; void main(){ gl_FragColor=vec4(studio(normalize(d)),1.); }' })));
  const env = new THREE.PMREMGenerator(renderer).fromScene(sky, 0.004).texture;
  const metal = new THREE.MeshStandardMaterial({ metalness: 1, roughness: 0.1, envMap: env, envMapIntensity: 1.0 });
  metal.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 shade; varying vec4 vS;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=shade;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
varying vec4 vS; float hh(float x){ return fract(sin(x*127.1)*43758.5453); } float nn(float x){ float i=floor(x),f=fract(x); f=f*f*(3.-2.*f); return mix(hh(i),hh(i+1.),f); }
float brush(vec4 s){ float a=s.z; float w=s.w; return .34*nn(a*62.+nn(w*3.)*1.6)+.38*nn(a*150.+nn(w*4.+7.)*2.2)+.28*nn(a*330.+nn(w*6.)*2.); }`)
      .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\nfloat sat=smoothstep(0.,1.,vS.y); float fw=fwidth(vS.z), bz=.5+(brush(vS)-.5)*(1.-smoothstep(.0016,.008,fw)*.85); roughnessFactor=mix(roughnessFactor,.31,sat);')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n{ vec3 gx=dFdx(-vViewPosition), gy=dFdy(-vViewPosition), r1=cross(gy,normal), r2=cross(normal,gx); vec3 g=sign(dot(gx,r1))*(dFdx(vS.z)*r1+dFdy(vS.z)*r2); float l=length(g); if(l>1e-9) normal=normalize(normal+g/l*(bz-.5)*.26*sat*smoothstep(.12,.4,vS.w)); }')
      .replace('#include <opaque_fragment>', 'float ao=vS.x; vec3 warm=mix(vec3(.62,.50,.42),vec3(1.),smoothstep(.1,.95,ao)); outgoingLight*=mix(.42,1.,ao)*warm; outgoingLight*=mix(1.,.93+.14*bz,sat); outgoingLight=max(outgoingLight*.72,(outgoingLight-.5)*mix(1.2,1.12,sat)+.53);\n#include <opaque_fragment>'); };
  // the stone: light goes in, bounces off the back facets, comes out bent. Traced through the real facet planes.
  const NP = 85, stone = new THREE.ShaderMaterial({ uniforms: { P: { value: Array.from({ length: NP }, () => new THREE.Vector4()) }, tint: { value: new THREE.Color('#fff') }, ior: { value: 1.54 }, inv: { value: new THREE.Matrix4() }, rot: { value: new THREE.Matrix3() }, closed: { value: 0 }, eye: { value: new THREE.Vector3() }, flat0: { value: 0 }, look: { value: new THREE.Vector3() } },
    vertexShader: 'varying vec3 p; void main(){ p=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: STUDIO + `
#include <common>
varying vec3 p; uniform vec4 P[${NP}]; uniform vec3 tint, eye, look; uniform mat3 rot; uniform float ior, closed, flat0;
void hit(vec3 o, vec3 d, out float t, out vec3 n){ t=1e9; n=vec3(0.,0.,1.); for(int i=0;i<${NP};i++){ float k=dot(P[i].xyz,d); if(k>1e-5){ float s=(P[i].w-dot(P[i].xyz,o))/k; if(s<t){ t=s; n=P[i].xyz; } } } t=max(t,0.); }
float fr(float c, float n1, float n2){ float r=(n1-n2)/(n1+n2); r*=r; return r+(1.-r)*pow(1.-c,5.); }
vec3 outside(vec3 d){ vec3 w=normalize(rot*d); vec3 c=studio(w); if(d.z<-.05) c=mix(c,vec3(.60,.565,.53)*mix(.62,.55+.6*clamp(-d.z,0.,1.),closed),mix(.45,.88,closed)); return c; }
void main(){ vec3 d=flat0>.5?look:normalize(p-eye), n=normalize(cross(dFdx(p),dFdy(p))); if(dot(n,d)>0.) n=-n;
 float F=fr(clamp(-dot(d,n),0.,1.),1.,ior); vec3 col=F*studio(normalize(rot*reflect(d,n))); vec3 r=refract(d,n,1./ior), o=p, acc=vec3(0.); float T=1.-F, len=0.;
 for(int b=0;b<6;b++){ float t; vec3 m; hit(o,r,t,m); o+=r*t; len+=t; vec3 q=refract(r,-m,ior); vec3 ab=pow(tint,vec3(.35+len*.10)); if(dot(q,q)<.01){ r=reflect(r,-m); } else { float f=fr(clamp(dot(q,m),0.,1.),1.,ior); acc+=T*(1.-f)*outside(q)*ab; T*=f; r=reflect(r,-m); } o-=m*1e-4; if(T<.02) break; }
 acc+=T*vec3(.55,.52,.49)*tint; col+=acc; col=max(vec3(0.),(col-.55)*1.28+.56); gl_FragColor=vec4(col,1.);
 #include <tonemapping_fragment>
 #include <colorspace_fragment>
}` });
  const m4 = new THREE.Matrix4(), v = new THREE.Vector3();
  const aim = (r, sc, cam, g, mt, mesh) => { const u = mt.uniforms; m4.copy(mesh.matrixWorld).invert(); u.eye.value.setFromMatrixPosition(cam.matrixWorld).applyMatrix4(m4); u.rot.value.setFromMatrix4(mesh.matrixWorld); u.flat0.value = cam.isOrthographicCamera ? 1 : 0; cam.getWorldDirection(v); u.look.value.copy(v).transformDirection(m4); mt.uniformsNeedUpdate = true; };
  return { metal, env, gem(planes, color, ior, closed) { const m = stone.clone(); planes.forEach((q, i) => m.uniforms.P.value[i].set(...q)); m.uniforms.tint.value.set(color); m.uniforms.ior.value = ior; m.uniforms.closed.value = closed ? 1 : 0; return m; }, aim };
}
