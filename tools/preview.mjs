// Serve only the compiled public directory, on loopback. No orders or external requests.
import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {extname,resolve,sep} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {createRequire} from 'node:module';
createRequire(import.meta.url)('./build.cjs');
const base=fileURLToPath(new URL('../dist/',import.meta.url));
const types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.jpg':'image/jpeg','.jpeg':'image/jpeg','.json':'application/json','.ico':'image/x-icon'};
const server=http.createServer(async(req,res)=>{
  try{
    const url=new URL(req.url,'http://localhost');
    if(url.pathname==='/api/orders/status'){
      res.writeHead(200,{'Content-Type':'application/json'});res.end('{"ready":false,"local":true}');return;
    }
    const filename=resolve(base,'.'+decodeURIComponent(url.pathname==='/'?'/index.html':url.pathname));
    if(!filename.startsWith(resolve(base)+sep)||!['GET','HEAD'].includes(req.method))throw Error();
    const bytes=await readFile(filename);
    res.writeHead(200,{'Content-Type':types[extname(filename)]||'application/octet-stream','Cache-Control':'no-cache'});
    res.end(bytes)
  }catch{res.writeHead(404);res.end('Page unavailable in local preview.')}
});
server.listen(8123,'127.0.0.1',()=>{
 const home='http://127.0.0.1:8123/garage.html';
 console.log('Open '+home+'\nLocal only. Checkout is disabled. Press Ctrl+C to stop.');
 if(process.platform==='win32'&&process.argv.includes('--open'))execFile('explorer.exe',[home]);
});

