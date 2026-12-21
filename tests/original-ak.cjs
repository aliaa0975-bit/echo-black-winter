// SHA-256 of each uncompressed channel from V36's echo.wav.
// Changing the reel order is safe. Changing one sample is a regression.
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const {createHash}=require('node:crypto')
const original={
 "akHall": "d941405d6b84cd831a15ca36047eb728b418492b1c9450956a23746b6abfa8f3",
 "akYard": "6e26309f3d3283ae4196a30ed861a0ecf477d2bd5e7058446268a22cc52aa5b7",
 "ak0": "38b39c55d689d70b18ad7bb15df4635cb8f33bb52803d24acfec51fa75fd0048",
 "ak0R": "06fa7e40eb8e4107fe68beccb3f8fd09b938124b489f7a4f9b898a7132c34ba2",
 "ak1": "3e5db7a1ce2dbabcc5b59cc7df53ac544ab7e888bc62d0d21b35202a162144a2",
 "ak1R": "f76e910a078333bb9a5ed22c9095ba4cfcaf882c3609e00e56bccae9e6deb212",
 "ak2": "9a90f1039ee3263998488fa757b310f57cdfa9e5c41e6d8eb6c01721ce6171e1",
 "ak2R": "21e5c51b33b6135623f94b03bacb721c1114ad5c463e771a4e1c7ec0e92d2ae8",
 "akReload": "ead9dcd967939fa61b361a4c4b75b1ad4603a61a89b667902a51ea250cc8ca37",
 "akReloadR": "d2326ef2740607913f7d6d55d2f2ca039e3614fd6980ca80ba19a84b8f4ad8e2",
 "akCheck": "24366545bec23db262311b2941188397f745d30a6193cbaf29727fa473514697",
 "akCheckR": "05f19eef9cc962eb06995f73d40f5767178cc31f980c23dc5a54f1ec95e15458",
 "clipOut": "7545bdad01241e247c704a0e72e07c404b8128f639fb7b46cf7dc64c214cb373",
 "clipSeat": "1b3dac3bcda1e2b21330d7647495a50f6a4e40d23c8bbaab1ff650a72ad06659",
 "clipBolt": "546e98a1404333f7162213a6339604a61af4da1dbf2c84abe79b9221a17d44b7"
}
const asset=f=>fs.readFileSync(path.join(__dirname,'../dist',f))
const game=asset('game.js').toString()
const cues=JSON.parse(game.match(/^const akTimes=(.*)$/m)[1])
const file=asset('audio/ak37.wav')
assert.equal(file.toString('ascii',0,4),'RIFF')
assert.equal(file.toString('ascii',36,40),'data')
assert.equal(file.readUInt16LE(20),1)
assert.equal(file.readUInt16LE(22),1)
assert.equal(file.readUInt32LE(24),32000)
assert.equal(file.readUInt16LE(34),16)
assert.deepEqual(Object.keys(cues),Object.keys(original))
let last=44
for(const [k,[offset,duration]] of Object.entries(cues)){
 const from=44+2*Math.round(offset*32000)
 const to=from+2*Math.round(duration*32000)
 assert(from>=last&&to<=file.length,k)
 assert.equal(createHash('sha256').update(file.subarray(from,to)).digest('hex'),original[k],k)
 last=to
}
const effects=JSON.parse(game.match(/^const soundBank=(.*)$/m)[1])
assert(!Object.keys(effects).some(k=>k in cues||/^(ak|burst)/.test(k)))
console.log('All 15 V36 AK effects are byte-for-byte intact, with no replacement shots')
