import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ArrowUpRight } from 'lucide-react';
import { CONTACT, PORTFOLIO, type PortfolioPhoto } from '@/lib/content';
import type { RingController } from '@/lib/print-ring-renderer';

export function PortfolioOrbit() {
  const section = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const numbers = useRef<HTMLDivElement>(null);
  const files = useRef<HTMLInputElement>(null);
  const controller = useRef<RingController | null>(null);
  const [photos, setPhotos] = useState<PortfolioPhoto[]>(PORTFOLIO);
  const [active, setActive] = useState(0);
  const [opened, setOpened] = useState<number | null>(null);
  const [displayed, setDisplayed] = useState(0);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dark, setDark] = useState(true);
  const [themeBusy, setThemeBusy] = useState(false);
  const [local, setLocal] = useState(false);
  const [notice, setNotice] = useState('');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const picture = photos[opened === null ? active : displayed] ?? photos[0];

  useEffect(() => {
    let disposed = false;
    let loading = false;
    setReady(false); setFailed(false); setOpened(null); setDark(true);
    const observer = new IntersectionObserver(async (entries) => {
      if (!entries.some(e=>e.isIntersecting) || loading) return;
      loading = true;
      try {
        const { createPrintRing } = await import('@/lib/print-ring-renderer');
        if(disposed || !canvas.current || !numbers.current) return;
        controller.current = createPrintRing(canvas.current,numbers.current,photos,{
          active:setActive,
          opened:(index)=>{setOpened(index);if(index!==null)setDisplayed(index);},
          ready:()=>setReady(true),failed:()=>setFailed(true),
        });
        if(!controller.current)setFailed(true);
      } catch { if(!disposed)setFailed(true); }
    },{rootMargin:'300px'});
    if(section.current)observer.observe(section.current);
    return ()=>{disposed=true;observer.disconnect();controller.current?.dispose();controller.current=null;};
  },[photos]);
  useEffect(()=>()=>{if(timer.current)clearTimeout(timer.current);if(hoverTimer.current)clearTimeout(hoverTimer.current);},[]);
  useEffect(()=>{
    if(opened===null)return;
    const close=(event:KeyboardEvent)=>{if(event.key==='Escape')controller.current?.close();};
    window.addEventListener('keydown',close);
    return ()=>window.removeEventListener('keydown',close);
  },[opened]);

  const changePhoto=(index:number)=>{
    if(controller.current?.photo(index))setDisplayed(index);
  };
  const load=async (list:FileList | File[])=>{
    const selected=Array.from(list).filter(f=>f.type.startsWith('image/')).slice(0,24);
    if(!selected.length){setNotice('Choose image files to view them on the ring.');return;}
    const loaded=await Promise.all(selected.map(async(file)=>{
      const url=URL.createObjectURL(file);
      try {
        const image=new Image();image.src=url;await image.decode();
        const factor=Math.min(1,1600/Math.max(image.width,image.height));
        const output=document.createElement('canvas');output.width=Math.round(image.width*factor);output.height=Math.round(image.height*factor);
        const ctx=output.getContext('2d');if(!ctx)throw new Error('Cannot read image');ctx.drawImage(image,0,0,output.width,output.height);
        return {src:output.toDataURL('image/jpeg',.9),title:file.name.replace(/\.[^.]+$/,''),category:'Your photos',alt:file.name,width:output.width,height:output.height};
      } catch { return null; } finally {URL.revokeObjectURL(url);}
    }));
    const valid=loaded.filter((p):p is PortfolioPhoto=>p!==null);
    if(!valid.length){setNotice('These images could not be opened. Try JPEG, PNG or WebP files.');return;}
    setPhotos(valid);setLocal(true);setNotice('Your photos stay on this device and disappear when this page closes.');
  };
  const changeTheme=(event:React.MouseEvent<HTMLButtonElement>)=>{
    if(themeBusy)return;
    const rect=section.current!.getBoundingClientRect(),button=event.currentTarget.getBoundingClientRect();
    controller.current?.theme(!dark,button.x+button.width/2-rect.x,button.y+button.height/2-rect.y);
    setDark(!dark);setThemeBusy(true);
    timer.current=setTimeout(()=>setThemeBusy(false),1900);
  };
  const total=String(photos.length).padStart(2,'0');
  return (
    <section ref={section} id="portfolio" className="print-gallery" data-dark={dark} data-ready={ready} data-scene-ready={ready ? "1" : undefined} data-project={opened!==null} aria-labelledby="portfolio-title"
      onDragOver={event=>{event.preventDefault();}}
      onDrop={event=>{event.preventDefault();void load(event.dataTransfer.files);}}>
      <canvas ref={canvas} className="print-ring-canvas" tabIndex={0} data-testid="print-ring" aria-label="A ring of photographs. Left and right arrows turn it, up and down tilt it, Enter opens the front print." />
      <div ref={numbers} className="print-ring-numbers" aria-hidden="true" />
      <header className="print-gallery-header">
        <div><p>AGURMAN / PORTFOLIO</p><h2 id="portfolio-title">Selected Work<span>.</span></h2></div>
        <div className="print-gallery-tools">
          <button type="button" onClick={changeTheme} disabled={themeBusy}>{dark?'LIGHT':'DARK'}</button>
          <button type="button" onClick={()=>controller.current?.front()}>FRONT VIEW</button>
          <button type="button" onClick={()=>files.current?.click()}>LOAD PHOTOS</button>
        </div>
      </header>
      <div className="print-marker" aria-hidden="true" />
      <div className="print-project" inert={opened===null} aria-hidden={opened===null}>
        <div className="print-project-heading"><p>NO {String(displayed+1).padStart(2,'0')} / {total}</p><h3>{picture?.title}</h3></div>
        <dl><dt>COLLECTION</dt><dd>{local?'Your photos':'Selected Work'}</dd><dt>GENRE</dt><dd>{picture?.category}</dd><dt>WORK</dt><dd>{local?'On this device only':'Photography'}</dd></dl>
        <p className="print-project-note">{local?'Your photograph, hung on the ring. It has not been uploaded anywhere and is gone when the page closes.':picture?.alt}</p>
        <div className="print-project-thumbnails">{Array.from({length:Math.min(4,photos.length)},(_,slot)=>{
          const index=((opened??0)+slot)%photos.length, photo=photos[index]!;
          return <button type="button" key={index} aria-label={`Show ${photo.title}`} aria-pressed={displayed===index}
            onClick={()=>changePhoto(index)} onPointerEnter={event=>{if(event.pointerType==='mouse')hoverTimer.current=setTimeout(()=>changePhoto(index),60);}}
            onPointerLeave={()=>{if(hoverTimer.current)clearTimeout(hoverTimer.current);}}>
            <img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy" />
          </button>;
        })}</div>
        <button type="button" className="print-project-return" onClick={()=>controller.current?.close()}>RETURN TO PRINTS <ArrowUpRight size={14}/></button>
      </div>
      {failed&&<div className="print-fallback"><p>The 3D view is unavailable in this browser. You can still explore every photograph below.</p><div>{photos.map(photo=><figure key={photo.src}><img src={photo.src} alt={photo.alt} width={photo.width} height={photo.height} loading="lazy"/><figcaption>{photo.title}</figcaption></figure>)}</div></div>}
      <footer className="print-gallery-footer">
        <div className="print-gallery-turns"><button type="button" onClick={()=>controller.current?.turn(-1)} disabled={active===0} aria-label="Turn portfolio backward"><ArrowLeft size={16}/></button><button type="button" onClick={()=>controller.current?.turn(1)} disabled={active===photos.length-1} aria-label="Turn portfolio forward"><ArrowRight size={16}/></button></div>
        <p className="print-gallery-caption" aria-live="polite"><span>{String((opened===null?active:displayed)+1).padStart(2,'0')} / {total}</span><span key={picture?.title}>{picture?.title}</span></p>
      </footer>
      <input ref={files} className="sr-only" type="file" accept="image/*" multiple tabIndex={-1} aria-label="Load your photographs" onChange={event=>{if(event.target.files)void load(event.target.files);event.target.value='';}}/>
      <p className="print-gallery-notice" role="status">{notice}</p>
      <a className="sr-only" href={`mailto:${CONTACT.email}`}>Enquire about a photography project</a>
    </section>
  );
}
