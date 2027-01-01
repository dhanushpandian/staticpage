const root = document.documentElement;
const viewport = document.querySelector('#viewport');
const stage = document.querySelector('#world-stage');
const spacer = document.querySelector('#scroll-spacer');
const hudProgress = document.querySelector('#hud-progress');
const hudLabel = document.querySelector('#hud-label');
const sections = [...document.querySelectorAll('.world-section')]; // DOM order is the journey order
const chapters = ['HERO','ABOUT','PROJECTS','SKILLS','ACHIEVEMENTS','CONTACT'];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const coarsePointer = matchMedia('(pointer: coarse)');
const narrow = matchMedia('(max-width: 760px)');
const heightUnit = CSS.supports('height', '100dvh') ? 'dvh' : 'vh';
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const times = [0, .2, .4, .6, .8, 1];
const waypoints = [{x:0,y:0},{x:0,y:100},{x:100,y:100},{x:200,y:100},{x:200,y:200},{x:200,y:300}];
const clamp01 = value => Math.min(1, Math.max(0, value));

// Two layouts share one page:
//  - spatial: the fixed stage travels between screens as you scroll (needs every section to fit one screen)
//  - stacked: plain vertical page (html.stacked), used on phones and any window too short for the spatial layout
let stacked = root.classList.contains('stacked');
let targetProgress = 0;
let currentProgress = 0;
let currentIndex = 0;
let sectionMids = [];
let lastLabel = '';

function readProgress() {
  if (!stacked) targetProgress = clamp01(scrollY / Math.max(1, spacer.offsetHeight - innerHeight));
}
function pathAt(progress) {
  let i = 0;
  while (i < times.length - 2 && progress > times[i + 1]) i++;
  const local = clamp01((progress - times[i]) / (times[i + 1] - times[i]));
  const a = waypoints[i], b = waypoints[i + 1];
  return {x:a.x + (b.x-a.x)*local, y:a.y + (b.y-a.y)*local, axis:b.x!==a.x?'horizontal':'vertical', segment:i};
}
function measureStack() {
  sectionMids = sections.map(section => { const box = section.getBoundingClientRect(); return box.top + scrollY + box.height / 2; });
}
// Stacked layout: map the scroll position onto the same waypoints so the 3D scene travels with the page.
function stackedState() {
  if (sectionMids.length < 2) return {x:0, y:0, axis:'vertical', segment:0, index:0};
  const center = scrollY + innerHeight / 2;
  let i = 0;
  while (i < sectionMids.length - 2 && center > sectionMids[i + 1]) i++;
  const local = clamp01((center - sectionMids[i]) / Math.max(1, sectionMids[i + 1] - sectionMids[i]));
  const a = waypoints[i], b = waypoints[i + 1];
  const index = sectionMids.findIndex((mid, k) => k === sectionMids.length - 1 || center < (mid + sectionMids[k + 1]) / 2);
  return {x:a.x + (b.x-a.x)*local, y:a.y + (b.y-a.y)*local, axis:b.x!==a.x?'horizontal':'vertical', segment:i, index};
}
function render2D() {
  let position;
  if (stacked) {
    targetProgress = currentProgress = clamp01(scrollY / Math.max(1, root.scrollHeight - innerHeight));
    position = stackedState();
    currentIndex = position.index;
  } else {
    currentProgress += (targetProgress - currentProgress) * .08;
    if (Math.abs(targetProgress - currentProgress) < .0001) currentProgress = targetProgress;
    position = pathAt(currentProgress);
    currentIndex = Math.min(5, Math.floor(currentProgress * 6));
    stage.style.transform = `translate3d(${-position.x}vw, ${-position.y}${heightUnit}, 0)`;
  }
  hudProgress.style.width = `${currentProgress * 100}%`;
  const label = `${String(currentIndex + 1).padStart(2,'0')} / 06 — ${chapters[currentIndex]}${stacked ? '' : ` · ${position.axis.toUpperCase()}`}`;
  if (label !== lastLabel) hudLabel.textContent = lastLabel = label;
  window.dispatchEvent(new CustomEvent('world:frame', {detail:{progress:currentProgress, pageX:position.x, pageY:position.y, axis:position.axis, segment:position.segment}}));
  requestAnimationFrame(render2D);
}
window.addEventListener('scroll', readProgress, {passive:true});
window.addEventListener('resize', readProgress, {passive:true});

function jumpTo(index, smooth) {
  const behavior = smooth && !reduceMotion.matches ? 'smooth' : 'auto';
  if (stacked) sections[index].scrollIntoView({behavior, block:'start'});
  else window.scrollTo({top:times[index] * Math.max(1, spacer.offsetHeight - innerHeight), behavior});
}
document.querySelectorAll('[data-target]').forEach(button => button.addEventListener('click', () => {
  jumpTo(Math.max(0, sections.findIndex(section => section.id === button.dataset.target)), true);
}));

// Pick the layout. The spatial layout is kept whenever every section's content fits on one screen
// (with room left for the HUD, and for the contact links pinned to the bottom of the contact section).
function spatialFits() {
  return sections.every(section => {
    const box = section.getBoundingClientRect();
    const content = section.querySelector('.section-content').getBoundingClientRect();
    return content.bottom - box.top <= innerHeight - (section.id === 'contact' ? 104 : 56);
  });
}
let lastWidth = 0, lastHeight = 0, modeQueued = false;
function applyMode() {
  const wasStacked = stacked, index = currentIndex;
  root.classList.remove('stacked'); // measure the spatial layout first
  stacked = narrow.matches || !spatialFits();
  root.classList.toggle('stacked', stacked);
  lastWidth = innerWidth; lastHeight = innerHeight;
  if (stacked) measureStack();
  if (stacked !== wasStacked) { jumpTo(index, false); requestAnimationFrame(() => jumpTo(index, false)); } // again once layout has settled
  readProgress();
}
window.addEventListener('resize', () => {
  if (modeQueued) return;
  modeQueued = true;
  requestAnimationFrame(() => {
    modeQueued = false;
    // Mobile browsers fire resize as the URL bar shows and hides; ignore those small height-only changes.
    if (coarsePointer.matches && innerWidth === lastWidth && Math.abs(innerHeight - lastHeight) < 160) return;
    applyMode();
  });
}, {passive:true});
new ResizeObserver(() => { if (stacked) measureStack(); }).observe(stage);

// Keyboard: focusing something on another screen travels there (and stops the browser scrolling the clipped stage).
viewport.addEventListener('scroll', () => { viewport.scrollTop = 0; viewport.scrollLeft = 0; });
document.addEventListener('focusin', event => {
  if (stacked) return;
  const index = sections.indexOf(event.target.closest('.world-section'));
  if (index >= 0 && index !== currentIndex) jumpTo(index, true);
});
const projects = [
 {title:'Network Health Analysis',description:'Enabled ARIMA and MVAD models for router packet analysis, surfacing network-health patterns and operational insights.',tools:'Python · ARIMA · MVAD · Telecom Analytics'},
 {title:'Team CI/CD Pipeline',description:'Built a team pipeline that standardized and automated deployment workflows.',tools:'CI/CD · Git · Jenkins · Cloud'},
 {title:'Synthetic Data Generator',description:'A cloud workflow for generating synthetic data with agentic orchestration and BigQuery.',tools:'LangGraph · BigQuery · Cloud Run · Streamlit'},
 {title:'LLM & Graph Based Medical Analysis',description:'Explore in-silico medical data through knowledge graphs and LLM workflows.',tools:'Python · Neo4j · Ollama · OpenAI API · Flask · D3.js'},
 {title:'Sales Sense AI',description:'An ML powered sales commission app with dynamic commission insights.',tools:'React · Flask · PostgreSQL · Firebase · scikit-learn'},
 {title:'Visual Search Engine',description:'A visual discovery experience powered by deep learning classification.',tools:'Next.js · TensorFlow · OpenAI API · GPT-4 · Express · Flask · MongoDB · AWS'},
 {title:'Medi-Bot',description:'Automating recurring medication orders for senior medication management.',tools:'UiPath · RPA · Healthcare'}
];
const grid = document.querySelector('#project-grid');
projects.forEach((project,index) => {
 const card=document.createElement('button'); card.type='button'; card.className='project-card'; card.setAttribute('aria-pressed','false');
 const tag=document.createElement('small'); tag.textContent=`PROJECT / 0${index+1}`;
 const title=document.createElement('h3'); title.textContent=project.title;
 const desc=document.createElement('p'); desc.textContent=project.description;
 const tools=document.createElement('span'); tools.textContent=project.tools;
 card.append(tag,title,desc,tools);
 card.addEventListener('click',()=>{const prev=grid.querySelector('.active');prev?.classList.remove('active');prev?.setAttribute('aria-pressed','false');card.classList.add('active');card.setAttribute('aria-pressed','true');});
 grid.append(card);
});
const skillData={ai:['AI & Agentic systems','LangGraph · LangChain · CrewAI · MCP · RAG · LangSmith · Claude Code · Copilot · GenAI service innovation'],data:['Data & Machine Learning','BigQuery · BigQuery ML · Dataproc · Airflow · ARIMA · MVAD · ML model enablement · Python analytics · Power BI'],build:['Engineering','C · Python · SQL · Cipher Query · Linux · Git · Flask · FastAPI · CI/CD · Jenkins · Data quality · Pipeline scheduling · Troubleshooting'],cloud:['Cloud & Databases','GCP · Azure · Cloud Run · Docker · Tmux · MongoDB · Firebase · MySQL · MS SQL · PostgreSQL · Neo4j · AuraDB · GraphQL · Vector DBs']};
document.querySelectorAll('[data-skill]').forEach((button,index)=>button.addEventListener('click',()=>{
 const prev=document.querySelector('.skill-tabs .active'); prev?.classList.remove('active'); prev?.setAttribute('aria-pressed','false'); button.classList.add('active'); button.setAttribute('aria-pressed','true');
 const [title,copy]=skillData[button.dataset.skill]; document.querySelector('#skill-index').textContent=`LAYER 0${index+1}`;
 document.querySelector('#skill-title').textContent=title; document.querySelector('#skill-copy').textContent=copy;
}));

// Start once the project cards exist, and again when web fonts change the text metrics.
applyMode();
document.fonts?.ready.then(applyMode);
render2D();
