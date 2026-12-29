const referenceRoot =
  "https://www.canada.ca/en/health-canada/services/food-nutrition/healthy-eating/dietary-reference-intakes/tables/";
const energySource = [
  "Health Canada · necessidade energética",
  referenceRoot + "equations-estimate-energy-requirement.html",
];
const basalSource = [
  "FAO, OMS e UNU · tabelas 5.2 e 5.3",
  "https://www.fao.org/4/y5686e/y5686e07.htm",
];
const factors = [
  "21 CFR 101.9 · energia por grama",
  "https://www.law.cornell.edu/cfr/text/21/101.9",
];
const distribution = [
  "Health Canada · distribuição de nutrientes",
  referenceRoot + "reference-values-macronutrients.html",
];
const conversion = [
  "NIST · conversão de unidades",
  "https://www.nist.gov/pml/special-publication-811/nist-guide-si-appendix-b-conversion-factors",
];
const population = {
  name: "population",
  label: "Gestação ou amamentação?",
  options: [
    ["adult", "Não"],
    ["other", "Sim"],
  ],
};
const age = {
  name: "age",
  label: "Idade em anos completos",
  type: "number",
  min: 19,
  max: 120,
  step: 1,
};
const sex = {
  name: "sex",
  label: "Sexo usado na equação",
  options: [
    ["female", "Feminino"],
    ["male", "Masculino"],
  ],
};
const units = {
  name: "units",
  label: "Unidades",
  options: [
    ["metric", "kg e cm"],
    ["imperial", "lb e pol"],
  ],
  initial: "metric",
};
const weight = {
  name: "weight",
  label: "Peso (kg)",
  imperial: "Peso (lb)",
  type: "number",
};
const height = {
  name: "height",
  label: "Altura (cm)",
  imperial: "Altura (pol)",
  type: "number",
};
const level = {
  name: "level",
  label: "Fator de atividade (1,40 a 2,40)",
  type: "number",
  min: 1.4,
  max: 2.4,
  step: 0.01,
};
const energy = {
  name: "energy",
  label: "Energia diária (kcal)",
  type: "number",
  min: 1,
  max: 99999,
};
const labels = {
  inactive: "Inativo",
  low: "Pouco ativo",
  active: "Ativo",
  very: "Muito ativo",
  hour: "Média por hora",
  basal: "Metabolismo basal",
  additional: "Demais gastos",
  carbohydrate: "Carboidratos",
  protein: "Proteínas",
  fat: "Gorduras",
  lower: "Limite inferior",
  upper: "Limite superior",
  selected: "Parcela escolhida",
};
const activity = {
  name: "activity",
  label: "Atividade habitual",
  options: ["inactive", "low", "active", "very"].map((key) => [
    key,
    labels[key],
  ]),
};
const shares = [
  ["carbohydrate", 45, 65],
  ["protein", 10, 35],
  ["fat", 20, 35],
].map(([name, min, max]) => ({
  name,
  label: labels[name] + " (" + min + " a " + max + "%)",
  type: "number",
  min,
  max,
  step: 0.01,
}));
const errors = {
  population:
    "Estas equações não cobrem gestação ou amamentação. Procure avaliação individual.",
  age: "Esta ferramenta aceita idades de 19 a 120 anos.",
  invalid: "Confira os valores, as unidades e as opções selecionadas.",
  weight: "Confira as unidades. O peso aceito corresponde a 20 a 500 kg.",
  height: "Confira as unidades. A altura aceita corresponde a 100 a 250 cm.",
  percentage: "Use os intervalos percentuais indicados nos campos.",
  sum: "Os três percentuais precisam somar 100%.",
  level: "Informe um fator entre 1,40 e 2,40.",
};
const basalMethod =
  "A equação de Schofield multiplica o peso em quilos por um coeficiente e soma uma constante. O sexo e a faixa de idade (19 a 29, 30 a 59 ou 60 anos ou mais) definem os dois números.";
const nutritionalMethod =
  "Multiplique a energia diária pelo percentual dividido por 100. Para converter essa parcela em gramas, divida por 4 para carboidratos e proteínas ou por 9 para gorduras. Os fatores são aproximados e podem variar com fibras e outros componentes.";
const scope =
  "Estimativa educativa para adultos saudáveis a partir de 19 anos, fora da gestação e da amamentação. Não substitui orientação profissional.";
const physical = [sex, units, weight];
export const nutritionPages = [
  {
    id: "bmr",
    slug: "metabolismo-basal",
    group: 0,
    index: 3,
    title: "Metabolismo basal",
    description:
      "Estime a energia que o corpo usa em repouso para manter funções como respirar e fazer o sangue circular.",
    fields: physical,
    paragraphs: [
      basalMethod,
      "O valor representa 24 horas em condições basais. A média horária divide esse total por 24. Ela não mede o gasto de uma hora de treino.",
      "O resultado não é uma meta de ingestão. A composição corporal e as diferenças entre populações afetam a precisão.",
    ],
    sources: [basalSource, conversion],
  },
  {
    id: "tdee",
    slug: "gasto-energetico-diario",
    group: 2,
    index: 4,
    title: "Gasto energético diário",
    description:
      "Combine o metabolismo basal com o movimento da sua rotina para estimar o gasto de um dia inteiro.",
    fields: [...physical, level],
    paragraphs: [
      "Considere o último mês. Para uma rotina leve ou sedentária, a FAO descreve fatores de 1,40 a 1,69. Para atividade moderada, de 1,70 a 1,99. Para atividade vigorosa, de 2,00 a 2,40.",
      basalMethod,
      "Multiplicamos o gasto basal pelo fator escolhido. A diferença inclui movimento e digestão. Somar novamente as calorias de um treino habitual contaria parte do gasto duas vezes.",
    ],
    sources: [basalSource, conversion],
  },
  {
    id: "calorie",
    slug: "calorias-diarias",
    group: 0,
    index: 1,
    title: "Calorias diárias",
    description:
      "Estime a energia diária de manutenção e compare quatro níveis de atividade física.",
    fields: [...physical, height, activity],
    paragraphs: [
      "Considere deslocamentos, trabalho e exercício. As categorias usam a razão entre gasto total e basal. Inativo vai de 1 a menos de 1,53. Pouco ativo vai de 1,53 a menos de 1,68. Ativo vai de 1,68 a menos de 1,85. Muito ativo vai de 1,85 a menos de 2,50.",
      "As equações de manutenção do Health Canada somam uma constante e parcelas de idade, altura em centímetros e peso em quilos. Cada perfil de sexo e atividade usa seus próprios coeficientes.",
      "Com peso estável, a ingestão média tende a acompanhar o gasto. A diferença entre os cenários é uma estimativa populacional. Não use o resultado como prescrição de déficit calórico.",
    ],
    sources: [energySource, conversion],
  },
  {
    id: "macro",
    slug: "macronutrientes",
    group: 2,
    index: 0,
    title: "Macronutrientes",
    description:
      "Distribua a energia de um dia entre carboidratos, proteínas e gorduras e confira as quantidades em gramas.",
    fields: [energy, ...shares],
    paragraphs: [
      "Escolha percentuais que somem 100%. Por exemplo, 50% de carboidratos, 20% de proteínas e 30% de gorduras formam uma divisão possível. A distribuição adequada depende do contexto individual.",
      nutritionalMethod,
    ],
    sources: [distribution, factors],
  },
  ...[
    [
      "carbohydrate",
      "carboidratos",
      1,
      0,
      "Veja quantos gramas de carboidratos correspondem à parcela de energia que você escolher.",
      "A faixa de referência para adultos vai de 45% a 65% da energia. A quantidade calculada não diferencia açúcares, amidos e fibras.",
    ],
    [
      "protein",
      "proteinas",
      2,
      1,
      "Converta o percentual de energia das proteínas em gramas por dia.",
      "A faixa de 10% a 35% considera a energia total. Esse cálculo não avalia a necessidade por quilo de peso, a função renal ou objetivos esportivos.",
    ],
    [
      "fat",
      "gorduras",
      3,
      2,
      "Compare a quantidade diária de gordura em gramas com os limites da faixa de referência.",
      "Gorduras totais representam de 20% a 35% da energia na faixa de referência. O resultado não determina a divisão entre gorduras saturadas e insaturadas.",
    ],
  ].map(([id, slug, index, share, description, detail]) => ({
    id,
    slug,
    group: 2,
    index,
    title: labels[id],
    description,
    fields: [energy, shares[share]],
    paragraphs: [detail, nutritionalMethod],
    sources: [distribution, factors],
  })),
].map((page) => ({
  ...page,
  fields: [population, age, ...page.fields],
  scope,
  labels,
  errors,
}));
