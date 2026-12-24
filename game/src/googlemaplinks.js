// Valley map coordinates are in metres in the tile baker's projection.
import { coordinates } from './earth/crossing.js';

function location(x, z) {
  const { lat, lon } = coordinates(x, z);
  return lat.toFixed(6) + ',' + lon.toFixed(6);
}

// https://developers.google.com/maps/documentation/urls/get-started
export function googleMapLinks(x, z) {
  const point = location(x, z);
  const base = 'https://www.google.com/maps/@?';
  return {
    map: base + new URLSearchParams({ api: 1, map_action: 'map', center: point, zoom: 17 }),
    street: base + new URLSearchParams({ api: 1, map_action: 'pano', viewpoint: point }),
  };
}

// https://developers.google.com/maps/documentation/embed/embedding-map#streetview_mode
// The iframe needs a site-restricted Maps Embed API key. External links work without one.
export function googleStreetEmbed(x, z, key) {
  if (typeof key !== 'string' || !key.trim()) return null;
  const params = new URLSearchParams({ key: key.trim(), location: location(x, z) });
  return 'https://www.google.com/maps/embed/v1/streetview?' + params;
}

export function googleMapEmbed(x,z,key) {
  if (typeof key !== 'string' || !key.trim()) return null;
  const params = new URLSearchParams({ key:key.trim(), center:location(x,z), zoom:17 });
  return 'https://www.google.com/maps/embed/v1/view?' + params;
}
