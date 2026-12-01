import assert from 'node:assert/strict'
import test from 'node:test'
import {contactEnd,contactFrame} from '../src/review/contact.ts'
test('fingers join continuously before camera travel and rewind to exactly the same state',()=>{
  let previous=1
  for(let i=0;i<=100;i++){
    const p=contactEnd*i/100, {opening,reveal}=contactFrame(p)
    assert.ok(opening <= previous && Math.abs(opening-previous)<.025)
    assert.ok(reveal<1e-12)
    previous=opening
  }
  assert.equal(contactFrame(0).opening,1)
  assert.equal(contactFrame(1).opening,0)
  assert.equal(contactFrame(1).reveal,1)
  const positions=[0,.1,.25,.42,.6,1]
  assert.deepEqual(positions.map(contactFrame),[...positions].reverse().map(contactFrame).reverse())
})
