'use strict';
const {test}=require('node:test'),assert=require('node:assert/strict');
const {PLANETS,radii,orbitalAngle,projected,clamp,mod}=require('./orbital.js');
test('eight unique planets ordered by distance and positive orbital period',()=>{assert.equal(PLANETS.length,8);assert.equal(new Set(PLANETS.map(x=>x.name)).size,8);assert.ok(PLANETS.every((p,i)=>p.diameter>0&&p.period>0&&(!i||p.distance>PLANETS[i-1].distance)));assert.ok(radii.every((r,i)=>!i||r>radii[i-1]))});
test('one orbital period returns each planet to its starting phase',()=>{for(let i=0;i<8;i++)assert.ok(Math.abs(orbitalAngle(i,PLANETS[i].period)-orbitalAngle(i,0))<1e-8)});
test('inner planets advance more rapidly than outer planets over equal time',()=>{const advance=i=>mod(orbitalAngle(i,.5)-orbitalAngle(i,0),Math.PI*2);assert.ok(advance(0)>advance(2));assert.ok(advance(2)>advance(7))});
test('projected orbit preserves x at zero yaw and flattens depth in the plane',()=>{assert.equal(projected(1,0,0,.5).x,1);assert.ok(Math.abs(projected(1,0,Math.PI/2,.5).y-Math.sin(.5))<1e-8)});
test('camera clamps and negative modulo support keyboard wrapping',()=>{assert.equal(clamp(9,.7,2.6),2.6);assert.equal(clamp(-1,.7,2.6),.7);assert.equal(mod(-1,8),7)})
