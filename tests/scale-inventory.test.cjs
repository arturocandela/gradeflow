const test=require('node:test'),assert=require('node:assert/strict'),scales=require('../extension/src/scale-inventory.js');
test('comprueba opciones literales y orden, no solo el nombre',()=>{
 const s=(name,values)=>({name,values});
 assert.equal(scales.assess([]).status,'missing');
 assert.equal(scales.assess([s('No hecho / Hecho','No hecho, Hecho')]).status,'valid');
 assert.equal(scales.assess([s('No hecho / Hecho','Hecho, No hecho')]).status,'incompatible');
 assert.equal(scales.assess([s('No hecho / Hecho','No hecho, Hecho, Pendiente')]).status,'incompatible');
 assert.equal(scales.assess([s('No hecho / Hecho','No hecho, Hecho'),s('No hecho / Hecho','No hecho, Hecho')]).status,'ambiguous');
 assert.equal(scales.assess([s('Otra','No hecho, Hecho')]).status,'missing');
});
test('rechaza páginas no verificadas',()=>assert.throws(()=>scales.parse({body:{id:'page-login-index'}})));
test('no afirma ausencia si la lista no se puede reconocer',()=>assert.throws(()=>scales.parse({body:{id:'page-grade-edit-scale-index'},querySelectorAll:()=>[]})));
