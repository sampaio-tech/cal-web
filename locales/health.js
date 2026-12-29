const labels = {
  serum: "Creatinina sérica",
  micromoles: "Creatinina em quantidade de matéria",
  waist: "Cintura",
  hip: "Quadril",
  height: "Altura",
  weight: "Peso",
  perLiter: "Miligramas por litro",
  gramsPerLiter: "Gramas por litro",
  gramsPerDeciliter: "Gramas por decilitro",
};
const errors = {
  invalid: "Confira os dados e as unidades escolhidas.",
  population:
    "A estimativa exige função renal estável, fora da gestação e sem diálise.",
  assay:
    "Confirme com o laboratório se a creatinina sérica é rastreável ao padrão IDMS.",
  age: "Informe a idade em anos completos, de 18 a 120.",
  creatinine:
    "Confira a unidade. O conversor aceita o equivalente a 0,1 até 30 mg/dL.",
  tape: "Confira as unidades. Cada medida deve corresponder a 20 até 300 cm.",
  height: "Confira as unidades. A altura aceita corresponde a 100 até 250 cm.",
  weight: "Confira as unidades. O peso aceito corresponde a 20 até 500 kg.",
  sample: "Use apenas uma medição de etanol em sangue total.",
  concentration:
    "Confira a unidade. A ferramenta aceita o equivalente a 0 até 1.000 mg/dL, em incrementos de 0,01 mg/dL.",
};
const units = (metric, imperial) => ({
  name: "units",
  label: "Unidades",
  initial: "metric",
  options: [
    ["metric", metric],
    ["imperial", imperial],
  ],
});
const number = (name, label, imperial) => ({
  name,
  label,
  imperial,
  type: "number",
});
const measures = [
  "NIST · conversão de medidas",
  "https://www.nist.gov/system/files/documents/2019/12/17/2020-NIST-HB130-Final.pdf#page=104",
];
export const healthPages = [
  {
    id: "egfr",
    index: 5,
    slug: "filtracao-glomerular",
    title: "Taxa de filtração glomerular estimada",
    description:
      "Estime a filtração renal pela equação CKD-EPI de 2021 com a creatinina sérica do laudo.",
    fields: [
      {
        name: "population",
        label: "Função renal estável, sem gestação e sem diálise?",
        options: [
          ["stable", "Sim"],
          ["other", "Não ou não sei"],
        ],
      },
      {
        name: "assay",
        label:
          "O laboratório confirmou que a creatinina sérica é rastreável ao padrão IDMS?",
        options: [
          ["idms", "Sim"],
          ["unknown", "Não ou não sei"],
        ],
      },
      {
        ...number("age", "Idade em anos completos"),
        min: 18,
        max: 120,
        step: 1,
      },
      {
        name: "sex",
        label: "Sexo usado pela equação",
        options: [
          ["female", "Feminino"],
          ["male", "Masculino"],
        ],
      },
      {
        name: "creatinineUnit",
        label: "Unidade do laudo",
        options: [
          ["mgdl", "mg/dL"],
          ["umol", "µmol/L"],
        ],
      },
      number("creatinine", "Creatinina sérica na unidade escolhida"),
    ],
    paragraphs: [
      "Se o laudo usa µmol/L, dividimos a creatinina por 88,4 para obter mg/dL. IDMS é o padrão de referência de espectrometria de massa por diluição isotópica.",
      "A equação combina idade, sexo e creatinina, sem fator de raça. O resultado é ajustado para uma superfície corporal de 1,73 m². A massa muscular e a alimentação podem alterar a creatinina e reduzir a precisão da estimativa.",
      "Uma medida isolada não confirma doença renal. A equipe de saúde interpreta a evolução dos resultados junto com os demais exames.",
    ],
    scope:
      "Exemplo educativo para adultos a partir de 18 anos com função renal estável, fora da gestação e sem diálise. Não use para ajustar medicamentos.",
    sources: [
      [
        "Inker e colaboradores · equações de 2021",
        "https://pubmed.ncbi.nlm.nih.gov/34554658/",
      ],
      [
        "NIDDK · equação e conversão, tabela 1",
        "https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/glomerular-filtration-rate-equations/adults",
      ],
      [
        "NIDDK · limites da creatinina",
        "https://www.niddk.nih.gov/research-funding/research-programs/kidney-clinical-research-epidemiology/laboratory/factors-affecting-egfr-accuracy/clinical-measurements",
      ],
    ],
  },
  {
    id: "bodyType",
    index: 6,
    slug: "tipo-corporal",
    title: "Tipo corporal e proporções",
    description:
      "Compare as medidas de cintura e quadril e veja quanto uma representa da outra.",
    fields: [
      units("Centímetros", "Polegadas"),
      number("waist", "Cintura (cm)", "Cintura (pol)"),
      number("hip", "Quadril (cm)", "Quadril (pol)"),
    ],
    paragraphs: [
      "Com a fita horizontal e sem comprimir a pele, meça a cintura a meio caminho entre a última costela palpável e o topo do osso do quadril. Meça o quadril na maior circunferência das nádegas.",
      "Dividimos a cintura pelo quadril e multiplicamos por 100. Com cintura de 80 cm e quadril de 100 cm, a primeira medida corresponde a 80% da segunda. Acima de 100%, a cintura tem maior circunferência.",
      "As barras comparam os dois comprimentos em centímetros. A barra mais longa corresponde à maior medida informada.",
    ],
    scope:
      "Comparação geométrica para adultos fora da gestação. Duas medidas não determinam formato corporal, somatotipo, percentual de gordura ou estado de saúde.",
    sources: [
      [
        "OMS · protocolo STEPS de medidas físicas",
        "https://www.who.int/docs/default-source/ncds/ncd-surveillance/steps/steps-manual.pdf#page=193",
      ],
      measures,
    ],
  },
  {
    id: "bsa",
    index: 7,
    slug: "superficie-corporal",
    title: "Área de superfície corporal",
    description:
      "Estime em metros quadrados a área externa do corpo pela fórmula de Mosteller.",
    fields: [
      units("Quilos e centímetros", "Libras e polegadas"),
      number("height", "Altura (cm)", "Altura (pol)"),
      number("weight", "Peso (kg)", "Peso (lb)"),
    ],
    paragraphs: [
      "Multiplicamos a altura em centímetros pelo peso em quilos, dividimos o produto por 3.600 e extraímos a raiz quadrada. Uma pessoa com 180 cm e 80 kg tem área estimada de 2 m².",
      "A fórmula aproxima uma área a partir de duas medidas. Pessoas com a mesma altura e o mesmo peso podem ter superfícies diferentes. Outras fórmulas também podem produzir valores distintos.",
    ],
    scope:
      "Estimativa educativa para adultos. Não use o resultado para decidir doses de medicamentos ou tratamentos.",
    sources: [
      [
        "Mosteller · fórmula original de 1987",
        "https://pubmed.ncbi.nlm.nih.gov/3657876/",
      ],
      [
        "Comparação de fórmulas · tabela 4",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC10054496/",
      ],
      measures,
    ],
  },
  {
    id: "bac",
    index: 8,
    slug: "alcool-no-sangue",
    title: "Concentração de álcool no sangue",
    description:
      "Converta a unidade de uma concentração de etanol já medida em sangue total.",
    fields: [
      {
        name: "sample",
        label: "Material indicado no laudo",
        options: [
          ["whole", "Sangue total"],
          ["other", "Outro material ou não sei"],
        ],
      },
      {
        name: "concentrationUnit",
        label: "Unidade indicada no laudo",
        options: [
          ["mgdl", "mg/dL"],
          ["mgl", "mg/L"],
          ["gdl", "g/dL"],
          ["gl", "g/L"],
        ],
      },
      {
        ...number("concentration", "Concentração medida na unidade escolhida"),
        min: 0,
      },
    ],
    paragraphs: [
      "Um litro tem dez decilitros e um grama tem mil miligramas. Para passar de g/L a mg/dL, multiplique o número por 100. As linhas mostram a mesma medição em unidades diferentes.",
      "Use apenas valores numéricos de sangue total. Resultados de ar expirado, plasma ou soro não são intercambiáveis. Se o laudo indicar um valor abaixo do limite de detecção, preserve essa informação em vez de preencher zero.",
    ],
    scope:
      "Conversão educativa de unidades. O resultado não estima o efeito de bebidas, a concentração em outro horário ou a capacidade de dirigir.",
    sources: [
      [
        "NIST · prefixos do Sistema Internacional",
        "https://www.nist.gov/pml/special-publication-330/sp-330-section-3",
      ],
      [
        "OSAC · distinção entre amostras, seção 5.1",
        "https://www.nist.gov/system/files/documents/2022/05/02/OSAC%202020-S-0003_Guidelines%20for%20Performing%20Alcohol%20Calculations%20in%20Forensic%20Tox_REGISTRY%20VERSION.pdf#page=8",
      ],
    ],
  },
].map((page) => ({ ...page, group: 2, labels, errors }));
