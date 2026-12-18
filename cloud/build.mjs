import {readFileSync,writeFileSync} from 'node:fs';
const source=f=>readFileSync(new URL('../'+f,import.meta.url),'utf8');
const script=name=>'<script>'+source(name)+'</script>';
function page(name){
  return source(name).replace(/<script src="([a-z]+\.js)"><\/script>/g,(_,file)=>script(file))
    .replace('<link rel="stylesheet" href="style.css">',()=>'<style>'+source('style.css')+'</style>'+script('cloud/socket.js'))
    .replaceAll('on the same Wi-Fi','online').replaceAll('Same Wi-Fi','Online')
    .replace('Enter a nickname','Public nickname')
    .replace('Entry · 2 coins','Use a nickname. Players can see it.<br>Entry · 2 coins')
    .replace('Host panel · QR','Scan to join');
}
const game=page('index.html');
const pages={
  '/':page('controller.html'),
  '/practice':game,
  '/host':game.replace('data-mode="practice"','data-mode="host"').replace('<!--HOST_PANEL-->',()=>page('host.html')
    .replace('href="PLAYER_URL/"','href="PLAYER_URL/join"').replace('>PLAYER_URL</a>','>PLAYER_URL/join</a>')),
  '/right':game.replace('data-mode="practice"','data-mode="right"'),
  '/watch':game.replace('data-mode="practice"','data-mode="screen"')
};
for(const [url,html] of Object.entries(pages)){
  if(/<script src=/.test(html)||(url==='/')===html.includes('id="map"')||(url==='/host')!==html.includes('id="operator"'))throw Error('Check page isolation '+url);
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))new Function(match[1]);
}
writeFileSync(new URL('./pages.mjs',import.meta.url),'export default '+JSON.stringify(pages)+';\n');
console.log('Built 5 self-contained pages and checked scripts and page isolation.');
