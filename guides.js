import { pictogram } from "./pictograms.js";
import { icon } from "./icons.js";
import { recipeArt } from "./recipe-art.js";
import { activities, dishes } from "./guide-data.js";

const roots = ["/receitas/", "/en-us/recipes/"];
const training = ["/exercicios/", "/en-us/exercises/"];
const tags = ["pt-BR", "en-US"];
const pair = (id, [source, path]) => ({ id, source, path });
const slugs = {
  12020: ["trote", "jogging"],
  12030: ["corrida-8-km-h", "running-5-mph"],
  17152: ["caminhada-leve", "easy-walk"],
  17190: ["caminhada-moderada", "moderate-walk"],
  17200: ["caminhada-rapida", "brisk-walk"],
  18230: ["nado-livre-rapido", "fast-freestyle"],
  18240: ["nado-livre-lento", "slow-freestyle"],
  18255: ["nado-de-costas", "backstroke"],
  18355: ["hidroginastica", "water-aerobics"],
  "01010": ["pedalada-de-lazer", "leisure-cycling"],
  "01016": ["pedalada-moderada", "moderate-cycling"],
  "02054": ["musculacao", "weight-training"],
  "02103": ["pilates-no-solo", "mat-pilates"],
  "03040": ["danca-de-salao-lenta", "slow-ballroom"],
  "03030": ["danca-de-salao-rapida", "fast-ballroom"],
};
const activityPath = (code, i) => training[i] + slugs[code][i] + "/";
export const guidePairs = [
  pair("recipes", roots),
  pair("exercises", training),
  ...activities.map(([code]) =>
    pair("activity-" + code, [activityPath(code, 0), activityPath(code, 1)]),
  ),
  ...dishes.map((d) =>
    pair(d.id, [roots[0] + d.pt.slug + "/", roots[1] + d.en.slug + "/"]),
  ),
];
const escape = (value) =>
  String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
const labels = [
  ["Energia", "Proteínas", "Carboidratos", "Gorduras"],
  ["Energy", "Protein", "Carbohydrate", "Fat"],
];
const units = ["kcal", "g", "g", "g"];
const nutrients = ["energy", "protein", "carbohydrate", "fat"];
const format = (n, i) =>
  n.toLocaleString(tags[i], { maximumFractionDigits: 2 });
const display = (n, i, j) =>
  n === null ? (i ? "Unknown" : "Desconhecido") : format(n, i) + " " + units[j];
export function totals(dish, foods) {
  if (
    !Number.isSafeInteger(dish.servings) ||
    dish.servings < 1 ||
    !dish.ingredients.length
  )
    throw Error("Invalid recipe");
  const items = dish.ingredients.map(([id, g, preparation]) => {
    if (!Number.isSafeInteger(g) || g < 1 || g > 10000)
      throw Error("Invalid grams");
    const key = "taco-" + id;
    const found = foods.filter((food) => food.id === key);
    const food = found[0];
    if (
      found.length !== 1 ||
      food.market !== "BR" ||
      food.locale !== "pt-BR" ||
      food.path !== "/alimentos/" + key + "/" ||
      food.preparation !== preparation
    )
      throw Error("Missing or mismatched ingredient " + key);
    return { food, g };
  });
  const portion = items.reduce((sum, item) => sum + item.g, 0) / dish.servings;
  const values = nutrients.map((field) => {
    let total = 0;
    for (const { food, g } of items) {
      const value = food[field];
      if (value === null) return null;
      const milli = Math.round(value * 1000);
      if (
        !Number.isFinite(value) ||
        value < 0 ||
        Math.abs(milli - value * 1000) > 1e-6 ||
        !Number.isSafeInteger(total + milli * g)
      )
        throw Error("Invalid nutrition");
      total += milli * g;
    }
    return total / (100000 * dish.servings);
  });
  return { items, values, portion };
}
function recipe(dish, i, foods) {
  const copy = i ? dish.en : dish.pt;
  const { items, values, portion } = totals(dish, foods);
  const servings = i ? "2 servings" : "2 porções";
  const steps = copy.steps.map((step) => `<li>${escape(step)}</li>`).join("");
  const ingredients = items
    .map(
      ({ food, g }) =>
        `<li><a href="${food.path}"><bdi lang="pt-BR">${escape(food.name)}</bdi><strong>${g} g</strong></a></li>`,
    )
    .join("");
  const ingredientLabel = i
    ? "Ingredients for two"
    : "Ingredientes para duas pessoas";
  const citation = i
    ? "The linked Brazilian records keep their original Portuguese names. Weigh the edible parts in the state shown. Estimates use the ingredient weights before assembly. Extra toppings change the result."
    : "Os links mostram os registros originais da tabela brasileira. Pese a parte comestível no estado indicado. A estimativa usa os pesos antes da montagem. Adicionais mudam o resultado.";
  const method = i
    ? "Each nutrient equals the sum of its values per 100 g multiplied by each weight in grams and divided by 100, then divided by two. A missing value stays unknown."
    : "Multiplicamos o valor de cada nutriente por 100 g pelo peso do ingrediente em gramas e dividimos por 100. Somamos os resultados e dividimos por dois. Um valor ausente continua desconhecido.";
  const markup = `<article class="guide">
 <a href="${roots[i]}">← ${i ? "Recipes" : "Receitas"}</a>
 <div class="dish-intro"><div><h1>${escape(copy.title)}</h1><p class="deck">${escape(copy.intro)}</p></div>${recipeArt(dish.id)}</div>
 <div class="recipe-grid"><section>
 <h2>${ingredientLabel}</h2><ul class="ingredient-list">${ingredients}</ul>
 <p>${citation}</p></section>
 <aside class="portion"><small>${i ? "Per serving" : "Por porção"} · ${format(portion, i)} g</small><h2>${display(values[0], i, 0)}</h2>
 <dl>${labels[i]
   .slice(1)
   .map(
     (name, n) =>
       `<div><dt>${name}</dt><dd>${display(values[n + 1], i, n + 1)}</dd></div>`,
   )
   .join("")}</dl>
 <p>${i ? "Yield" : "Rendimento"} · ${servings}</p></aside></div>
 <h2>${i ? "Method" : "Modo de preparo"}</h2><ol class="method">${steps}</ol>
 <details><summary>${i ? "How we calculated this" : "Como fizemos o cálculo"}</summary><p>${method}</p></details>
 <p class="citation"><a href="https://nepa.unicamp.br/publicacoes/">NEPA/UNICAMP. Tabela Brasileira de Composição de Alimentos (TACO).</a> 4ª ed. rev. e ampl., Campinas, 2011. Tabela 1.</p>
 </article>`;
  const schema = {
    recipeYield: servings,
    recipeIngredient: items.map(({ food, g }) => g + " g " + food.name),
    recipeInstructions: copy.steps.map((text) => ({
      "@type": "HowToStep",
      text,
    })),
    nutrition: {
      "@type": "NutritionInformation",
      servingSize: format(portion, i) + " g",
      ...Object.fromEntries(
        [
          "calories",
          "proteinContent",
          "carbohydrateContent",
          "fatContent",
        ].flatMap((field, j) =>
          values[j] === null ? [] : [[field, display(values[j], i, j)]],
        ),
      ),
    },
  };
  return { markup, schema };
}

function effortForm(i) {
  return `<form hidden id="effort" class="effort">
 <label>${i ? "Weight" : "Peso"}<input inputmode="decimal" name="mass" required maxlength="9" value="70"></label>
 <label>${i ? "Unit" : "Unidade"}<select name="unit"><option>kg</option><option>lb</option></select></label>
 <label>${i ? "Minutes" : "Minutos"}<input required inputmode="numeric" name="minutes" maxlength="4" value="30"></label>
 <button>${i ? "Update" : "Atualizar"}</button></form>
 <p id="effort-status" role="status"></p>`;
}
function activityPage(i, activity) {
  const [code, met, group, pt, en] = activity;
  const name = i ? en : pt;
  const value = format(met, i);
  const title = name + (i ? " · Estimated calories" : " · Gasto estimado");
  const description = i
    ? `Estimate energy expenditure at ${value} MET for ${name.toLowerCase()}. Compare durations at your body weight.`
    : `Estime o gasto a ${value} MET para ${name.toLowerCase()}. Compare durações para o seu peso.`;
  const related = activities
    .filter((a) => a !== activity)
    .sort(
      (a, b) =>
        Number(b[2] === group) - Number(a[2] === group) ||
        Math.abs(a[1] - met) - Math.abs(b[1] - met),
    )
    .slice(0, 3);
  const markup = `<article class="guide activity">
 <nav aria-label="${i ? "Breadcrumb" : "Caminho"}"><a href="${i ? "/en-us/" : "/"}">MacroSecret</a> / <a href="${training[i]}">${i ? "Exercises" : "Exercícios"}</a></nav>
 ${pictogram(code, "chapter")}<h1>${name}</h1><p class="deck">${value} MET · ${i ? "Adults aged 20–59 outside pregnancy" : "Adultos de 20 a 59 anos fora da gestação"}</p>
 ${effortForm(i)}
 <table class="efforts"><caption>${i ? "Example for 70 kg and 30 minutes" : "Exemplo para 70 kg e 30 minutos"}</caption><thead><tr><th>${i ? "Intensity" : "Intensidade"}</th><th>MET</th><th>kcal</th></tr></thead><tbody><tr data-met="${met}"><th scope="row">${met < 3 ? (i ? "Light" : "Leve") : met < 6 ? (i ? "Moderate" : "Moderada") : i ? "Vigorous" : "Vigorosa"}</th><td>${value}</td><td>${format(met * 35, i)}</td></tr></tbody></table>
 <h2>${i ? "How duration changes the estimate" : "Como a duração afeta a estimativa"}</h2>
 <p>${i ? "Multiply MET by weight in kilograms and minutes, then divide by 60. At 70 kg, 15 minutes gives" : "Multiplique o MET pelo peso em quilos e pelos minutos e divida por 60. Para 70 kg, 15 minutos correspondem a"} ${format(met * 17.5, i)} kcal. ${i ? "At the same intensity, 45 minutes gives" : "Na mesma intensidade, 45 minutos correspondem a"} ${format(met * 52.5, i)} kcal.</p>
 <p>${i ? "This estimate includes resting energy. Count only time spent at the listed intensity. Breaks, technique and fitness change the actual expenditure. This is an educational estimate, not a training prescription." : "A estimativa inclui energia de repouso. Conte apenas o tempo na intensidade indicada. Pausas, técnica e condicionamento alteram o gasto real. O cálculo é educativo e não prescreve treino."}</p>
 <p><a href="https://pacompendium.com/${group}/">Herrmann et al. · 2024 Adult Compendium · ${code}</a> · <a href="https://www.cdc.gov/physical-activity-basics/measuring/index.html">${i ? "CDC intensity thresholds" : "Faixas de intensidade do CDC"}</a></p>
 <h2>${i ? "Compare activities" : "Comparar atividades"}</h2><ul>${related.map((a) => '<li><a href="' + activityPath(a[0], i) + '">' + a[3 + i] + icon("arrow-right") + "</a></li>").join("")}</ul><a href="${training[i]}">${i ? "All exercises" : "Todos os exercícios"}</a>
 </article><script type="module" src="/exercise-table.js"></script>`;
  return { title, description, markup };
}
function exerciseTable(i) {
  const title = i ? "Exercise energy estimates" : "Gasto por exercício";
  const description = i
    ? "Compare 15 activities at the same body weight and duration. Select a code to check its published intensity."
    : "Compare 15 atividades para o mesmo peso e duração. Selecione um código para conferir a intensidade publicada.";
  const rows = activities
    .map(
      ([code, met, slug, pt, en]) =>
        `<tr data-met="${met}"><th scope="row"><a class="activity-name" href="${activityPath(code, i)}">${pictogram(code)}${i ? en : pt}</a><a href="https://pacompendium.com/${slug}/">${i ? "Source" : "Fonte"} · ${code}</a></th><td>${format(met, i)}</td><td>${format(met * 35, i)}</td></tr>`,
    )
    .join("");
  const markup = `<article class="guide"><h1>${title}</h1><p class="deck">${description}</p>
 <p>${i ? "For adults aged 20–59 outside pregnancy. These averages include resting energy. Your expenditure varies with movement, fitness and conditions." : "Para adultos de 20 a 59 anos fora da gestação. As médias incluem o gasto em repouso. O movimento, o condicionamento e o ambiente influenciam o resultado."}</p>
 ${effortForm(i)}
 <div id="activity-filter" hidden><label>${i ? "Filter by activity or reference code" : "Filtrar por atividade ou código da fonte"}<span class="search-field">${icon("search")}<input type="search" maxlength="64" aria-controls="activities"></span></label><p role="status"></p></div>
 <table id="activities" class="efforts"><caption>${i ? "Example for 70 kg and 30 minutes" : "Exemplo para 70 kg e 30 minutos"}</caption><thead><tr><th scope="col">${i ? "Activity" : "Atividade"}</th><th scope="col">MET</th><th scope="col">kcal</th></tr></thead><tbody>${rows}</tbody></table>
 <h2>${i ? "Reading this table" : "Como ler a tabela"}</h2>
 <p>${i ? "One standard metabolic equivalent (MET) is approximately 1 kcal per kilogram per hour. Multiply the listed MET by weight in kg and minutes divided by 60. For example, 3.8 × 70 × 30 ÷ 60 gives 133 kcal. Each row describes a separate activity." : "Um equivalente metabólico padrão (MET) corresponde a cerca de 1 kcal por quilo por hora. Multiplique o MET pelo peso em kg e pelos minutos divididos por 60. Por exemplo, 3,8 × 70 × 30 ÷ 60 resulta em 133 kcal. Cada linha corresponde a uma atividade independente."}</p>
 <p>${i ? "The reference covers ages 19–59. This site uses a narrower age range. Speeds are approximate. These estimates are educational and do not prescribe a workout or food intake." : "A referência cobre idades de 19 a 59 anos. O site adota um intervalo mais restrito. As velocidades são aproximadas. Estas estimativas são educativas e não prescrevem treino ou alimentação."}</p>
 <p class="citation"><a href="https://pacompendium.com/">Herrmann et al. 2024 Adult Compendium of Physical Activities</a>. Journal of Sport and Health Science, 13(1), 6–12.</p>
 </article><script type="module" src="/exercise-table.js"></script>`;
  return { markup, title, description };
}
export function renderGuides(render, foods) {
  for (const [i, locale] of tags.entries()) {
    for (const activity of activities) {
      const page = activityPage(i, activity);
      render(
        activityPath(activity[0], i),
        null,
        page.title,
        page.description,
        "WebPage",
        null,
        page.markup,
        locale,
      );
    }
    const trainingPage = exerciseTable(i);
    render(
      training[i],
      null,
      trainingPage.title,
      trainingPage.description,
      "WebPage",
      null,
      trainingPage.markup,
      locale,
    );
    if (!foods.length) continue;
    const title = i ? "Recipes for two" : "Receitas para dois";
    const description = i
      ? "Three recipes with weighed ingredients and nutrition per serving, calculated from the Brazilian TACO food table."
      : "Três receitas com ingredientes pesados e nutrientes por porção, calculados a partir da tabela brasileira TACO.";
    const links = dishes
      .map((dish) => {
        const copy = i ? dish.en : dish.pt;
        const path = roots[i] + copy.slug + "/";
        const { markup, schema } = recipe(dish, i, foods);
        render(
          path,
          null,
          copy.title,
          copy.intro,
          "Recipe",
          null,
          markup,
          locale,
          schema,
        );
        return `<li><a href="${path}">${recipeArt(dish.id)}<div class="recipe-copy"><strong>${copy.title}</strong><p>${copy.intro}</p></div><span aria-hidden="true">↗</span></a></li>`;
      })
      .join("");
    render(
      roots[i],
      null,
      title,
      description,
      "CollectionPage",
      null,
      `<section class="guide"><h1>${title}</h1><p class="deck">${description}</p><ul class="recipe-list">${links}</ul></section>`,
      locale,
    );
  }
}
