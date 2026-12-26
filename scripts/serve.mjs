// Static preview for the contents of docs/. Local machine only.
import {createServer} from 'node:http'
import {readFile,realpath} from 'node:fs/promises'
import {resolve,sep,extname} from 'node:path'
import {fileURLToPath} from 'node:url'

const root=await realpath(fileURLToPath(new URL('../docs/',import.meta.url)))
const port=Number(process.env.PORT||4174)
const types={
  '.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8',
  '.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml',
  '.ttf':'font/ttf','.zip':'application/zip','.txt':'text/plain; charset=utf-8'
}
createServer(async (req,res)=>{
  if(!['GET','HEAD'].includes(req.method)){
    res.writeHead(405,{Allow:'GET, HEAD'}).end()
    return
  }
  try{
    let path=decodeURIComponent(new URL(req.url,'http://localhost').pathname)
    if(path.endsWith('/'))path+='index.html'
    const file=await realpath(resolve(root,'.'+path))
    if(!file.startsWith(root+sep))throw new Error('Outside docs')
    const body=await readFile(file)
    res.writeHead(200,{'Content-Type':types[extname(file)]||'application/octet-stream',
      'Content-Length':body.length,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'})
    res.end(req.method==='HEAD'?undefined:body)
  }catch{
    res.writeHead(404,{'Content-Type':'text/plain; charset=utf-8'}).end('Page not found')
  }
}).listen(port,'127.0.0.1',()=>console.log(`Preview at http://127.0.0.1:${port}/   •   Stop with Ctrl+C`))
