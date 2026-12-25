export function createGalleryAudio(){
 const base=import.meta.env.BASE_URL;
 const tracks=['background.mp3','snow_sound.mp3','fireplace_sound.mp3'].map(file=>{
  let audio=new Audio(base+file);audio.loop=true;audio.preload='auto';return audio;
 });
 let volumes={music:.3,ambience:.9},mix=0;
 try{
  let saved=JSON.parse(localStorage.getItem('gallery-audio-volumes'));
  for(let key of Object.keys(volumes)){
   if(typeof saved?.[key]==='number'&&Number.isFinite(saved[key]))volumes[key]=Math.max(0,Math.min(1,saved[key]));
  }
 }catch{}
 function levels(){
  tracks[0].volume=volumes.music;
  tracks[1].volume=volumes.ambience*(1-mix);
  tracks[2].volume=volumes.ambience*mix;
 }
 function play(){
  tracks.forEach(track=>{
   if(track.paused){let attempt=track.play();attempt?.catch(()=>{});}
  });
 }
 function unlock(){play();}
 levels();
 // Browsers may require a gesture before allowing audible playback.
 window.addEventListener('pointerdown',unlock,true);
 window.addEventListener('keydown',unlock,true);
 window.addEventListener('touchend',unlock,true);
 play();
 return {
  getVolumes:()=>({...volumes}),
  setVolume(key,value){
   if(!(key in volumes))return;
   volumes[key]=Math.max(0,Math.min(1,value));levels();play();
   try{localStorage.setItem('gallery-audio-volumes',JSON.stringify(volumes));}catch{}
  },
  update(inside,dt){
   let target=inside?1:0;
   if(mix!==target){mix+= (target-mix)*(1-Math.exp(-Math.max(0,dt)*4));if(Math.abs(target-mix)<.001)mix=target;levels();}
  }
 };
}
