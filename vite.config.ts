import {defineConfig,Plugin} from 'vite'; import react from '@vitejs/plugin-react';
// Makes dist/index.html also work when opened directly (file://): classic IIFE script, no module/crossorigin.
const fileFriendly=():Plugin=>({name:'file-friendly',enforce:'post',transformIndexHtml(html){
  const scripts:string[]=[];
  html=html.replace(/<script type="module" crossorigin src="([^"]+)"><\/script>/g,(_,s)=>{scripts.push(s);return''});
  html=html.replace(/ crossorigin/g,'');
  return html.replace('</body>',scripts.map(s=>`<script defer src="${s}"></script>`).join('')+'</body>')}});
export default defineConfig({plugins:[react(),fileFriendly()],base:'./',build:{rollupOptions:{output:{format:'iife',inlineDynamicImports:true}}}});
