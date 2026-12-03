const stage = document.querySelector('#world-stage');
const spacer = document.querySelector('#scroll-spacer');
const hudProgress = document.querySelector('#hud-progress');
const hudLabel = document.querySelector('#hud-label');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
window.scrollTo(0, 0);
const times = [0, .2, .4, .6, .8, 1];
const waypoints = [{x:0,y:0},{x:0,y:100},{x:100,y:100},{x:200,y:100},{x:200,y:200},{x:200,y:300}];
let targetProgress = 0;
let currentProgress = 0;
function readProgress() {
  targetProgress = Math.min(1, Math.max(0, scrollY / Math.max(1, spacer.offsetHeight - innerHeight)));
}
function pathAt(progress) {
  let i = 0;
  while (i < times.length - 2 && progress > times[i + 1]) i++;
  const local = Math.min(1, Math.max(0, (progress - times[i]) / (times[i + 1] - times[i])));
  const a = waypoints[i], b = waypoints[i + 1];
  return {x:a.x + (b.x-a.x)*local, y:a.y + (b.y-a.y)*local, axis:b.x!==a.x?'horizontal':'vertical', segment:i};
}
function render2D() {
  currentProgress += (targetProgress - currentProgress) * .08;
  if (Math.abs(targetProgress - currentProgress) < .0001) currentProgress = targetProgress;
  const position = pathAt(currentProgress);
  stage.style.transform = `translate3d(${-position.x}vw, ${-position.y}vh, 0)`;
  hudProgress.style.width = `${currentProgress * 100}%`;
  const chapters=['HERO','ABOUT','PROJECTS','SKILLS','ACHIEVEMENTS','CONTACT']; const chapter=chapters[Math.min(5,Math.floor(currentProgress*6))];
  hudLabel.textContent = `${String(Math.min(6, Math.floor(currentProgress * 6) + 1)).padStart(2,'0')} / 06 — ${chapter} · ${position.axis.toUpperCase()}`;
  window.dispatchEvent(new CustomEvent('world:frame', {detail:{progress:currentProgress, pageX:position.x, pageY:position.y, axis:position.axis, segment:position.segment}}));
  requestAnimationFrame(render2D);
}
window.addEventListener('scroll', readProgress, {passive:true});
window.addEventListener('resize', readProgress, {passive:true});
readProgress();
render2D();
function scrollToProgress(progress) { window.scrollTo({top:progress * Math.max(1, spacer.offsetHeight - innerHeight), behavior:'smooth'}); }
document.querySelectorAll('[data-target]').forEach(button => button.addEventListener('click', () => {
  const index = ['hero','about','projects','skills','achievements','contact'].indexOf(button.dataset.target);
  scrollToProgress(times[Math.max(0,index)]);
}));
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
 const card=document.createElement('button'); card.type='button'; card.className='project-card';
 const tag=document.createElement('small'); tag.textContent=`PROJECT / 0${index+1}`;
 const title=document.createElement('h3'); title.textContent=project.title;
 const desc=document.createElement('p'); desc.textContent=project.description;
 const tools=document.createElement('span'); tools.textContent=project.tools;
 card.append(tag,title,desc,tools);
 card.addEventListener('click',()=>{grid.querySelector('.active')?.classList.remove('active');card.classList.add('active');});
 grid.append(card);
});
const skillData={ai:['AI & Agentic systems','LangGraph · LangChain · CrewAI · MCP · RAG · LangSmith · Claude Code · Copilot · GenAI service innovation'],data:['Data & Machine Learning','BigQuery · BigQuery ML · Dataproc · Airflow · ARIMA · MVAD · ML model enablement · Python analytics · Power BI'],build:['Engineering','C · Python · SQL · Cipher Query · Linux · Git · Flask · FastAPI · CI/CD · Jenkins · Data quality · Pipeline scheduling · Troubleshooting'],cloud:['Cloud & Databases','GCP · Azure · Cloud Run · Docker · Tmux · MongoDB · Firebase · MySQL · MS SQL · PostgreSQL · Neo4j · AuraDB · GraphQL · Vector DBs']};
document.querySelectorAll('[data-skill]').forEach((button,index)=>button.addEventListener('click',()=>{
 document.querySelector('.skill-tabs .active')?.classList.remove('active'); button.classList.add('active');
 const [title,copy]=skillData[button.dataset.skill]; document.querySelector('#skill-index').textContent=`LAYER 0${index+1}`;
 document.querySelector('#skill-title').textContent=title; document.querySelector('#skill-copy').textContent=copy;
}));








