const {execFileSync}=require('child_process')
// Read the actual published assets, including the original AK PCM.
module.exports=name=>execFileSync('ffmpeg',['-v','error','-i',__dirname+'/../dist/audio/'+name+(['ak37','metal68','radio-squelch80'].includes(name)?'.wav':'.mp3'),'-ar','32000','-ac','1','-f','s16le','-'],{maxBuffer:48*1024*1024})
