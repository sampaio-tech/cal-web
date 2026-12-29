const art = [
  '<path d="M39 25C24 1 4 44 14 62 30 89 72 67 66 40 62 24 53 18 39 25" fill="#118552"/><path d="M39 25C33 9 46 3 62 6 59 17 56 24 39 25" fill="#0a4734"/><path d="M39 30Q7 46 26 64T58 46Q56 33 39 30" fill="#dbef88"/><circle cx="41" cy="52" r="12" fill="#854124"/><path d="M35 48q1-4 6-4" stroke="#f8b56c" fill="none" stroke-width="3"/>',
  '<path fill="#ff9930" d="M15 32h50v29q-3 10-13 10H28q-11 0-13-10Z"/><path fill="#ed5217" d="M45 32h20v29q-2 10-12 10h-8Z"/><path d="M16 42H4m60 0h12M34 23v-6h12v6" stroke="#111" stroke-width="6" fill="none"/><path fill="#ec501d" d="M11 33Q14 21 40 21T69 33Z"/><path d="M11 33h58" stroke="#111" stroke-width="3"/>',
  '<path fill="#1953c8" d="M12 19Q29 31 40 16L61 45 75 50V65H6V41Z"/><path d="M8 30Q23 51 54 34L62 43Q43 55 6 45Z" fill="#70c1ff"/><path d="M6 57h69v10H6Z" fill="#111"/><path d="m38 30 9-6m-2 14 9-6" stroke="white" stroke-width="4"/>',
];
export function headingArt(route) {
  const index = /^\/(alimentos|en-us\/foods)\/$/.test(route)
    ? 0
    : /^\/(receitas|en-us\/recipes)\/$/.test(route)
      ? 1
      : /^\/(exercicios|en-us\/exercises)\/$/.test(route)
        ? 2
        : -1;
  return index < 0
    ? ""
    : '<svg class="chapter" viewBox="0 0 80 80" aria-hidden="true">' +
        art[index] +
        "</svg>";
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
<section class="discover"><h2>${en ? "Food and activity" : "Alimentação e movimento"}</h2><div class="shortcuts">${routes.map((path, i) => `<a href="${path}"><svg viewBox="0 0 80 80" aria-hidden="true">${art[i]}</svg>${names[i]}<span aria-hidden="true">→</span></a>`).join("")}</div></section>`;
}
