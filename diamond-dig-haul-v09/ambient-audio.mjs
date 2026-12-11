// APP-013-derived policy: never use exclusive playback for game feedback.
export function allowAmbientWebAudio(nav,{requireAmbient=false}={}){
 if(!nav)return false;
 try{
  if(nav.audioSession){
   nav.audioSession.type='ambient';
   return nav.audioSession.type==='ambient';
  }
  const ua=nav.userAgent??'',platform=nav.platform??'';
  const appleMobile=/iPhone|iPad|iPod/i.test(ua)||(/Mac/i.test(platform+' '+ua)&&nav.maxTouchPoints>1);
  // Unknown environments and older iOS fail silent. Known desktop/Android may use ordinary media.
  return !requireAmbient&&!appleMobile&&/Windows|Win32|Linux|Android|Macintosh|MacIntel|CrOS/i.test(ua+' '+platform);
 }catch{return false;}
}
