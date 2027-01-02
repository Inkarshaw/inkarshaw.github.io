// Run with node tests/test_cdr_imei_movement.mjs
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import vm from 'node:vm';

const controls = new Map();
function getElementById(id) {
  if (!controls.has(id)) controls.set(id, {value:'', checked:false});
  return controls.get(id);
}
const window = {};
const sandbox = vm.createContext({window, document:{getElementById}, Date});
for (const name of ['core', 'parser', 'filters', 'movement']) {
  const file = new URL('../cdranalysis/js/' + name + '.js', import.meta.url);
  vm.runInContext(readFileSync(file, 'utf8'), sandbox, {filename:name + '.js'});
}
const core = window.CDRCore;
const {$, state, imeiKey} = core;
const {timeMins} = window.CDRParserFactory(core);
const filters = window.CDRFiltersFactory({...core, timeMins});
const {movementRows, nightStayAnalysis, routeParts} = window.CDRMovementFactory({...core, ...filters, timeMins});
const device = '001234560000001';
const other = '001234560000002';
assert.equal(imeiKey('00123456-0000001'), device);
for (const bad of ['', null, '000000000000000', '00123', '1.23456E+14']) assert.equal(imeiKey(bad), '');

function record(minute, changes={}) {
  return {
    dt:core.dateFromSourceParts(2027,0,2,20,minute), imei:device, cdrNo:'1000000001',
    imsi:'001010000000001', sourceFile:'a.csv', callType:'Outgoing Call',
    firstCellId:'A', lat:13.08, lng:80.22, ...changes
  };
}
const second = {cdrNo:'1000000002', imsi:'001010000000002', sourceFile:'b.csv'};
state.records = [
  record(22, {...second, firstCellId:'C', lat:13.10}),
  record(2, {imei:other}), record(1), record(0),
  record(3, {imei:device+'9'}), record(4, {imei:device.slice(0,14)}),
  record(8, {...second, imei:'00123456-0000001'}),
  record(9, {...second, imsi:'001010000000003', callType:'Incoming Call'}),
  record(12, {...second, firstCellId:'B', lat:null, lng:null}),
  record(15, {imei:''}), record(17, {imei:'000000000000000'})
];
$('movementMergeMins').value = '30';
$('cdrNo').value = '1000000001';
$('imsi').value = '001010000000001';
$('imei').value = other;
state.filtered = state.records.filter(r => r.imei === other);
$('movementImei').value = device;
const rows = Array.from(movementRows());
assert.deepEqual(rows.map(r => r.cellId), ['A','A','A','B','C']);
assert.deepEqual(rows.map(r => r.events), [2,1,1,1,1]);
assert.equal(rows[1].subject, second.cdrNo);
assert.equal(rows[2].imsi, '001010000000003');
assert.equal(rows[2].nextDistance, null);
assert.equal(rows[3].nextDistance, null);
assert.equal(nightStayAnalysis().totalEvents, 6);
assert.equal($('imei').value, other);
assert.equal(state.filtered.length, 1);

$('movementCdr').value = second.cdrNo;
assert.equal(movementRows().length, 4);
$('movementCdr').value = '';
$('sourceFile').value = 'a.csv';
assert.equal(movementRows().length, 1);
$('sourceFile').value = '';
state.globalEventTypes = new Set(['Incoming Call']);
assert.equal(movementRows()[0].imsi, '001010000000003');
assert.equal(nightStayAnalysis().totalEvents, 1);
state.globalEventTypes.clear();
$('movementDateFrom').value = '2027-01-03';
assert.equal(movementRows().length, 0);
$('movementDateTo').value = '2027-01-02';
assert.equal(nightStayAnalysis().totalEvents, 0);
$('movementDateFrom').value = '';
$('movementImei').value = '';
assert.equal(movementRows().length, 1);
assert.equal(+movementRows()[0].start, +state.filtered[0].dt);

// The first two devices share a number, SIM, timestamps and the first tower.
// They then appear at different locations, while a third loses coordinates.
const third='001234560000003';
state.records = [
  record(10, {imei:other, firstCellId:'B', lat:13.10}),
  record(0), record(0, {imei:other}), record(0, {imei:'00123456-0000001'}),
  record(1, {imei:third, firstCellId:'T', lat:13.11}), record(2),
  record(4, {imei:third, firstCellId:'U', lat:null}),
  record(5, {imei:third, firstCellId:'V', lat:13.12}),
  record(6, {...second, firstCellId:'C', lat:13.09}),
  record(8, {imei:device+'9', firstCellId:'X'})
];
state.analysisMode = 'unique';
assert.equal(core.analysisRecords().length, 9);
$('movementDateTo').value = '';
$('movementImei').value = [device,other,device,'000000000000000'].join(',');
assert.deepEqual(Array.from(core.movementImeis()), [device,other]);
const twoRows = Array.from(movementRows());
assert.deepEqual(twoRows.map(r=>r.imei),[device,other,device,other]);
assert.deepEqual(twoRows.map(r=>r.events),[2,1,1,1]);
assert.deepEqual(twoRows.map(r=>r.nextMinutes),[4,10,null,null]);
assert.equal(twoRows[0].nextDistance,core.haversineKm(twoRows[0],twoRows[2]));
assert.equal(twoRows[1].nextDistance,core.haversineKm(twoRows[1],twoRows[3]));
assert.equal(nightStayAnalysis().rows.length,3);
assert.equal(nightStayAnalysis().totalEvents,5);
$('movementImei').value = [device,other,third].join(',');
const threeRows = Array.from(movementRows());
assert.deepEqual(threeRows.map(r=>r.cellId),['A','A','T','U','V','C','B']);
const {paths,arrows} = routeParts(threeRows);
assert.equal(paths.length,2);
assert.deepEqual(Array.from(paths,p=>Array.from(p.line,x=>x[0])),[[13.08,13.09],[13.08,13.10]]);
assert.deepEqual(Array.from(arrows,a=>[a.from[0],a.to[0]]),[[13.08,13.09],[13.08,13.10]]);
assert.equal(nightStayAnalysis().rows.length,4);
$('movementCdr').value = second.cdrNo;
assert.deepEqual(Array.from(movementRows(),r=>r.imei),[device]);
$('movementCdr').value = '';
$('sourceFile').value = 'b.csv';
assert.deepEqual(Array.from(movementRows(),r=>r.cellId),['C']);
$('sourceFile').value = '';
$('movementImei').value = other;
assert.deepEqual(Array.from(movementRows(),r=>r.cellId),['A','B']);
console.log('Single and multiple IMEI movement checks passed');
