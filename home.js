const art = [
  '<ellipse cx="16" cy="26" rx="14" ry="4" fill="#C7CBCE"/><ellipse cx="16" cy="23.5" rx="14" ry="6" fill="#FFFFFF"/><ellipse cx="16" cy="23.5" rx="11" ry="4.6" fill="#E8E9EB"/><path d="M6 20c0-2 4.6-4 10-4s10 2 10 4v3c0 2-4.6 4-10 4S6 25 6 23z" fill="#C8873A"/><ellipse cx="16" cy="20" rx="10" ry="4" fill="#F5BB62"/><path d="M7 16c0-2 4-4 9-4s9 2 9 4v3c0 2-4 4-9 4s-9-2-9-4z" fill="#D99949"/><ellipse cx="16" cy="16" rx="9" ry="4" fill="#F9C875"/><path d="M8 12c0-2.3 3.6-4.2 8-4.2s8 1.9 8 4.2v3.2c0 2.3-3.6 4.2-8 4.2s-8-1.9-8-4.2z" fill="#D79B4F"/><ellipse cx="16" cy="12" rx="8" ry="4.2" fill="#F8D08A"/><path d="M11 11c3-1.5 6-2 8 0 2 1 2 2 0 3l-1 3-2-2-3 1-2-2z" fill="#A86B35"/><circle cx="17" cy="8" r="2.4" fill="#654986"/><circle cx="20.6" cy="9.7" r="2.1" fill="#575B95"/><circle cx="13.6" cy="9.5" r="2" fill="#E44F40"/><path d="M13 7c-1.2-2 1.5-3 3-2-1 1.6-2 2.3-3 2z" fill="#3A934E"/>',
  '<rect x="3" y="3" width="26" height="26" rx="5" fill="#EFE7D7"/><rect x="7" y="5" width="19" height="22" rx="2" fill="#FFFFFF"/><path d="M7 5h4v22H7z" fill="#D39B63"/><rect x="13" y="9" width="10" height="8" rx="2" fill="#86AC69"/><path d="M13 21h10m-10 3h7" stroke="#999C9A" stroke-width="1.5" stroke-linecap="round"/>',
  '<path fill="#ffc447" d="M24 1 3 24h14l-2 15 22-26H23z"/><path fill="#f08b25" d="m17 24-2 15 22-26H23z"/>',
];
function chapter(index, kind) {
  const size = index === 2 ? 40 : 32;
  return `<svg class="${kind}" data-pictogram="${["food-profile", "recipe-book", "goal-energy"][index]}" viewBox="0 0 ${size} ${size}" preserveAspectRatio="xMidYMid meet" aria-hidden="true">${art[index]}</svg>`;
}
export function headingArt(route) {
  const index = /^\/(alimentos|en-us\/foods)\/$/.test(route)
    ? 0
    : /^\/(receitas|en-us\/recipes)\/$/.test(route)
      ? 1
      : /^\/(exercicios|en-us\/exercises)\/$/.test(route)
        ? 2
        : -1;
  return index < 0 ? "" : chapter(index, "chapter");
}
export function home(en) {
  const routes = en
    ? ["/en-us/foods/", "/en-us/recipes/", "/en-us/exercises/"]
    : ["/alimentos/", "/receitas/", "/exercicios/"];
  const names = en
    ? ["Food guide", "Recipes for two", "Activity guide"]
    : ["Tabela nutricional", "Receitas para dois", "Gasto por exercício"];
  return `<section class="intro"><div class="intro-copy">
<h1>${en ? "What’s on<br>your <em>plate?</em>" : "O que tem<br>no seu <em>prato?</em>"}</h1>
<p>${en ? "Look up a food, adjust your serving and see how much protein, carbohydrate and fat it contains." : "Busque um alimento, ajuste a porção e veja quanto ela tem de proteína, carboidratos e gordura."}</p>
<div class="links"><a class="action" href="${routes[0]}">${en ? "Find a food" : "Buscar alimento"} <span aria-hidden="true">→</span></a><a class="secondary-link" href="${en ? "/en-us/calculators/bmi/" : "/calculadoras/imc/"}">${en ? "Calculate my BMI" : "Calcular meu IMC"}</a></div>
</div><img src="/plate.svg" width="620" height="520" alt="${en ? "Rice, beans, fresh tomatoes and lime." : "Prato de arroz e feijão com tomate e limão."}"></section>
<section class="discover"><h2>${en ? "Food and activity" : "Alimentação e movimento"}</h2><div class="shortcuts">${routes.map((path, i) => `<a href="${path}">${chapter(i, "shortcut-art")}${names[i]}<span aria-hidden="true">→</span></a>`).join("")}</div></section>`;
}
