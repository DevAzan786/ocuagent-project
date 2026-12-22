import { chromium } from 'playwright';
import { mkdir, writeFile } from 'node:fs/promises';
const dir='docs/screenshots/2026-10-21/web';
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1920,height:1080},deviceScaleFactor:1});
const page=await context.newPage();
const manifest=[];
const shots=[
 ['01_staff_login','/login'],
 ['02_patient_registry','/reception'],
 ['02b_patient_registration','/reception/new-patient'],
 ['03_clinical_intake','/reception/intake/patient-8841'],
 ['04_retinal_upload','/reception/fundus?patient=patient-8841'],
 ['05_retinal_results','/doctor/signoff?mrn=MRN-8841'],
 ['06_case_preparation','/pipeline?patient=patient-8841'],
 ['07_ophthalmologist_worklist','/doctor/worklist'],
 ['08_doctor_review','/doctor/signoff?mrn=MRN-8841'],
 ['09_appointment_management','/doctor/schedule'],
 ['09b_report_preview','/doctor/document?mrn=MRN-8841'],
];
try {
 for(const [name,route] of shots){
  await page.goto('http://127.0.0.1:3000'+route,{waitUntil:'networkidle'});
  await page.evaluate(()=>document.fonts.ready);
  if(name==='04_retinal_upload') {
   const inputs=page.locator('input[type="file"]');
   if(await inputs.count()>=2) {
    await inputs.nth(0).setInputFiles('Modeling/refuge2/REFUGE2/test/images/T0003.jpg');
    await inputs.nth(1).setInputFiles('Modeling/refuge2/REFUGE2/test/images/T0004.jpg');
    await page.waitForTimeout(500);
   }
  }
  if(name==='01_staff_login') {
   await page.locator('input[type="email"],input[type="text"]').first().fill('');
   await page.locator('input[type="password"]').fill('');
  }
  // Presentation-only capture styling: retain the application theme and content,
  // but make the large page canvas white for placement on white document pages.
  await page.evaluate(() => {
   const dock = document.querySelector('[title="Open End-to-End Clinical Journey Map"]');
   if (dock) dock.parentElement.style.setProperty('display','none','important');
   for (const el of document.querySelectorAll('html,body,#root,main,div,section')) {
    const rect=el.getBoundingClientRect();
    const color=getComputedStyle(el).backgroundColor;
    const rgb=color.match(/^rgb\((\d+), (\d+), (\d+)\)$/);
    if(rgb && rect.width>500 && rect.height>250) {
     const values=rgb.slice(1).map(Number);
     if(Math.min(...values)>=240 && Math.max(...values)-Math.min(...values)<=20)
      el.style.setProperty('background-color','#ffffff','important');
    }
   }
   document.documentElement.style.backgroundColor='#ffffff';
   document.body.style.backgroundColor='#ffffff';
  });
  await page.evaluate(() => window.scrollTo(0,0));
  await page.screenshot({path:`${dir}/${name}.png`,fullPage:false});
  // Capture actual scroll positions instead of stitching a taller canvas around
  // fixed sidebars/action bars. Each image preserves the real viewport layout.
  const maxScroll = await page.evaluate(() => Math.max(0,document.documentElement.scrollHeight-innerHeight));
  let previous = 0;
  let part = 2;
  while(previous < maxScroll) {
   const next = Math.min(previous + 850, maxScroll);
   await page.evaluate(y => window.scrollTo({top:y,behavior:'instant'}), next);
   await page.waitForTimeout(150);
   const filename = `${name}_${part}_lower.png`;
   await page.screenshot({path:`${dir}/${filename}`,fullPage:false});
   manifest.push({file:filename,route,scrollY:await page.evaluate(()=>scrollY)});
   previous = next;
   part++;
  }
  const text=await page.locator('body').innerText();
  manifest.push({file:`${name}.png`,route,text});
  console.log(name+' captured');
  if(name==='01_staff_login') {
   await page.locator('input[type="email"],input[type="text"]').first().fill('documentation@example.test');
   await page.locator('input[type="password"]').fill('demo');
   await page.getByRole('button',{name:'Access Workstation'}).click();
   await page.waitForURL('**/doctor');
  }
 }
 await writeFile('docs/screenshots/2026-10-21/web-capture.json',JSON.stringify(manifest,null,2));
}finally{await browser.close();}
