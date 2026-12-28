/* Lazy PDF reader. Nothing is fetched until openPDF is called by the reader UI. */
(() => {
  'use strict';
  const base = new URL('../vendor/pdfjs/', document.currentScript.src);
  const scripts = new Map();
  const aborted = () => new DOMException('已停止打开课本。', 'AbortError');
  function check(signal) { if (signal?.aborted) throw aborted(); }
  function cancellable(job,signal) {
    if (!signal) return job;
    return new Promise((resolve,reject)=>{
      const cancel=()=>reject(aborted());
      if (signal.aborted) cancel();
      else signal.addEventListener('abort',cancel,{once:true});
      job.then(resolve,reject).finally(()=>signal.removeEventListener('abort',cancel));
    });
  }
  function load(name) {
    if (!scripts.has(name)) {
      const script=document.createElement('script');
      script.src=new URL(name+'.js',base).href;
      const ready=new Promise((resolve,reject)=>{
        script.onload=()=>{
          const key='__bookPDF_'+name;
          const data=window[key];
          delete window[key];
          if(data)resolve(data);else script.onerror();
        };
        script.onerror=()=>reject(new Error('本地阅读组件缺失，请确认 vendor/pdfjs 目录完整。'));
        document.head.append(script);
      }).catch(e=>{scripts.delete(name);throw e}).finally(()=>script.remove());
      scripts.set(name,ready);
    }
    return scripts.get(name);
  }
  class EmbeddedResources {
    async fetch({kind,filename}) {
      const assets=await load('resources');
      const encoded=assets[kind]?.[filename];
      if(typeof encoded!=='string')throw new Error('缺少 PDF 资源 '+filename);
      if (Uint8Array.fromBase64) return Uint8Array.fromBase64(encoded);
      return Uint8Array.from(atob(encoded),c=>c.charCodeAt(0));
    }
  }
  let runtime;
  function engine() {
    return runtime ??= load('engine').then(async source=>{
      const url=text=>URL.createObjectURL(new Blob([text],{type:'text/javascript'}));
      const moduleUrl=url(source.core);
      try {
        const lib=await import(moduleUrl);
        lib.GlobalWorkerOptions.workerSrc=url(source.worker);
        // The shared worker module address is reused for subsequent documents.
        scripts.delete('engine');
        return lib;
      } finally { URL.revokeObjectURL(moduleUrl); }
    }).catch(e=>{runtime=null;throw e});
  }
  function partsOf(record) {
    // Use the immutable commit recorded alongside the catalog checksum.
    const commit=/^https:\/\/github\.com\/NBrangerF\/China-Textbook-New\/blob\/([a-f0-9]{40})\/catalog\.json/.exec(record?.source)?.[1];
    if(!record?.path || !commit || !record.path.endsWith('.pdf') ||
       !/^[a-f0-9]{64}$/.test(record.sha256) || !(record.bytes>0))
      throw new Error('这一册没有可校验的公开 PDF，请前往官方入口或选择本机文件。');
    if(record.subject==='音乐'||record.path.includes('/音乐/'))
      throw new Error('音乐教材仅提供官方入口和本机阅读。');
    const paths=record.parts?.length ? record.parts : [record.path];
    return paths.map((path,index)=>{
      if((path!==record.path && path!==record.path+'.part'+(index+1)) || path.includes('..'))
        throw new Error('教材分卷目录异常。');
      return 'https://raw.githubusercontent.com/NBrangerF/China-Textbook-New/'+commit+'/'+path.split('/').map(encodeURIComponent).join('/');
    });
  }
  async function read(input,onProgress,signal) {
    const local=input instanceof Blob;
    const pieces=local?[input]:partsOf(input);
    const total=local?input.size:input.bytes;
    if (!Number.isSafeInteger(total)||total<5)throw new Error('文件为空或不完整。');
    if (!local&&!globalThis.crypto?.subtle)throw new Error('请通过 HTTPS、本机开发服务器或本地打开网页，以便校验教材完整性。');
    let received=0;
    const bytes=new Uint8Array(total);
    onProgress?.(received,total);
    for(const part of pieces){
      check(signal);
      let stream;
      if (local)stream=part.stream();
      else {
        let response;
        try {
          response=await fetch(part,{signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
        }catch(e){
          check(signal);
          throw new Error('暂时无法连接 GitHub 书源。可以打开官方入口或切换至本机 PDF。');
        }
        if(!response.ok||!response.body)throw new Error('GitHub 书源响应异常（'+response.status+'），请稍后再试。');
        stream=response.body;
      }
      const reader=stream.getReader();
      const cancel=()=>reader.cancel().catch(()=>{});
      signal?.addEventListener('abort',cancel,{once:true});
      try {
        for(;;) {
          check(signal);
          const {done,value}=await reader.read();
          check(signal);
          if(done)break;
          if(received+value.length>total)throw new Error('文件大小与目录不符。');
          bytes.set(value,received);received+=value.length;
          onProgress?.(received,total);
        }
      }catch(e){cancel();check(signal);throw e}
      finally {signal?.removeEventListener('abort',cancel);reader.releaseLock()}
    }
    check(signal);
    if(received!==total)throw new Error('文件不完整，请重试。');
    if(!new TextDecoder().decode(bytes.subarray(0,1024)).includes('%PDF-'))throw new Error('没有检测到有效的 PDF 文件。');
    if (!local) {
      const digest=await cancellable(crypto.subtle.digest('SHA-256',bytes),signal);
      const hash=Array.from(new Uint8Array(digest),n=>n.toString(16).padStart(2,'0')).join('');
      if (hash!==input.sha256) throw new Error('文件校验失败，内容与记录的版本不符。');
    }
    return bytes;
  }
  const jobs=new WeakMap();
  window.openPDF=async function openPDF(bookOrFile,onProgress,signal) {
    check(signal);
    const data=await read(bookOrFile,onProgress,signal);
    const pdf=await cancellable(engine(),signal);
    check(signal);
    const task=pdf.getDocument({
      data, BinaryDataFactory:EmbeddedResources, useWorkerFetch:false, cMapPacked:true,
      cMapUrl:'embedded/',standardFontDataUrl:'embedded/',wasmUrl:'embedded/',
      disableWorkerRendering:true,enableXfa:false,verbosity:0
    });
    let doc,closed=false,cleanup;
    const running=new Set();
    function destroy(){
      if(closed)return cleanup;
      closed=true;
      signal?.removeEventListener('abort',destroy);
      for(const job of running)job.cancel();
      cleanup=task.destroy().catch(()=>{});
      return cleanup;
    }
    signal?.addEventListener('abort',destroy,{once:true});
    try {doc=await cancellable(task.promise,signal)}
    catch(e){
      destroy();check(signal);
      if(e.name==='PasswordException')throw new Error('此 PDF 需要密码，请使用可直接打开的版本。');
      if(e.name==='InvalidPDFException')throw new Error('文件可能已损坏，无法读取 PDF。');
      throw e;
    }
    async function render(n,canvas,targetWidth) {
      if(closed)throw aborted();
      if(!Number.isInteger(n)||n<1||n>doc.numPages)throw new RangeError('页码超出范围。');
      if(!Number.isFinite(targetWidth)||targetWidth<1)throw new RangeError('页面宽度无效。');
      jobs.get(canvas)?.cancel();
      const job={cancel(){job.task?.cancel()}};
      jobs.set(canvas,job);running.add(job);
      let page;
      try{
        page=await doc.getPage(n);
        if(closed||jobs.get(canvas)!==job)throw aborted();
        const width=Math.round(targetWidth);
        const viewport=page.getViewport({scale:width/page.getViewport({scale:1}).width});
        canvas.width=width;canvas.height=Math.max(1,Math.round(viewport.height));
        job.task=page.render({canvas,viewport,background:'#fff',annotationMode:pdf.AnnotationMode.DISABLE});
        await job.task.promise;
      } catch(e){
        if(closed||jobs.get(canvas)!==job||e.name==='RenderingCancelledException')throw aborted();
        throw e;
      } finally {
        if(jobs.get(canvas)===job)jobs.delete(canvas);
        running.delete(job);page?.cleanup();
      }
    }
    return {pages:doc.numPages,render,destroy};
  };
})();
