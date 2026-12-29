const shapes = {
  shoe: '<path fill="#ef542c" d="M3 14 11 6l8 9 16 7q4 2 3 9H3z"/><path fill="#9e2d1c" d="M3 28h35v5H3z"/><path fill="#ffcb53" d="m12 25 10-9 5 2-8 7z"/>',
  timer:
    '<path fill="#292622" d="M15 1h10v4H15zm12 10 5-6 4 4-6 5z"/><circle cx="20" cy="23" r="15" fill="#ffb930"/><path fill="#e75d23" d="M20 23V8A15 15 0 0 1 35 23z"/><path d="m18 22 11-9-8 12z" fill="#292622"/>',
  heart:
    '<path fill="#f54a40" d="M20 36 5 21C-6 8 11-3 20 10 29-3 46 8 35 21Z"/><path fill="#b82921" d="M20 36V10C29-3 46 8 35 21Z"/>',
  scale:
    '<rect x="3" y="4" width="34" height="32" rx="8" fill="#188456"/><path fill="#095437" d="M3 23q17 7 34 0v5a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8Z"/><path d="M9 11q11-6 22 0l-4 9H13z" fill="#fff2ce"/><path d="m18 20 7-9-3 9" fill="#262322"/>',
  tape: '<path fill="#dc6a21" d="M3 14h27v12a13.5 7 0 0 1-27 0Z"/><ellipse fill="#ffbe39" cx="16.5" cy="14" rx="13.5" ry="8"/><ellipse fill="#9e491e" cx="16.5" cy="14" rx="6" ry="3"/><path fill="#ffbe39" d="M16 22h22v12H16z"/><path fill="#532914" d="M21 22h2v6h-2zm6 0h2v4h-2zm6 0h2v6h-2z"/>',
  lift: '<g transform="rotate(-33 20 20)"><path fill="#252525" d="M1 18h38v5H1z"/><path fill="#168259" d="M7 7h7v26H7zm19 0h7v26h-7z"/><path fill="#e2a328" d="M2 12h5v16H2zm31 0h5v16h-5z"/></g>',
  calendar:
    '<rect x="4" y="7" width="32" height="29" rx="5" fill="#ffdb92"/><path fill="#e75429" d="M4 12q0-5 5-5h22q5 0 5 5v4H4z"/><path d="M11 3h4v8h-4zm14 0h4v8h-4z" fill="#292621"/><circle cx="22" cy="26" r="5" fill="#e75429"/>',
  drop: '<path d="M20 2Q6 19 6 25a14 13 0 0 0 28 0Q34 19 20 2" fill="#f84d42"/><path d="M20 2v36a14 13 0 0 0 14-13Q34 19 20 2" fill="#ae2a24"/>',
  fire: '<path fill="#f05422" d="M18 2q13 6 12 18l4-5C45 43 0 47 5 20q1-5 7-11 0 8 4 9 6-6 2-16"/><path fill="#ffca3b" d="M19 19c10 8 11 18 1 18-9 0-10-7-1-18"/>',
  pie: '<path fill="#238153" d="M18 4a17 17 0 1 0 17 18H18Z"/><path fill="#ffb633" d="M21 2v17h17A17 17 0 0 0 21 2"/><path fill="#f05b32" d="M18 22v16a17 17 0 0 0 17-16z"/>',
  egg: '<path fill="#f1dbaf" d="M20 2C6 2-5 38 20 38S34 2 20 2"/><circle fill="#ff9f19" cx="20" cy="23" r="9"/><path fill="#ffcb45" d="M11 23a9 9 0 0 1 18 0Z"/>',
  bread:
    '<path fill="#ba5821" d="M7 34V20C-9 4 48-4 34 20v14Z"/><path fill="#ffce78" d="M10 31V18C-2 6 41 2 30 18v13Z"/>',
  avocado:
    '<path fill="#136944" d="M20 2C9 2 6 19 6 25c0 17 28 17 28 0C34 19 31 2 20 2"/><path fill="#bed747" d="M20 6c-7 0-11 15-11 19 0 12 22 12 22 0 0-4-4-19-11-19"/><circle fill="#8e3f20" cx="20" cy="25" r="7"/>',
  bicycle:
    '<g fill="none" stroke="#292621" stroke-width="3"><circle cx="9" cy="27" r="7"/><circle cx="31" cy="27" r="7"/></g><path fill="none" stroke-width="3" stroke="#df5726" stroke-linejoin="round" d="m9 27 6-11h12l-7 11H9m11 0-7-15m18 15-6-19h6"/><path fill="#292621" d="M9 10h9v4H9z"/>',
  water:
    '<path fill="#187952" d="M2 21q9-5 18 0t18 0v6q-9 5-18 0T2 27zm0 9q9-5 18 0t18 0v5q-9 5-18 0T2 35z"/><circle fill="#f45b29" cx="29" cy="14" r="5"/><path fill="#eda431" d="M5 18 16 7l9 11h-7l-2-4-4 4Z"/>',
  music:
    '<path fill="#cf431d" d="M12 8 35 3v23h-4V12l-15 3v15h-4Z"/><g fill="#ef932a"><ellipse cx="10" cy="30" rx="7" ry="6"/><ellipse cx="29" cy="26" rx="7" ry="6"/></g>',
  mat: '<path fill="#187751" d="M4 13h22l12 20H15Z"/><path fill="#57af79" d="M3 14a6 6 0 0 1 6-7h19v12H9q-5 0-6-5"/><circle fill="#104d38" cx="28" cy="13" r="6"/><circle fill="#ffcc57" cx="28" cy="13" r="3"/>',
  kidney:
    '<path fill="#c3372a" d="M17 14C21-2-1 5 3 25c2 13 17 8 12-1-4-5-1-7 2-10"/><path fill="#ee6245" d="M23 14C19-2 41 5 37 25c-2 13-17 8-12-1 4-5 1-7-2-10"/>',
};
const categories = {
  scale: [
    "imc",
    "bmi",
    "peso-ideal",
    "faixa-de-peso",
    "ganho-de-peso-na-gestacao",
  ],
  tape: ["gordura-corporal", "tipo-corporal", "superficie-corporal"],
  lift: ["uma-repeticao", "massa-magra", "02054"],
  timer: ["ritmo", "12020", "12030"],
  heart: ["frequencia-cardiaca-alvo"],
  fire: [
    "calorias-diarias",
    "metabolismo-basal",
    "gasto-energetico-diario",
    "gasto-por-atividade",
  ],
  pie: ["macronutrientes"],
  bread: ["carboidratos"],
  egg: ["proteinas"],
  avocado: ["gorduras"],
  kidney: ["filtracao-glomerular"],
  drop: ["alcool-no-sangue", "ciclo-menstrual"],
  calendar: [
    "idade-gestacional",
    "concepcao-na-gestacao",
    "data-provavel-do-parto",
    "ovulacao",
    "janela-fertil",
  ],
  shoe: ["17152", "17190", "17200"],
  water: ["18240", "18230", "18255", "18355"],
  music: ["03030", "03040"],
  mat: ["02103"],
  bicycle: ["01010", "01016"],
};
export function pictogram(key, style = "spot") {
  const name = Object.keys(categories).find((k) =>
    categories[k].includes(key.split("/").filter(Boolean).at(-1)),
  );
  if (!name) throw Error("Unknown illustration " + key);
  return (
    '<svg class="' +
    style +
    '" data-pictogram="' +
    name +
    '" viewBox="0 0 40 40" preserveAspectRatio="xMidYMid meet" aria-hidden="true">' +
    shapes[name] +
    "</svg>"
  );
}
