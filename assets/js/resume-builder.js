(async function(){
"use strict";
const $=id=>document.getElementById(id);let cv=null;let detectedRegion="international";
const configs={
"southern-africa":{label:"Zimbabwe / Southern Africa",format:"a4",font:10.2,heading:15,margin:17,line:1.32},
"east-africa":{label:"Kenya / East Africa",format:"a4",font:10.1,heading:15,margin:17,line:1.32},
"uk-europe":{label:"UK / Europe",format:"a4",font:9.8,heading:14.5,margin:17,line:1.28},
"gulf":{label:"Gulf / Middle East",format:"a4",font:10.2,heading:15,margin:18,line:1.34},
"north-america":{label:"USA / Canada",format:"letter",font:9.6,heading:14,margin:16,line:1.25},
"anz":{label:"Australia / New Zealand",format:"a4",font:10,heading:14.5,margin:17,line:1.3},
"international":{label:"International",format:"a4",font:10,heading:14.5,margin:17,line:1.3}
};
function regionFor(code){if(["ZW","ZA","BW","NA","ZM","MZ","AO","LS","SZ"].includes(code))return"southern-africa";if(["KE","UG","TZ","RW","ET"].includes(code))return"east-africa";if(["GB","IE","DE","FR","NL","BE","CH","AT","SE","NO","DK","FI","IS","PL","CZ","SK","SI","HU","RO","BG","HR","GR","PT","ES","IT","LT","LV","EE","RS"].includes(code))return"uk-europe";if(["AE","SA","QA","BH","KW","OM"].includes(code))return"gulf";if(["US","CA"].includes(code))return"north-america";if(["AU","NZ"].includes(code))return"anz";return"international";}
function safeText(el,value){$(el).textContent=value||""}
function list(el,items){$(el).replaceChildren(...(items||[]).map(v=>{const li=document.createElement("li");li.textContent=v;return li;}));}
function render(){if(!$("summary"))return;safeText("summary",cv.summary);safeText("skills",cv.skills.join(" · "));list("credentials",cv.credentials.concat(cv.githubCredentials||[]));list("education",cv.education);safeText("notice",cv.notice);safeText("mobility",cv.mobility);const root=$("experience");root.replaceChildren();cv.experience.forEach(job=>{const box=document.createElement("div");box.className="job";const h=document.createElement("h3");h.textContent=job.role+" — "+job.company;const p=document.createElement("p");p.className="muted";p.textContent=job.dates;const ul=document.createElement("ul");job.items.forEach(s=>{const li=document.createElement("li");li.textContent=s;ul.append(li)});box.append(h,p,ul);root.append(box);});}
function say(text){if($("status"))$("status").textContent=text;}
async function detect(){try{const r=await fetch("https://ipapi.co/country/",{cache:"no-store",signal:AbortSignal.timeout?AbortSignal.timeout(4000):undefined});if(!r.ok)throw Error("lookup");const code=(await r.text()).trim().toUpperCase();detectedRegion=regionFor(code);if($("region")){$("region").value="auto";say("Suggested format: "+configs[detectedRegion].label+". You can change it manually.");}else{say("Format for your location: "+configs[detectedRegion].label+".");} }catch(e){detectedRegion="international";say($("region")?"Automatic location detection is unavailable. International format selected; you can choose another format.":"Location could not be detected, so the international format will be used.");}}
function build(){
if(!window.jspdf||!window.jspdf.jsPDF)throw Error("PDF library did not load. Check your connection and try again.");
const select=$("region");const key=!select||select.value==="auto"?detectedRegion:select.value;const cfg=configs[key]||configs.international;
const pageFormat=cfg.format;
let doc=null,pages=0,fitScale=1;
for(let scale=1;scale>=0.60;scale-=0.04){
doc=new window.jspdf.jsPDF({orientation:"portrait",unit:"mm",format:pageFormat});
const pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight(),x=cfg.margin,w=pageW-cfg.margin*2;
const topMargin=20,bottomMargin=20,bodyBottom=pageH-bottomMargin;
const baseFont=cfg.font*scale,headingFont=cfg.heading*scale;
/* Font sizes are in points but the page is measured in millimetres. */
const line=cfg.line*25.4/72;
let y=topMargin;
const nextPage=()=>{doc.addPage();y=topMargin;};
const write=(value,size,leading,indent=0,style="normal")=>{
doc.setFont("helvetica",style);doc.setFontSize(size);
const lines=doc.splitTextToSize(String(value),w-indent);
for(const lineText of lines){if(y+leading>bodyBottom)nextPage();doc.text(lineText,x+indent,y);y+=leading;}
return y;
};
const heading=(label)=>{
y+=2.2*scale;
if(y+9>bodyBottom)nextPage();
doc.setFont("helvetica","bold");doc.setFontSize(headingFont);doc.text(label,x,y);y+=6.2*scale;
};
const para=value=>{write(value,baseFont,baseFont*line);y+=1.2*scale;};
doc.setProperties({title:cv.name+" — "+cfg.label+" CV",subject:"Regional CV format",author:cv.name,creator:"masiya-hub.org CV builder"});
doc.setFont("helvetica","bold");doc.setFontSize(20*scale);write(cv.name,20*scale,7*scale,0,"bold");
write(cv.headline,10.2*scale,4.5*scale,0,"bold");
write(cv.location+" | "+cv.links.map(l=>l.url).join(" | "),8.5*scale,4*scale);
y+=2*scale;doc.setDrawColor(95,125,150);doc.setLineWidth(0.35);doc.line(x,y,pageW-x,y);y+=5*scale;
heading("PROFESSIONAL PROFILE");para(cv.summary);
heading("TECHNICAL SKILLS");para(cv.skills.join(" · "));
heading("PROFESSIONAL EXPERIENCE");
cv.experience.forEach(job=>{
write(job.role+" — "+job.company,baseFont+.2*scale,baseFont*line,0,"bold");
write(job.dates,baseFont-.2*scale,baseFont*line,0,"italic");
job.items.forEach(item=>write("• "+item,baseFont,baseFont*line,2));
y+=1.1*scale;
});
heading("CERTIFICATIONS & PROFESSIONAL CREDENTIALS");
cv.credentials.concat(cv.githubCredentials||[]).forEach(v=>write("• "+v,baseFont,baseFont*line));
heading("EDUCATION");cv.education.forEach(v=>write("• "+v,baseFont,baseFont*line));
heading("EVIDENCE BOUNDARY");para(cv.notice);
heading("MOBILITY & WORK AUTHORISATION");para(cv.mobility);
pages=doc.getNumberOfPages();fitScale=scale;
if(pages<=2)break;
}
if(pages>2)throw Error("The full CV content cannot fit within two pages at a readable font size. Please shorten the content before downloading.");
const pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight();
for(let i=1;i<=pages;i++){
doc.setPage(i);doc.setFont("helvetica","normal");doc.setFontSize(8.5*fitScale);doc.setTextColor(85,100,118);
doc.text(cv.name+" | "+cfg.label+" | "+i+"/"+pages,pageW/2,pageH-10,{align:"center"});
}
doc.save("Hazvinei_Masiya_Resume.pdf");
say("Downloaded "+cfg.label+" PDF ("+cfg.format.toUpperCase()+", "+pages+" pages; 20 mm top and bottom margins).");
}
const button=$("download");
const ready=(async()=>{const response=await fetch("/assets/data/master-cv.json");if(!response.ok)throw Error("CV data unavailable");cv=await response.json();render();await detect();})();
ready.catch(()=>say("The CV could not be loaded. Please refresh the page or contact the site owner."));
async function download(event){
if(event)event.preventDefault();
button.setAttribute("aria-busy","true");
try{await ready;build();}
catch(e){
/* A link button carries a ready-made PDF to use if building fails. */
if(button.href){say("Building the CV failed, so the standard international PDF is opening instead.");window.location.href=button.href;}
else say(e.message);
}
finally{button.removeAttribute("aria-busy");}
}
button.addEventListener("click",download);
if(new URLSearchParams(window.location.search).has("download"))download();
})();
