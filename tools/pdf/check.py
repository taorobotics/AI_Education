"""Run locally with Python Playwright and Chrome. Add --live for one public math book."""
import argparse
import hashlib
import json
import threading
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import unquote, urlsplit

from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[2]
PAGE = ROOT / 'tools/pdf/check.html'


def sample():
    """Generate a tiny, original two-colour PDF, including a valid xref table."""
    stream = b'0.2 0.5 0.8 rg 0 0 100 300 re f 1 0.6 0.1 rg 100 0 100 300 re f'
    objects = [
        b'<< /Type /Catalog /Pages 2 0 R >>',
        b'<< /Type /Pages /Count 1 /Kids [3 0 R] >>',
        b'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 200 300] /Resources << >> /Contents 4 0 R >>',
        b'<< /Length %d >>\nstream\n' % len(stream) + stream + b'\nendstream',
    ]
    data = b'%PDF-1.4\n'
    table = b'xref\n0 5\n0000000000 65535 f \n'
    for i, obj in enumerate(objects, 1):
        table += b'%010d 00000 n \n' % len(data)
        data += b'%d 0 obj\n' % i + obj + b'\nendobj\n'
    return data + table + b'trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n%d\n%%%%EOF\n' % len(data)


class Assets(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    def do_GET(self):
        if urlsplit(self.path).path not in (
            '/tools/pdf/check.html', '/src/catalog.js', '/src/pdf.js',
            '/vendor/pdfjs/resources.js', '/vendor/pdfjs/engine.js',
        ):
            self.send_response(204)
            self.end_headers()
            return
        super().do_GET()

    def log_message(self, *args):
        pass


def offline(browser, url):
    data = sample()
    ctx = browser.new_context()
    page = ctx.new_page()
    errors, requests, parts = [], [], []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.on('request', lambda req: requests.append(req.url))

    def mock(route):
        path = unquote(urlsplit(route.request.url).path)
        parts.append(path)
        assert path.endswith(('.part1', '.part2'))
        payload = data[:240] if path.endswith('.part1') else data[240:]
        route.fulfill(body=payload, headers={'Access-Control-Allow-Origin': '*'})

    page.route('https://raw.githubusercontent.com/**', mock)
    page.goto(url)
    assert not any('vendor/pdfjs' in path for path in requests)
    assert not parts
    checks = page.evaluate("""async ({bytes,sha256})=>{
      const verify=(ok,name)=>{if(!ok)throw new Error(name)};
      const rejects=async(job,expected)=>{
        try {await job} catch(e){ verify(String(e).includes(expected),String(e));return }
        throw new Error('Expected rejection '+expected);
      };
      const canvas=document.querySelector('canvas'), local=new File([new Uint8Array(bytes)],'sample.pdf');
      const ctl=new AbortController();ctl.abort();
      await rejects(openPDF(local,null,ctl.signal),'AbortError');
      const halfway=new AbortController();
      await rejects(openPDF(local,(n)=>{if(n)halfway.abort()},halfway.signal),'AbortError');
      await rejects(openPDF(new File(['invalid-data'],'invalid.pdf')),'PDF');
      await rejects(openPDF(CATALOG.find(b=>b.subject==='音乐'&&b.path)),'音乐');
      const progress=[];
      const state=new AbortController();
      const doc=await openPDF(local,(n,m)=>progress.push([n,m]),state.signal);
      verify(doc.pages===1,'pages');
      verify(progress[0][0]===0&&progress.at(-1).every(n=>n===bytes.length),'progress');
      await rejects(doc.render(0,canvas,200),'RangeError');
      await doc.render(1,canvas,400);
      verify(canvas.width===400&&canvas.height===600,'size');
      const ctx=canvas.getContext('2d');
      verify(ctx.getImageData(20,20,1,1).data[2]>190 && ctx.getImageData(350,20,1,1).data[2]<40,'colours');
      const first=doc.render(1,canvas,480);
      const newer=doc.render(1,canvas,500);
      await rejects(first,'AbortError');
      await newer;
      verify(canvas.width===500,'last render wins');
      state.abort();await rejects(doc.render(1,canvas,100),'AbortError');
      await doc.destroy();await doc.destroy();
      return progress.at(-1);
    }""", {'bytes': list(data), 'sha256': hashlib.sha256(data).hexdigest()})
    assert not parts
    page.evaluate("""async ({size,hash})=>{
      const split={...CATALOG.find(b=>b.subject==='数学'&&b.parts?.length===2),bytes:size,sha256:hash};
      const progress=[];
      const doc=await openPDF(split,(n,m)=>progress.push([n,m]));
      await doc.render(1,document.querySelector('canvas'),210);
      if(!progress.some(([n,m])=>n===240&&m===size))throw Error('part progress');
      await doc.destroy();
      const err=await openPDF({...split,sha256:'0'.repeat(64)}).then(()=>'',e=>e.message);
      if(!err.includes('校验失败'))throw Error('accepted invalid checksum');
    }""", {'size':len(data),'hash':hashlib.sha256(data).hexdigest()})
    assert len(parts)==4 and parts[0].endswith('.part1') and parts[1].endswith('.part2')
    assert not errors, errors
    print(urlsplit(url).scheme,'PASS',checks,'local, abort, render, mocked split, checksum')
    ctx.close()


def online(browser):
    page = browser.new_page()
    page.goto(PAGE.as_uri())
    results = page.evaluate("""async()=>{
      const book=CATALOG.find(b=>b.id==='g33de62fc6'&&b.subject==='数学');
      const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),90000);
      try{
        let received=0;
        const doc=await openPDF(book,n=>received=n,ctrl.signal);
        const canvas=document.querySelector('canvas');
        await doc.render(1,canvas,360);
        await doc.render(10,canvas,700);
        await doc.destroy();
        return [book.id,received,doc.pages,canvas.width,canvas.height];
      }finally {clearTimeout(timer)}
    }""")
    assert results[1:4]==[5321525,181,700]
    print('live PASS',json.dumps(results))
    page.close()


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--live',action='store_true',help='Verify the public GitHub source for one 5 MB math book in memory')
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel='chrome',headless=True)
        offline(browser,PAGE.as_uri())
        with ThreadingHTTPServer(('127.0.0.1',0),Assets) as server:
            threading.Thread(target=server.serve_forever,daemon=True).start()
            try:
                offline(browser,f'http://127.0.0.1:{server.server_port}/tools/pdf/check.html')
            finally:
                server.shutdown()
        if args.live:
            online(browser)
        browser.close()
