import * as THREE from 'three';
const canvas = document.querySelector('#page-canvas');
if (!canvas || !window.WebGLRenderingContext) throw new Error('WebGL is unavailable in this browser.');
// Phones and tablets get a lighter scene: no MSAA, a lower pixel-ratio cap and fewer particles.
const lite = matchMedia('(pointer: coarse), (max-width: 760px)').matches;
const maxPixelRatio = lite ? 1.5 : 2;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let renderer;
try { renderer = new THREE.WebGLRenderer({canvas, alpha:true, antialias:!lite, powerPreference:'high-performance'}); }
catch (error) { console.warn('Three.js renderer unavailable.', error); }
if (renderer) {
 renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxPixelRatio));
 renderer.setSize(innerWidth, innerHeight);
 renderer.outputColorSpace = THREE.SRGBColorSpace;
 renderer.toneMapping = THREE.ACESFilmicToneMapping;
 renderer.toneMappingExposure = 1.08;
 renderer.setClearColor(0xf2f1ea, 0);
 const scene = new THREE.Scene();
 scene.fog = new THREE.FogExp2(0xf2f1ea, .0017);
 const FOV = 42, BASE_Z = 20;
 const camera = new THREE.PerspectiveCamera(FOV, innerWidth/innerHeight, .1, 600); camera.position.z = BASE_Z;
 const ambient = new THREE.HemisphereLight(0xf9f7ef, 0x89917f, 2.1); scene.add(ambient);
 const sun = new THREE.DirectionalLight(0xffffff, 2.1); sun.position.set(-10, 16, 24); scene.add(sun);
 const soft = new THREE.PointLight(0xb0c995, 180, 90); scene.add(soft);
 const clayLight = new THREE.PointLight(0xc98e7d, 125, 90); scene.add(clayLight);
 const colors = {sage:0x788d62, clay:0xb67d6e, ink:0x343d35, cream:0xe8e7dc};
 const world = new THREE.Group(); scene.add(world);
 // Section anchors use viewport-space coordinates converted to the camera's world frustum.
 const sectionCenters = [[50,50],[50,150],[150,150],[250,150],[250,250],[250,350]];
 const station = sectionCenters.map(([x,y])=>new THREE.Vector3(x*innerWidth/100*2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z/innerHeight, -y*innerHeight/100*2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z/innerHeight, 0));
 const hero = new THREE.Group(); hero.position.copy(station[0]); hero.scale.setScalar(1.42); world.add(hero);
 const core = new THREE.Mesh(new THREE.IcosahedronGeometry(2.05,3),new THREE.MeshStandardMaterial({color:colors.sage,metalness:.28,roughness:.31,wireframe:true,transparent:true,opacity:.78})); hero.add(core);
 const coreSolid = new THREE.Mesh(new THREE.DodecahedronGeometry(1.18,1),new THREE.MeshStandardMaterial({color:colors.cream,metalness:.24,roughness:.25,transparent:true,opacity:.92})); hero.add(coreSolid);
 const shardGeo = new THREE.BufferGeometry();
 const shardPoints = [];
 for(let i=0;i<95;i++){const a=i*2.399, r=2.6+((i*37)%100)/100*3, y=Math.sin(i*1.73)*2.5; shardPoints.push(Math.cos(a)*r,y,Math.sin(a)*r*.45);}
 shardGeo.setAttribute('position',new THREE.Float32BufferAttribute(shardPoints,3));
 const shards = new THREE.Points(shardGeo,new THREE.PointsMaterial({color:colors.clay,size:.075,transparent:true,opacity:.95})); hero.add(shards);
 // About: a larger double helix, with ladder rungs and softly lit nodes.
 const about = new THREE.Group(); about.position.copy(station[1]); about.scale.setScalar(1.3); world.add(about);
 const strandA=[],strandB=[];for(let i=0;i<=96;i++){const t=i/96,x=(t-.5)*11.5,a=t*Math.PI*5;strandA.push(new THREE.Vector3(x,Math.cos(a)*1.5,Math.sin(a)*.95));strandB.push(new THREE.Vector3(x,Math.cos(a+Math.PI)*1.5,Math.sin(a+Math.PI)*.95));}
 for(const [points,color] of [[strandA,colors.sage],[strandB,colors.clay]]){const curve=new THREE.CatmullRomCurve3(points);about.add(new THREE.Mesh(new THREE.TubeGeometry(curve,180,.075,8,false),new THREE.MeshStandardMaterial({color,metalness:.2,roughness:.32,transparent:true,opacity:.88,emissive:color,emissiveIntensity:.08})));}
 for(let i=0;i<=22;i++){const t=i/22,x=(t-.5)*11.5,a=t*Math.PI*5;const left=new THREE.Vector3(x,Math.cos(a)*1.5,Math.sin(a)*.95),right=new THREE.Vector3(x,Math.cos(a+Math.PI)*1.5,Math.sin(a+Math.PI)*.95);const rung=new THREE.Line(new THREE.BufferGeometry().setFromPoints([left,right]),new THREE.LineBasicMaterial({color:colors.ink,transparent:true,opacity:.28}));about.add(rung);for(const p of [left,right]){const bead=new THREE.Mesh(new THREE.SphereGeometry(.13,14,10),new THREE.MeshStandardMaterial({color:i%3===0?colors.clay:colors.sage,emissive:colors.sage,emissiveIntensity:.1,transparent:true,opacity:.88}));bead.position.copy(p);about.add(bead);}} // Projects: simple dimensional panels behind the matching HTML project section.
 const projects = new THREE.Group(); projects.position.copy(station[2]); world.add(projects);
 for(let i=0;i<5;i++){const group=new THREE.Group();group.position.set((i-2)*3.15,Math.sin(i*1.7)*.75,-(i%3)*.65);group.userData.baseY=group.position.y;group.rotation.z=(i-2)*.035;projects.add(group);const width=2.8,height=1.85;const material=new THREE.MeshStandardMaterial({color:[colors.cream,colors.sage,colors.clay,colors.ink,colors.cream][i],metalness:.12,roughness:.58,transparent:true,opacity:.76});const panel=new THREE.Mesh(new THREE.BoxGeometry(width,height,.045),material);group.add(panel);const edges=new THREE.LineSegments(new THREE.EdgesGeometry(panel.geometry),new THREE.LineBasicMaterial({color:colors.ink,transparent:true,opacity:.62}));group.add(edges);for(let j=0;j<3;j++){const bar=new THREE.Mesh(new THREE.BoxGeometry(width*(.24+j*.12),.035,.02),new THREE.MeshBasicMaterial({color:colors.ink,transparent:true,opacity:.23}));bar.position.set(-width*.27,-.3+j*.17,.04);group.add(bar);}}
 // Skills: a linked constellation that sits behind the skills content.
 const skills=new THREE.Group();skills.position.copy(station[3]);skills.scale.setScalar(1.28);world.add(skills);const skillPts=[];
 for(let i=0;i<18;i++){const t=i/17,p=new THREE.Vector3((t-.5)*8,Math.sin(t*Math.PI*3)*1.8,Math.cos(t*Math.PI*4)*1.2);skillPts.push(p);const dot=new THREE.Mesh(new THREE.IcosahedronGeometry(.09+(i%4)*.025,1),new THREE.MeshStandardMaterial({color:i%5===0?colors.clay:colors.sage,emissive:colors.sage,emissiveIntensity:.1}));dot.position.copy(p);skills.add(dot);if(i){skills.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints([skillPts[i-1],p]),new THREE.LineBasicMaterial({color:colors.sage,transparent:true,opacity:.36})));}}
 // Contact: one flowing, non-circular spline as the last spatial marker.
 const contact=new THREE.Group();contact.position.copy(station[5]);world.add(contact);
 const achievements=new THREE.Group();achievements.position.copy(station[4]);world.add(achievements);const awardCore=new THREE.Mesh(new THREE.DodecahedronGeometry(1.5,1),new THREE.MeshStandardMaterial({color:colors.sage,metalness:.32,roughness:.28,transparent:true,opacity:.8,emissive:colors.sage,emissiveIntensity:.12}));achievements.add(awardCore);for(let i=0;i<5;i++){const shard=new THREE.Mesh(new THREE.OctahedronGeometry(.38+(i%2)*.14,0),new THREE.MeshStandardMaterial({color:i%2?colors.clay:colors.cream,metalness:.18,roughness:.3,transparent:true,opacity:.84,emissive:i%2?colors.clay:colors.cream,emissiveIntensity:.1}));const a=i*Math.PI*2/5;shard.position.set(Math.cos(a)*2.5,Math.sin(a)*1.8,Math.sin(a*2)*.65);achievements.add(shard);const stem=new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0,0,0),shard.position.clone()]),new THREE.LineBasicMaterial({color:colors.sage,transparent:true,opacity:.3}));achievements.add(stem);}

 const ribbonPoints=[];for(let i=0;i<60;i++){const t=i/59;ribbonPoints.push(new THREE.Vector3((t-.5)*10,Math.sin(t*Math.PI*2)*1.15,Math.sin(t*Math.PI*3)*.85));}
 const ribbon=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(ribbonPoints),140,.075,8,false),new THREE.MeshStandardMaterial({color:colors.clay,metalness:.14,roughness:.36,emissive:colors.clay,emissiveIntensity:.09}));contact.add(ribbon);
 // Ambient particles fill the entire 3-by-4 viewport world without competing with text.
 const count=lite?700:1500, positions=new Float32Array(count*3), drift=new Float32Array(count*2);const spanFor=(w,h)=>[w*3*2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z/h,h*4*2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z/h];let [worldSpanX,worldSpanY]=spanFor(innerWidth,innerHeight);
 for(let i=0;i<count;i++){positions[i*3]=Math.random()*worldSpanX;positions[i*3+1]=-Math.random()*worldSpanY;positions[i*3+2]=-8-Math.random()*55;drift[i*2]=.002+Math.random()*.006;drift[i*2+1]=.001+Math.random()*.004;}
 const particleGeo=new THREE.BufferGeometry();particleGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const particles=new THREE.Points(particleGeo,new THREE.PointsMaterial({color:colors.ink,size:.12,transparent:true,opacity:.1,sizeAttenuation:true}));world.add(particles);
 let pageX=0,pageY=0,axis='vertical',mouseX=0,mouseY=0,boostUntil=0,progress=0;const cameraGoal=new THREE.Vector3(),lookGoal=new THREE.Vector3(),hoverProbe=new THREE.Vector3();let globeHovered=false;
 window.addEventListener('world:frame',e=>{pageX=e.detail.pageX;pageY=e.detail.pageY;axis=e.detail.axis;progress=e.detail.progress;});
 window.addEventListener('pointermove',e=>{mouseX=e.clientX/innerWidth*2-1;mouseY=e.clientY/innerHeight*2-1;},{passive:true});
 window.addEventListener('field:boost',()=>{boostUntil=performance.now()+900;});
 function resize(){const w=innerWidth,h=innerHeight;renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,maxPixelRatio));renderer.setSize(w,h);camera.aspect=w/h;const vh=2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z;sectionCenters.forEach(([x,y],i)=>station[i].set(x*w/100*vh/h,-y*vh/100,0));hero.position.copy(station[0]);about.position.copy(station[1]);projects.position.copy(station[2]);skills.position.copy(station[3]);contact.position.copy(station[5]);achievements.position.copy(station[4]);camera.updateProjectionMatrix();
  // Re-fit the particle field to the new aspect ratio (e.g. a phone rotating between portrait and landscape).
  const [nextSpanX,nextSpanY]=spanFor(w,h);const kx=nextSpanX/worldSpanX;for(let i=0;i<count;i++)positions[i*3]*=kx;worldSpanX=nextSpanX;worldSpanY=nextSpanY;}
 window.addEventListener('resize',resize,{passive:true});resize();
 let rafId=0;const lerp=(a,b,t)=>a+(b-a)*t;
 function animate(){rafId=requestAnimationFrame(animate);const m=reduced.matches?0:1,now=m?performance.now():0,z=BASE_Z+Math.sin(progress*Math.PI*4)*.7+(performance.now()<boostUntil?1.8:0);const viewH=2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z;const unitX=viewH*camera.aspect/100,unitY=viewH/100;const centerX=(pageX+50)*unitX,centerY=-(pageY+50)*unitY;cameraGoal.set(centerX+mouseX*.18,centerY-mouseY*.14,z);camera.position.x=lerp(camera.position.x,cameraGoal.x,.12);camera.position.y=lerp(camera.position.y,cameraGoal.y,.12);camera.position.z=lerp(camera.position.z,cameraGoal.z,.12);const stableViewH=2*Math.tan(THREE.MathUtils.degToRad(FOV/2))*BASE_Z;camera.fov=THREE.MathUtils.radToDeg(2*Math.atan(stableViewH/(2*camera.position.z)));camera.updateProjectionMatrix();lookGoal.set(centerX+mouseX*.08,centerY-mouseY*.06,0);camera.lookAt(lookGoal);const turn=Math.sin(progress*Math.PI*8);camera.rotation.z=lerp(camera.rotation.z,axis==='horizontal'?turn*.012:turn*.005,.05);camera.updateMatrixWorld(true);scene.updateMatrixWorld(true);hero.getWorldPosition(hoverProbe);hoverProbe.project(camera);const nextHover=Math.hypot(hoverProbe.x-mouseX,hoverProbe.y+mouseY)<.3;if(nextHover!==globeHovered){globeHovered=nextHover;document.body.style.cursor=globeHovered?'pointer':'';}hero.scale.setScalar(lerp(hero.scale.x,globeHovered?1.5:1.42,.12));hero.rotation.x=lerp(hero.rotation.x,globeHovered?mouseY*.34:Math.sin(now*.0003)*.035,.1);hero.rotation.z=lerp(hero.rotation.z,globeHovered?mouseX*.38:0,.1);core.scale.setScalar(lerp(core.scale.x,globeHovered?1.06:1,.12));core.rotation.x+=m*(globeHovered ? .014 : .0028);core.rotation.y+=m*(globeHovered ? .021 : .004);coreSolid.rotation.y-=m*(globeHovered ? .012 : .0045);shards.rotation.y-=m*(globeHovered ? .006 : .0012);shards.rotation.x+=m*.0007;hero.position.y=station[0].y+Math.sin(now*.0008)*.28;soft.intensity=globeHovered?280:180;about.rotation.y=Math.sin(now*.00032)*.2;about.rotation.x=Math.sin(now*.00023)*.08;projects.children.forEach((obj,i)=>{obj.position.y=obj.userData.baseY+Math.sin(now*.001+i*1.4)*.34;obj.rotation.y=Math.sin(now*.00045+i)*.16;});skills.rotation.y=Math.sin(now*.00024)*.15;skills.rotation.x=Math.sin(now*.0003)*.08;contact.rotation.y=Math.sin(now*.00028)*.13;achievements.rotation.y=Math.sin(now*.00022)*.18;achievements.rotation.x=Math.sin(now*.00031)*.08;awardCore.rotation.y-=m*.003;const particlePositions=particleGeo.attributes.position.array;for(let i=0;i<count;i++){const x=i*3,y=x+1;particlePositions[x]+=m*drift[i*2];particlePositions[y]+=m*drift[i*2+1];if(particlePositions[x]>worldSpanX)particlePositions[x]=0;if(particlePositions[y]>0)particlePositions[y]=-worldSpanY;}particleGeo.attributes.position.needsUpdate=true;soft.position.set(centerX+3,centerY+2,7);clayLight.position.set(centerX-4,centerY-2,2);renderer.render(scene,camera);}
 animate();
 // Keep exactly one render loop: stop it while the tab is hidden and restart it (once) when it returns.
 document.addEventListener('visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(rafId);rafId=0;}else if(!rafId)animate();});
}














