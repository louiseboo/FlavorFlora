import {chromium} from 'playwright'
import AxeBuilder from '@axe-core/playwright'
import {preview} from 'vite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const browser=await chromium.launch(process.env.BROWSER?{channel:process.env.BROWSER}:fs.existsSync('/Applications/Google Chrome.app')?{channel:'chrome'}:{})
const site=await preview({preview:{host:'127.0.0.1',port:0,open:false}})
const url='http://127.0.0.1:'+site.httpServer.address().port+'/'
const failures=[]
let count=0
try{
 for(const width of [1440,375]){
  const context=await browser.newContext({viewport:{width,height:860},reducedMotion:'reduce'})
  const t=await context.newPage()
  t.setDefaultTimeout(9000)
  const click=name=>t.locator('[data-act="'+name+'"]').first().click()
  const test=async name=>{
   await t.evaluate(()=>document.fonts.ready)
   const outcome=await new AxeBuilder({page:t}).withTags(['wcag2a','wcag2aa','wcag21a','wcag21aa']).analyze()
   const issues=outcome.violations.map(v=>[v.id,v.nodes.length,v.nodes.slice(0,4).map(n=>[n.target,n.failureSummary.slice(-195)])])
   if(issues.length){failures.push([width,name]);console.log(width,name,JSON.stringify(issues))}
   count++
  }
  await t.goto(url,{waitUntil:'networkidle'})
  await test('home')
  await click('go:journal')
  await test('issue')
  await click('print:2')
  await test('issue-image')
  await click('unzoom')
  await click('browse')
  await click('filter')
  await test('catalog-filters')
  await click('filter')
  await click('letter')
  await test('foreword')
  await click('close')
  await t.locator('.opencard').first().click()
  await test('ingredient')
  await t.evaluate(()=>Object.defineProperty(navigator,'clipboard',{value:undefined}))
  await click('copyPlate:1')
  await t.locator('.shareAddress').waitFor()
  await test('copy-address')
  await t.locator('.seedsInfo summary').click()
  await test('seed-details')
  await click('zoom:1:0')
  await test('gallery')
  await click('unzoom')
  await click('close')
  await click('go:board')
  await test('board')
  await click('tray:micro')
  await click('blind')
  await test('blind')
  await click('go:atlas')
  await t.locator('.record').first().waitFor()
  await test('atlas')
  await click('tab:world')
  await click('mapToggle')
  await t.locator('#area').waitFor()
  await test('map')
  await t.locator('.record').first().click()
  await test('range')
  await click('close')
  await click('tab:additives')
  await click('onlyNotes')
  await test('notes')
  await t.locator('.record').first().click()
  await test('note')
  await click('close')
  for(const p of ['lab','wheel','molecules','balance','quiz','saved']){
   await click('go:'+p)
   await test(p)
   if(p==='molecules'){
    await t.locator('.chemCell').first().click()
    await test('molecule-detail')
    await click('close')
   }
   if(p==='quiz'){
    await click('game:seed')
    await t.locator('.answers button').first().click()
    await test('question')
   }
  }
  await click('about')
  await test('about')
  await context.close()
 }
 console.log(count,'WCAG scans,',failures.length,'states with violations')
 assert.equal(failures.length,0)
}finally{
 await browser.close()
 await new Promise(res=>site.httpServer.close(res))
}
