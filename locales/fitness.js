const units = {
  name: "units",
  label: "Unidades",
  initial: "metric",
  options: [
    ["metric", "Métricas"],
    ["imperial", "Imperiais"],
  ],
};
const number = (name, label, min, max, step = 0.01, imperial) => ({
  name,
  label,
  min,
  max,
  step,
  imperial,
  type: "number",
});
const age = number("age", "Idade em anos completos", 20, 120, 1);
const population = {
  name: "population",
  label: "Contexto da estimativa",
  options: [
    ["adult", "Adulto fora da gestação"],
    ["other", "Outra situação"],
  ],
};
const height = number(
  "height",
  "Altura (cm)",
  1,
  250,
  0.01,
  "Altura total (polegadas)",
);
const weight = number(
  "weight",
  "Peso corporal (kg)",
  0.1,
  1200,
  0.01,
  "Peso corporal (lb)",
);
const sex = {
  name: "sex",
  label: "Sexo na equação original",
  options: [
    ["female", "Feminino"],
    ["male", "Masculino"],
  ],
};
const source = [
  "Deurenberg, Weststrate e Seidell · equação para adultos",
  "https://pubmed.ncbi.nlm.nih.gov/2043597/",
];
const cdc = [
  "CDC · categorias de IMC na idade adulta",
  "https://www.cdc.gov/bmi/adult-calculator/bmi-categories.html",
];
const composition =
  "O estudo estimou a porcentagem de gordura multiplicando o IMC por 1,2 e somando 0,23 por ano de idade. Subtraem-se 5,4 pontos para ambos os sexos e mais 10,8 no modelo masculino. O erro padrão relatado foi de 4,1 pontos percentuais.";
const limits =
  "A partir de 20 anos e até 83, com IMC de 13,9 a 40,9. São limites de uso da ferramenta baseados na amostra, sem garantia de precisão individual. A equação pode superestimar gordura em pessoas com obesidade.";
const labels = {
  start: "Início da faixa moderada · 50%",
  middle: "Transição para vigorosa · 70%",
  end: "Extremo da faixa vigorosa · 85%",
  observed: "Carga usada",
  maximum: "Estimativa para uma repetição",
  rest: "Parcela de repouso",
  extra: "Parcela acima do repouso",
  low: "IMC 18,5",
  reference: "IMC escolhido",
  high: "IMC 25 · limite aberto",
  fat: "Gordura",
  lean: "Massa livre de gordura",
};
const errors = {
  invalid: "Confira as unidades e os limites descritos no método.",
  population:
    "Esta estimativa se limita a adultos a partir de 20 anos fora da gestação.",
  sample: "Idade, IMC ou resultado fora dos limites deste modelo.",
  activityAge:
    "O compêndio de adultos cobre até 59 anos. Esta página usa a faixa de 20 a 59 anos.",
};
const warning =
  "Estimativa educativa para adultos a partir de 20 anos, fora da gestação. Não define metas de saúde nem substitui uma avaliação individual.";
const compositionFields = [units, height, weight, sex];
const heightScope =
  "Use altura entre 100 e 250 cm ou equivalente em polegadas. Os limites de entrada são operacionais. O IMC não separa osso, músculo e gordura.";
function page(
  index,
  id,
  slug,
  title,
  description,
  fields,
  paragraphs,
  sources,
) {
  return {
    group: 0,
    index,
    id,
    slug,
    title,
    description,
    fields: [population, age, ...fields],
    paragraphs,
    sources,
    scope: warning,
    labels,
    errors,
  };
}
export const fitnessPages = [
  page(
    2,
    "fatPercentage",
    "gordura-corporal",
    "Gordura corporal",
    "Veja a proporção estimada de gordura e sua contribuição para o peso total.",
    compositionFields,
    [
      composition,
      "A conta parte do peso em quilos dividido pela altura em metros ao quadrado. Pessoas com o mesmo IMC podem ter composições corporais bem diferentes.",
      limits,
    ],
    [source, cdc],
  ),
  page(
    4,
    "referenceWeight",
    "peso-ideal",
    "Peso de referência por IMC",
    "Explore o que um IMC escolhido representa para a sua altura.",
    [
      units,
      height,
      number("target", "IMC de referência (18,5 a 24,99)", 18.5, 24.99),
    ],
    [
      "Não existe um único peso ideal para todas as pessoas de mesma altura. Escolha um IMC de referência entre 18,5 e 24,99 para comparar com os limites da categoria adulta.",
      "Multiplicamos o índice informado pela altura em metros ao quadrado. Uma altura de 1,70 m e índice 22 correspondem a 63,58 kg. O exemplo não é uma recomendação.",
      heightScope,
    ],
    [
      cdc,
      [
        "Peterson e colaboradores · peso de referência e IMC",
        "https://pmc.ncbi.nlm.nih.gov/articles/PMC4841935/",
      ],
    ],
  ),
  page(
    6,
    "leanMass",
    "massa-magra",
    "Massa livre de gordura",
    "Entenda quanto do peso fica fora da parcela estimada de gordura corporal.",
    compositionFields,
    [
      "Subtraímos do peso a massa de gordura prevista. Com 80 kg e uma fração hipotética de 25%, o restante seria 60 kg. Não interprete esse valor como quantidade de músculo.",
      composition,
      limits,
    ],
    [source],
  ),
  page(
    7,
    "weightRange",
    "faixa-de-peso",
    "Faixa de peso pelo IMC",
    "Converta os dois limites da faixa de IMC adulto para a sua altura.",
    [units, height],
    [
      "O CDC classifica como peso saudável a faixa que começa no IMC 18,5 e termina antes de 25. A triagem não estabelece por si só o estado de saúde.",
      "Multiplicamos cada limite pela altura em metros ao quadrado. Para 2 m, o intervalo começa em 74 kg e não inclui 100 kg.",
      heightScope,
    ],
    [cdc],
  ),
  page(
    8,
    "activity",
    "gasto-por-atividade",
    "Gasto por atividade",
    "Compare o gasto estimado de uma atividade com o repouso pelo mesmo período.",
    [
      units,
      weight,
      number("minutes", "Duração em minutos", 1, 1440),
      number("met", "Intensidade em MET", 1, 30),
    ],
    [
      "Consulte o Compêndio e escolha o valor MET para o movimento e ritmo que você realizou. Um MET padrão representa aproximadamente uma quilocaloria por quilo por hora.",
      "Multiplicamos o MET pelo peso em quilos e pelo tempo em horas. A parte adicional usa o mesmo cálculo descontando um MET. Somar o gasto bruto a um total diário que já inclui repouso pode duplicar essa parcela.",
      "Para adultos de 20 a 59 anos. Limites de entrada de 20 a 500 kg, 1 a 1.440 minutos e 1 a 30 MET. O metabolismo em repouso e a eficiência do movimento variam.",
    ],
    [
      ["Compêndio de Atividades Físicas · MET", "https://pacompendium.com/"],
      [
        "Compêndio · diferenças individuais",
        "https://pacompendium.com/corrected-mets/",
      ],
    ],
  ),
  page(
    9,
    "singleLift",
    "uma-repeticao",
    "Carga máxima estimada para uma repetição",
    "Compare a carga de uma série já realizada com uma estimativa para uma repetição.",
    [
      units,
      number(
        "weight",
        "Carga levantada (kg)",
        0.1,
        1600,
        0.01,
        "Carga levantada (lb)",
      ),
      number("repetitions", "Repetições completas", 1, 10, 1),
    ],
    [
      "Use o registro de uma série de uma a dez repetições próximas do limite técnico, no mesmo exercício. A fórmula de Brzycki divide a carga por 1,0278 menos 0,0278 vezes o número de repetições.",
      "Para uma repetição o resultado é a própria carga. A ferramenta aceita de 0,1 a 700 kg ou equivalente. Fadiga, amplitude e técnica alteram a relação. Não tente levantar a estimativa para confirmar o cálculo.",
    ],
    [
      [
        "Royal College of Physicians · fórmula de Brzycki",
        "https://www.rcplondon.ac.uk/media/j1llw4ul/pr_faqs_v51_aug_2025.pdf#page=18",
      ],
      [
        "Estudo de resistência muscular e força máxima",
        "https://pubmed.ncbi.nlm.nih.gov/19168930/",
      ],
    ],
  ),
  page(
    10,
    "heartRate",
    "frequencia-cardiaca-alvo",
    "Frequência cardíaca alvo",
    "Explore faixas indicativas de esforço a partir da frequência cardíaca máxima prevista.",
    [],
    [
      "O modelo de Tanaka para adultos saudáveis estima o máximo em batimentos por minuto subtraindo 0,7 vezes a idade de 208. O resultado principal é a máxima prevista.",
      "Aplicamos os percentuais da American Heart Association à previsão de Tanaka. A faixa moderada usa aproximadamente 50% a 70% do máximo e a vigorosa, 70% a 85%. A tabela da associação usa outra aproximação para o máximo.",
      "Medicamentos e condições cardíacas podem alterar a resposta ao exercício. Não use a faixa para ajustar tratamento nem como autorização para esforço intenso.",
    ],
    [
      [
        "Tanaka e colaboradores · frequência máxima",
        "https://pubmed.ncbi.nlm.nih.gov/11153730/",
      ],
      [
        "American Heart Association · faixas de intensidade",
        "https://www.heart.org/en/healthy-living/exercise-and-physical-activity/fitness-basics/target-heart-rates/",
      ],
    ],
  ),
];
