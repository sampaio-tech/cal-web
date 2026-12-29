const shapes = {
  shoe: '<path fill="#d64019" d="M4 10L11 10L19 17L24 12L29 22C35 22.667 38 25.667 38 31L3 31L4 10Z"/><path stroke="#ffac3d" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" d="M4 31L37 31"/><path stroke="#ffffff" fill="none" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" d="M21 19L18 23M26 23L23 26"/>',
  timer:
    '<path fill="#292622" d="M15 1h10v4H15zm12 10 5-6 4 4-6 5z"/><circle cx="20" cy="23" r="15" fill="#ffb930"/><path fill="#e75d23" d="M20 23V8A15 15 0 0 1 35 23z"/><path d="m18 22 11-9-8 12z" fill="#292622"/>',
  heart: '<path fill="#e23b45" d="M20 35L6 22C-5 8 13 0 20 12C28 0 45 9 34 22L20 35Z"/><path stroke="#ffffff" fill="none" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" d="M7 20L14 20L17 15L22 26L25 20L33 20"/>',
  scale:
    '<rect x="3" y="4" width="34" height="32" rx="8" fill="#188456"/><path fill="#095437" d="M3 23q17 7 34 0v5a8 8 0 0 1-8 8H11a8 8 0 0 1-8-8Z"/><path d="M9 11q11-6 22 0l-4 9H13z" fill="#fff2ce"/><path d="m18 20 7-9-3 9" fill="#262322"/>',
  tape: '<path fill="#dc6a21" d="M3 14h27v12a13.5 7 0 0 1-27 0Z"/><ellipse fill="#ffbe39" cx="16.5" cy="14" rx="13.5" ry="8"/><ellipse fill="#9e491e" cx="16.5" cy="14" rx="6" ry="3"/><path fill="#ffbe39" d="M16 22h22v12H16z"/><path fill="#532914" d="M21 22h2v6h-2zm6 0h2v4h-2zm6 0h2v6h-2z"/>',
  lift: '<g transform="rotate(-33 20 20)"><path fill="#252525" d="M1 18h38v5H1z"/><path fill="#168259" d="M7 7h7v26H7zm19 0h7v26h-7z"/><path fill="#e2a328" d="M2 12h5v16H2zm31 0h5v16h-5z"/></g>',
  calendar:
    '<rect x="4" y="7" width="32" height="29" rx="5" fill="#ffdb92"/><path fill="#e75429" d="M4 12q0-5 5-5h22q5 0 5 5v4H4z"/><path d="M11 3h4v8h-4zm14 0h4v8h-4z" fill="#292621"/><circle cx="22" cy="26" r="5" fill="#e75429"/>',
  drop: '<path d="M20 2Q6 19 6 25a14 13 0 0 0 28 0Q34 19 20 2" fill="#f84d42"/><path d="M20 2v36a14 13 0 0 0 14-13Q34 19 20 2" fill="#ae2a24"/>',
  fire: '<path fill="#e23b45" d="M17 3C28.333 9.667 34 16.667 34 24C34 24.919 33.91 25.83 33.731 26.731C33.552 27.633 33.286 28.508 32.934 29.357C32.583 30.207 32.151 31.014 31.641 31.778C31.13 32.542 30.549 33.249 29.899 33.899C29.249 34.549 28.542 35.13 27.778 35.641C27.014 36.151 26.207 36.583 25.358 36.934C24.508 37.286 23.633 37.552 22.731 37.731C21.83 37.91 20.919 38 20 38C19.081 38 18.17 37.91 17.269 37.731C16.367 37.552 15.492 37.286 14.642 36.934C13.793 36.583 12.986 36.151 12.222 35.641C11.458 35.13 10.751 34.549 10.101 33.899C9.45 33.249 8.87 32.542 8.359 31.778C7.849 31.014 7.417 30.207 7.066 29.357C6.714 28.508 6.448 27.633 6.269 26.731C6.09 25.83 6 24.919 6 24C6 18.667 8 15 12 13L13 19C17.667 15.667 19 10.333 17 3"/><path fill="#ffca43" d="M21 18C13.667 24.667 11.667 30.333 15 35C19 38.333 22.667 38.333 26 35C28.667 31.667 27 26 21 18"/>',
  pie: '<path fill="#238153" d="M18 4a17 17 0 1 0 17 18H18Z"/><path fill="#ffb633" d="M21 2v17h17A17 17 0 0 0 21 2"/><path fill="#f05b32" d="M18 22v16a17 17 0 0 0 17-16z"/>',
  egg: '<path fill="#c19055" d="M5 15C6 5 18 3 24 9C30 15 38 10 36 24C34 38 24 30 19 33C14 36 0 30 5 15"/><path fill="#fff1c0" d="M5 13C6 3 18 2 24 7C30 12 38 9 36 22C34 35 24 28 19 31C14 34 0 28 5 13"/><path fill="#ffca43" d="M29 18C29 18.591 28.942 19.176 28.827 19.756C28.712 20.335 28.541 20.898 28.315 21.444C28.089 21.99 27.812 22.509 27.483 23C27.155 23.491 26.782 23.946 26.364 24.364C25.946 24.782 25.491 25.155 25 25.483C24.509 25.812 23.99 26.089 23.444 26.315C22.898 26.541 22.335 26.712 21.756 26.827C21.176 26.942 20.591 27 20 27C19.409 27 18.824 26.942 18.244 26.827C17.665 26.712 17.102 26.541 16.556 26.315C16.01 26.089 15.491 25.812 15 25.483C14.508 25.155 14.054 24.782 13.636 24.364C13.218 23.946 12.845 23.491 12.517 23C12.188 22.509 11.911 21.99 11.685 21.444C11.459 20.898 11.288 20.335 11.173 19.756C11.058 19.176 11 18.591 11 18C11 17.409 11.058 16.824 11.173 16.244C11.288 15.665 11.459 15.102 11.685 14.556C11.911 14.01 12.188 13.491 12.517 13C12.845 12.508 13.218 12.054 13.636 11.636C14.054 11.218 14.508 10.845 15 10.517C15.491 10.188 16.01 9.911 16.556 9.685C17.102 9.459 17.665 9.288 18.244 9.173C18.824 9.058 19.409 9 20 9C20.591 9 21.176 9.058 21.756 9.173C22.335 9.288 22.898 9.459 23.444 9.685C23.99 9.911 24.509 10.188 25 10.517C25.491 10.845 25.946 11.218 26.364 11.636C26.782 12.054 27.155 12.508 27.483 13C27.812 13.491 28.089 14.01 28.315 14.556C28.541 15.102 28.712 15.665 28.827 16.244C28.942 16.824 29 17.409 29 18Z"/><path fill="#fff1c0" d="M20 16C20 16.265 19.924 16.52 19.772 16.765C19.619 17.01 19.403 17.227 19.121 17.414C18.84 17.602 18.516 17.746 18.148 17.848C17.78 17.949 17.398 18 17 18C16.602 18 16.219 17.949 15.852 17.848C15.484 17.746 15.16 17.602 14.879 17.414C14.597 17.227 14.381 17.01 14.228 16.765C14.076 16.52 14 16.265 14 16C14 15.735 14.076 15.48 14.228 15.235C14.381 14.99 14.597 14.773 14.879 14.586C15.16 14.398 15.484 14.254 15.852 14.152C16.219 14.051 16.602 14 17 14C17.398 14 17.78 14.051 18.148 14.152C18.516 14.254 18.84 14.398 19.121 14.586C19.403 14.773 19.619 14.99 19.772 15.235C19.924 15.48 20 15.735 20 16Z"/>',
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
