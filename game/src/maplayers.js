import { googleMapLinks, googleMapEmbed, googleStreetEmbed } from './googlemaplinks.js';
import { createPhotos } from './mapphotos.js';

export function createMapLayers(full) {
  const panel = document.createElement('div');
  panel.className = 'fm-layers';
  panel.innerHTML = `
    <div class="fm-switch"><button aria-pressed="true">Map</button><button aria-pressed="false">Satellite</button></div>
    <label hidden>Photo opacity<input type="range" min="10" max="100" value="90"></label>
    <details><summary>Google Maps</summary>
      <small></small><a class="fm-google" target="_blank" rel="noopener">Google Maps ↗</a>
      <a class="fm-street" target="_blank" rel="noopener">Street View ↗</a>
    </details>`;
  full.append(panel);
  const style = document.createElement('style');
  style.textContent = `
    #fullmap .fm-layers { position:absolute; top:calc(3vh + 102px); left:calc(3vw + 12px); padding:5px; width:158px;
      border-radius:11px; background:#10251ff5; color:white; box-shadow:0 2px 9px #0004; font:600 13px/1.35 system-ui; }
    #fullmap:is(.space-view,.spawn-picker) .fm-layers, #fullmap .fm-find.open ~ .fm-layers { display:none; }
    .fm-switch { display:flex; gap:3px; }
    .fm-switch button, .fm-layers a, .fm-layers summary { cursor:pointer; padding:9px; font:inherit; border:0; border-radius:7px; color:white; background:transparent; }
    .fm-switch button { flex:auto; }
    .fm-switch button[aria-pressed=true] { background:#397960; box-shadow:inset 0 0 0 1px #83ffcf; }
    .fm-switch button:hover, .fm-layers a:hover, .fm-layers summary:hover { background:#356452; }
    .fm-layers a { display:block; color:#a9fdd8; text-decoration:none; }
    .fm-layers small, .fm-layers label:not([hidden]) { display:block; padding:7px 9px 2px; font-size:12px; color:#d2e1dc; }
    .fm-layers input { display:block; width:100%; margin:6px 0; accent-color:#83ffcf; }
    .fm-layers details { margin-top:4px; border-top:1px solid #ffffff24; }
    .fm-google-dialog { padding:6px; border:0; background:#10251f; border-radius:12px; }
    .fm-google-dialog::backdrop { background:#0009; }
    .fm-google-dialog button { display:block; margin:4px 4px 8px auto; color:#fff; background:#36705b; border:none; border-radius:6px; padding:8px 14px; cursor:pointer; }
    .fm-google-dialog iframe { display:block; width:82vw; height:72vh; border:0; }
    @media(max-height:540px) { #fullmap .fm-layers { max-height:calc(94vh - 154px); overflow:auto; } }
  `;
  document.head.append(style);
  const photos = createPhotos();
  const map = panel.querySelector('.fm-switch button'), satellite = panel.querySelector('.fm-switch button:last-child');
  const label = panel.querySelector('label'), opacity = panel.querySelector('input');
  const details = panel.querySelector('details'), target = panel.querySelector('small');
  const google = panel.querySelector('.fm-google'), street = panel.querySelector('.fm-street');
  let enabled = false, point, previous, dialog;
  function switchTo(value) {
    enabled = value;
    map.setAttribute('aria-pressed',String(!value));
    satellite.setAttribute('aria-pressed',String(value));
    label.hidden = !value;
    if (!value) photos.stop();
  }
  map.addEventListener('click',()=>switchTo(false));
  satellite.addEventListener('click',()=>switchTo(true));

  // A deployment may supply a referrer-restricted Maps Embed API key via this meta tag.
  const key = document.querySelector?.('meta[name="google-maps-embed-key"]')?.content.trim();
  if (key) for (const [link,makeURL] of [[google,googleMapEmbed],[street,googleStreetEmbed]]) {
    link.textContent = link.textContent.replace(' ↗','');
    link.addEventListener('click',e=>{
      e.preventDefault();
      dialog = document.createElement('dialog');
      dialog.className = 'fm-google-dialog';
      dialog.innerHTML = '<button>Back to game map</button><iframe referrerpolicy="strict-origin-when-cross-origin" allowfullscreen></iframe>';
      const frame = dialog.querySelector('iframe');
      frame.title = link.textContent;
      frame.src = makeURL(point.x,point.z,key);
      dialog.querySelector('button').onclick = ()=>dialog.close();
      dialog.onclose = e=>e.target.remove();
      full.append(dialog);
      dialog.showModal();
    });
  }
  function draw(ctx,bounds,ppm,d,moving,pin,found) {
    point = pin || found || { x:(bounds[0]+bounds[2])/2, z:(bounds[1]+bounds[3])/2 };
    const text = pin ? 'At your pin' : found ? 'At selected place' : 'At map center';
    const id = [point.x,point.z,text].join();
    if (id!==previous) {
      previous = id;
      target.textContent = text;
      const links = googleMapLinks(point.x,point.z);
      google.href = links.map;
      street.href = links.street;
    }
    if (!enabled) return '';
    ctx.save();
    ctx.globalAlpha = Number(opacity.value)/100;
    const status = photos.draw(ctx,bounds,ppm,d,moving);
    ctx.restore();
    return status;
  }
  function stop() { photos.stop(); details.open = false; dialog?.close(); }
  return {draw,stop};
}
