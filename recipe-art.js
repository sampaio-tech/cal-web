const illustrations = {
  rice: `<circle cx="110" cy="100" r="91" fill="#bcbcbc"/><circle cx="110" cy="95" r="90" fill="#fff"/><circle cx="110" cy="95" r="76" fill="#f2ebd6"/><path d="M40 70Q105 45 123 110L161 150A76 76 0 0 1 40 70" fill="#823321"/>
 ${[
   [62, 83],
   [92, 89],
   [60, 109],
   [89, 116],
   [118, 124],
   [84, 143],
   [112, 152],
 ]
   .map(
     ([x, y], i) =>
       `<g transform="translate(${x} ${y}) rotate(${i % 2 ? 25 : -28})"><ellipse rx="14" ry="9" fill="#bb562b"/><path d="M-8-2Q-5-6 1-5" stroke="#ffa668" fill="none" stroke-width="2.5"/></g>`,
   )
   .join("")}
 <path d="M62 56l9-7m11-6 8 5m10-13 6 5m10 14 5-8m-28 9 7 5m7 14 7-5m12-34 6 6m-8 43 6-3" stroke="#d8caaf" stroke-width="4" stroke-linecap="round"/>
 <path fill="#088d49" d="M124 113Q90 70 148 59Q189 81 162 107Q189 143 131 146Z"/>
 <path stroke="#ff4434" stroke-width="21" d="M146 55l-9 18m31 4-7 18m-31-6-4 22m19 1 19 9"/>
 <path d="M129 66q-5 42 42 44m-48-17q32 23 35-21" fill="none" stroke="#ffd6df" stroke-width="5"/>`,
  papaya: `<g transform="rotate(34 110 95)"><path fill="#158153" d="M72 66C62-13 147-9 145 58C148 89 180 100 164 153C147 212 30 183 52 120Z"/><path fill="#ff833c" d="M78 58C76 0 141 0 138 58C141 97 174 111 153 153C127 200 41 169 59 120Z"/><ellipse cx="106" cy="115" rx="31" ry="49" fill="#ffc063"/>${Array.from({ length: 20 }, (_, i) => `<circle cx="${107 + Math.cos(i * 2.4) * Math.sqrt(i) * 5.7}" cy="${115 + Math.sin(i * 2.4) * Math.sqrt(i) * 9.5}" r="5.5" fill="#2b1e22"/>`).join("")}</g><g fill="#fff2b4" stroke="#ffcf47" stroke-width="5"><circle cx="154" cy="155" r="27"/><circle cx="181" cy="125" r="26"/></g><path d="m148 146 10 16m0-16-10 16m28-46 10 16m0-16-10 16" stroke="#d19c48" stroke-width="4"/>`,
  avocado: `<g transform="rotate(28 110 98)"><path d="M46 118Q70-2 110 5Q157 3 176 118C190 214 25 211 46 118" fill="#074735"/><path d="M54 110Q77 12 110 13Q148 10 167 110C182 198 35 196 54 110" fill="#9ddd4b"/><ellipse cx="110" cy="113" rx="46" ry="55" fill="#e7f8a3"/><circle cx="110" cy="119" r="37" fill="#73321d"/><circle cx="106" cy="112" r="31" fill="#a5481e"/><path d="M86 106q4-13 17-14" stroke="#f89543" stroke-width="8" fill="none" stroke-linecap="round"/></g><circle cx="175" cy="143" r="32" fill="#e63222"/><path d="M168 121l-13-13 19 6 15-10-5 14 14 13-20-3-11 9Z" fill="#086034"/>`,
};
export function recipeArt(id) {
  return `<svg preserveAspectRatio="xMidYMid meet" class="dish-art ${id}" viewBox="0 0 220 200" aria-hidden="true">${illustrations[id]}</svg>`;
}
