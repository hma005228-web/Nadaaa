const intro = document.getElementById("intro");
const shell = document.getElementById("siteShell");
const viewer = document.getElementById("viewer");
const images = Array.from({length:7}, (_,i)=>`images/art-${String(i+1).padStart(2,"0")}.jpg`);
let current = 0;
let viewerIndex = 0;

function enterSite(){
  if(intro.classList.contains("hide")) return;
  intro.classList.add("hide");
  shell.classList.add("ready");
  shell.setAttribute("aria-hidden","false");
  showPage("home");
  setTimeout(()=>showPage("gallery"), 2300);
}
setTimeout(enterSite, 6800);

function showPage(page){
  document.querySelectorAll(".page").forEach(el=>el.classList.remove("active-page"));
  document.getElementById(page==="home"?"homePage":"galleryPage").classList.add("active-page");
  document.querySelectorAll(".nav-link").forEach(a=>a.classList.toggle("active",a.dataset.page===page));
  history.replaceState(null,"",`#${page}`);
  window.scrollTo({top:0,behavior:"smooth"});
}
document.querySelectorAll("[data-page]").forEach(el=>el.addEventListener("click",e=>{
  e.preventDefault(); showPage(el.dataset.page);
}));

const track = document.getElementById("artTrack");
const trackWindow = document.querySelector(".art-track-window");
const dots = [...document.querySelectorAll(".dot")];
function visibleCards(){return window.innerWidth<=700?1:(window.innerWidth<=1024?2:3)}
function maxIndex(){return images.length-visibleCards()}
function updateGallery(){
  current=Math.max(0,Math.min(current,maxIndex()));
  const card=track.querySelector(".art-card");
  const gap=parseFloat(getComputedStyle(track).gap)||0;
  const step=card.getBoundingClientRect().width+gap;
  track.style.transform=`translateX(${-current*step}px)`;
  dots.forEach((d,i)=>d.classList.toggle("current",i===current));
  document.getElementById("currentCount").textContent=String(current+1).padStart(2,"0");
}
document.getElementById("prevBtn").addEventListener("click",()=>{current=current<=0?maxIndex():current-1;updateGallery()});
document.getElementById("nextBtn").addEventListener("click",()=>{current=current>=maxIndex()?0:current+1;updateGallery()});
dots.forEach(d=>d.addEventListener("click",()=>{current=Math.min(Number(d.dataset.index),maxIndex());updateGallery()}));
window.addEventListener("resize",updateGallery);

let startX=0, startY=0, dragging=false;
trackWindow.addEventListener("touchstart",e=>{startX=e.touches[0].clientX;startY=e.touches[0].clientY;dragging=true},{passive:true});
trackWindow.addEventListener("touchend",e=>{
  if(!dragging)return;const dx=e.changedTouches[0].clientX-startX;const dy=e.changedTouches[0].clientY-startY;
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)){current=dx<0?Math.min(maxIndex(),current+1):(current>0?current-1:maxIndex());updateGallery()}
  dragging=false;
},{passive:true});
let mouseDown=false,mouseStart=0;
trackWindow.addEventListener("mousedown",e=>{mouseDown=true;mouseStart=e.clientX;trackWindow.classList.add("dragging")});
window.addEventListener("mouseup",e=>{if(!mouseDown)return;const dx=e.clientX-mouseStart;if(Math.abs(dx)>45){current=dx<0?Math.min(maxIndex(),current+1):(current>0?current-1:maxIndex());updateGallery()}mouseDown=false;trackWindow.classList.remove("dragging")});

function openViewer(index){
  viewerIndex=index;
  document.getElementById("viewerImage").src=images[viewerIndex];
  document.getElementById("viewerIndex").textContent=`${String(viewerIndex+1).padStart(2,"0")} / 07`;
  viewer.classList.add("open");viewer.setAttribute("aria-hidden","false");document.body.style.overflow="hidden";
}
function closeViewer(){viewer.classList.remove("open");viewer.setAttribute("aria-hidden","true");document.body.style.overflow=""}
function moveViewer(dir){viewerIndex=(viewerIndex+dir+images.length)%images.length;document.getElementById("viewerImage").src=images[viewerIndex];document.getElementById("viewerIndex").textContent=`${String(viewerIndex+1).padStart(2,"0")} / 07`}
document.querySelectorAll(".art-card").forEach(card=>card.addEventListener("click",()=>openViewer(Number(card.dataset.index))));
document.getElementById("closeViewer").addEventListener("click",closeViewer);
document.getElementById("viewerPrev").addEventListener("click",()=>moveViewer(-1));
document.getElementById("viewerNext").addEventListener("click",()=>moveViewer(1));
viewer.addEventListener("click",e=>{if(e.target===viewer)closeViewer()});
window.addEventListener("keydown",e=>{if(!viewer.classList.contains("open"))return;if(e.key==="Escape")closeViewer();if(e.key==="ArrowLeft")moveViewer(-1);if(e.key==="ArrowRight")moveViewer(1)});
if(location.hash==="#gallery"){enterSite();setTimeout(()=>showPage("gallery"),2400)}
updateGallery();