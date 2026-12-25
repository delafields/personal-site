// Draws the pregnant cursor as SVG markup.
// t: 0 is the normal cursor, 1 is fully pregnant. A value above 1 makes the belly bounce.
// id: a unique prefix for the clip paths, one for each copy on the page.
// The tip of the cursor is at 0,0. The shape is about 135 x 200 units.

const SKIN = '#F3B79B'
const NAVEL = '#7A3B22'
const SHIRT = '#D8322B'

const mix = (a, b, t) => +(a + (b - a) * t).toFixed(2)
const clamp = (v) => Math.max(0, Math.min(1, v))

export function cursorMarkup(t, id) {
  const s=clamp(t/.3),k=Math.max(0,(t-.25)/.75),kc=clamp(k),a=clamp((t-.5)/.5);
  const A=`<path d="M0 0L0 170L40 135L65 195L90 185L65 125L${mix(120,100,kc)} 125Z"/>`;
  const B=`<circle cx="${mix(48,80,k)}" cy="${mix(84,88,k)}" r="${mix(0,50,k)}"/>`;
  let o=`<g fill="#fff" stroke="#fff" stroke-width="13" stroke-linejoin="round">${A}${k>0?B:''}</g><g fill="#111">${A}</g>`;
  if(k>0)o+=`<g fill="${SKIN}">${B}</g>`;
  if(s>0){const by=mix(74,130,s);
  const top=`M-10 66Q50 76 ${mix(90,78,kc)} 28`;
  const sh=`${top}L${mix(125,95,kc)} ${mix(by,30,kc)}Q${mix(110,103,kc)} ${mix(by,86,kc)} 45 ${mix(by,120,kc)}Q20 ${mix(by,132,kc)} -10 ${by}Z`;
  let q=`<path d="${top}L70 0L-10 0Z" fill="#111"/><path d="${sh}" fill="${SHIRT}" stroke="#fff" stroke-width="5"/>`;
  if(s>.8)q+=`<path d="M-10 96Q52 104 ${mix(110,88,kc)} ${mix(80,30,kc)}" fill="none" stroke="#fff" stroke-width="5"/>`;
  o+=`<clipPath id="${id}a">${A}</clipPath><clipPath id="${id}b">${B}</clipPath><g clip-path="url(#${id}a)">${q}</g>`+(k>0?`<g clip-path="url(#${id}b)">${q}</g>`:'')}
  if(k>.6)o+=`<path d="M112 92q8 5 2 12" fill="none" stroke="${NAVEL}" stroke-width="5" stroke-linecap="round" transform="translate(${mix(48,130,k)-130} 0)" opacity="${mix(0,1,clamp((k-.6)/.3))}"/>`;
  if(a>0){const hx=mix(26,88,a),hy=mix(80,124,a),d=`M24 76Q${mix(24,18,a)} ${mix(80,128,a)} ${hx} ${hy}`;
  o+=`<path d="${d}" fill="none" stroke="#fff" stroke-width="25" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${mix(10,16,a)}" fill="#fff"/><path d="${d}" fill="none" stroke="${SKIN}" stroke-width="14" stroke-linecap="round"/><circle cx="${hx}" cy="${hy}" r="${mix(6,11,a)}" fill="${SKIN}"/><path d="M24 76L${mix(24,21.5,a)} ${mix(77,94,a)}" stroke="${SHIRT}" stroke-width="16" stroke-linecap="round"/>`}
  return o
}
