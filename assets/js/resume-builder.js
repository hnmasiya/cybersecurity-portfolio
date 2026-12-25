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
function render(){safeText("summary",cv.summary);safeText("skills",cv.skills.join(" · "));list("credentials",cv.credentials);list("education",cv.education);list("portfolio",cv.portfolio);safeText("notice",cv.notice);safeText("mobility",cv.mobility);const root=$("experience");root.replaceChildren();cv.experience.forEach(job=>{const box=document.createElement("div");box.className="job";const h=document.createElement("h3");h.textContent=job.role+" — "+job.company;const p=document.createElement("p");p.className="muted";p.textContent=job.dates;const ul=document.createElement("ul");job.items.forEach(s=>{const li=document.createElement("li");li.textContent=s;ul.append(li)});box.append(h,p,ul);root.append(box);});}
async function detect(){try{const r=await fetch("https://ipapi.co/country/",{cache:"no-store"});if(!r.ok)throw Error("lookup");const code=(await r.text()).trim().toUpperCase();detectedRegion=regionFor(code);$("region").value="auto";$("status").textContent="Suggested format: "+configs[detectedRegion].label+". You can change it manually."; }catch(e){detectedRegion="international";$("status").textContent="Automatic location detection is unavailable. International format selected; you can choose another format.";}}
function addText(doc,text,x,y,maxWidth,size,lineHeight){doc.setFontSize(size);const lines=doc.splitTextToSize(String(text),maxWidth);for(const line of lines){if(y>doc.internal.pageSize.getHeight()-17){doc.addPage();y=17;}doc.text(line,x,y);y+=lineHeight;}return y;}
function build(){if(!window.jspdf||!window.jspdf.jsPDF)throw Error("PDF library did not load. Check your connection and try again.");const key=$("region").value==="auto"?detectedRegion:$("region").value;const cfg=configs[key]||configs.international;const doc=new window.jspdf.jsPDF({orientation:"portrait",unit:"mm",format:cfg.format});const pageW=doc.internal.pageSize.getWidth(),pageH=doc.internal.pageSize.getHeight(),x=cfg.margin,w=pageW-cfg.margin*2;let y=cfg.margin;
const heading=(s)=>{if(y>pageH-25){doc.addPage();y=cfg.margin;}doc.setFont("helvetica","bold");doc.setFontSize(cfg.heading);doc.text(s,x,y);y+=7;doc.setFont("helvetica","normal");};
const para=(s)=>{y=addText(doc,s,x,y,w,cfg.font,cfg.font*cfg.line);y+=2;};
doc.setProperties({title:cv.name+" — "+cfg.label+" CV",subject:"Regional CV format",author:cv.name,creator:"masiya-hub.org CV builder"});
doc.setFont("helvetica","bold");doc.setFontSize(23);doc.text(cv.name,x,y);y+=9;doc.setFont("helvetica","bold");doc.setFontSize(11);y=addText(doc,cv.headline,x,y,w,11,5.2);y+=1;doc.setFont("helvetica","normal");doc.setFontSize(9.5);y=addText(doc,cv.location+" | "+cv.links.map(l=>l.url).join(" | "),x,y,w,9.5,4.8);y+=3;doc.setDrawColor(95,125,150);doc.setLineWidth(0.35);doc.line(x,y,pageW-x,y);y+=7;
heading("PROFESSIONAL PROFILE");para(cv.summary);
heading("TECHNICAL SKILLS");para(cv.skills.join(" · "));
heading("PROFESSIONAL EXPERIENCE");cv.experience.forEach(job=>{if(y>pageH-30){doc.addPage();y=cfg.margin;}doc.setFont("helvetica","bold");y=addText(doc,job.role+" — "+job.company,x,y,w,cfg.font+.3,cfg.font*cfg.line);doc.setFont("helvetica","italic");y=addText(doc,job.dates,x,y,w,cfg.font-.3,cfg.font*cfg.line);doc.setFont("helvetica","normal");job.items.forEach(item=>{y=addText(doc,"• "+item,x+2,y,w-2,cfg.font,cfg.font*cfg.line);});y+=2;});
heading("CERTIFICATIONS & PROFESSIONAL CREDENTIALS");cv.credentials.forEach(v=>{y=addText(doc,"• "+v,x,y,w,cfg.font,cfg.font*cfg.line);});
heading("EDUCATION");cv.education.forEach(v=>{y=addText(doc,"• "+v,x,y,w,cfg.font,cfg.font*cfg.line);});
heading("PORTFOLIO EVIDENCE");cv.portfolio.forEach(v=>{y=addText(doc,"• "+v,x,y,w,cfg.font,cfg.font*cfg.line);});
heading("EVIDENCE BOUNDARY");para(cv.notice);heading("MOBILITY & WORK AUTHORISATION");para(cv.mobility);
const pages=doc.getNumberOfPages();for(let i=1;i<=pages;i++){doc.setPage(i);doc.setFont("helvetica","normal");doc.setFontSize(9.5);doc.setTextColor(85,100,118);doc.text(cv.name+" | "+cfg.label+" | "+i+"/"+pages,pageW-cfg.margin,pageH-8,{align:"right"});}
doc.save("Hazvinei_N_Masiya_CV_"+key+".pdf");$("status").textContent="Downloaded "+cfg.label+" PDF ("+cfg.format.toUpperCase()+").";}
try{const response=await fetch("/assets/data/master-cv.json");if(!response.ok)throw Error("CV data unavailable");cv=await response.json();render();await detect();$("download").addEventListener("click",()=>{const b=$("download");b.disabled=true;try{build()}catch(e){$("status").textContent=e.message;}finally{b.disabled=false;}});}catch(e){$("status").textContent="The CV could not be loaded. Please refresh the page or contact the site owner.";}
})();