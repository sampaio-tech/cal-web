const guide = [
  "Ministério da Saúde · Guia de vigilância alimentar e nutricional, quadros 6 e 9",
  "https://bvsms.saude.gov.br/bvs/publicacoes/guia_organizacao_vigilancia_alimentar_nutricional.pdf#page=21",
];
const prenatal = [
  "Ministério da Saúde · Atenção ao pré-natal de baixo risco, seção 5.6",
  "https://bvsms.saude.gov.br/bvs/publicacoes/cadernos_atencao_basica_32_prenatal.pdf#page=73",
];
const dating = [
  "Mahendru e colaboradores · Comparação dos métodos de datação da gestação",
  "https://pmc.ncbi.nlm.nih.gov/articles/PMC5018029/",
];
const pregnancy = [
  "Ministério da Saúde · Caderneta Brasileira das Gestantes, uso das curvas",
  "https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z/s/saude-da-mulher/publicacoes/caderneta-brasileira-das-gestantes.pdf#page=88",
];
const fertilization = [
  "EduCAPES · Reprodução humana, duração da gestação",
  "https://educapes.capes.gov.br/bitstream/capes/203623/2/Rep_Hum_LIVRO_WEB.pdf#page=191",
];
const calendar = [
  "ASRM · Parecer sobre fertilidade natural, método do calendário",
  "https://www.asrm.org/practice-guidance/practice-committee-documents/optimizing-natural-fertility-a-committee-opinion-2021/",
];
const periods = [
  "Office on Women’s Health · Contagem do ciclo menstrual",
  "https://www.womenshealth.gov/menstrual-cycle/your-menstrual-cycle",
];
const study = [
  "Wilcox, Weinberg e Baird · Relação entre ovulação e concepção",
  "https://pubmed.ncbi.nlm.nih.gov/7477165/",
];
const lastPeriod = {
  name: "lastPeriod",
  label: "Primeiro dia da última menstruação",
  type: "date",
};
const options = [
  ["yes", "Sim"],
  ["no", "Não"],
];
const cycleFields = [
  lastPeriod,
  {
    name: "cycleDays",
    label: "Duração habitual do ciclo em dias",
    type: "number",
    min: 24,
    max: 38,
    step: 1,
  },
  { name: "regular", label: "Seus ciclos são regulares?", options },
];
const prenatalLimit =
  "A conta pressupõe uma data conhecida e ciclos regulares de 28 dias. Se houver dúvida, ciclos diferentes ou reprodução assistida, use a datação da equipe de pré-natal. A ultrassonografia pode alterar a estimativa.";
const cycleLimit =
  "Exemplo para pessoas adultas com ciclos espontâneos e regulares de 24 a 38 dias. Mesmo assim, as datas podem variar. Não use este calendário para evitar gravidez ou identificar dias seguros.";
const disclaimer =
  "Estimativa educativa. Para interpretar seu caso, converse com um profissional de saúde.";

export const clinicalTools = [
  {
    id: "gestationalAge",
    slug: "idade-gestacional",
    title: "Idade gestacional",
    description:
      "Conte as semanas completas e os dias restantes desde o início da última menstruação.",
    fields: [
      lastPeriod,
      { name: "asOf", label: "Data de referência", type: "date" },
    ],
    paragraphs: [
      "O primeiro dia da última menstruação marca zero semanas e zero dias. Dividimos os dias decorridos por sete. Por exemplo, 45 dias correspondem a seis semanas e três dias.",
      "Essa contagem começa antes da fecundação e não confirma gravidez. O exemplo vai até 42 semanas e zero dias.",
      prenatalLimit,
    ],
    sources: [guide, dating],
  },
  {
    id: "gestationalWeightGain",
    slug: "ganho-de-peso-na-gestacao",
    title: "Ganho de peso na gestação",
    description:
      "Consulte a faixa brasileira de ganho acumulado até a 40ª semana para uma gestação de um bebê.",
    fields: [
      {
        name: "prePregnancyKg",
        label: "Peso antes da gravidez em kg",
        type: "number",
        min: 20,
        max: 500,
        step: 0.01,
      },
      {
        name: "heightCm",
        label: "Altura em cm",
        type: "number",
        min: 80,
        max: 250,
        step: 0.1,
      },
      { name: "adult", label: "A gestante é adulta?", options },
      { name: "singleton", label: "A gestação é de um único bebê?", options },
    ],
    paragraphs: [
      "Usamos o peso anterior à gravidez dividido pelo quadrado da altura em metros. O IMC obtido indica qual faixa consultar no quadro 9 do Ministério da Saúde.",
      "A faixa representa a variação total de peso até 40 semanas. O ganho pode mudar de ritmo ao longo da gestação. Evite repartir o valor por semana ou ajustar a alimentação por conta própria.",
      "A tabela tem uso limitado a gestantes adultas com um único bebê. A equipe de pré-natal acompanha a curva individual e as condições de saúde.",
    ],
    sources: [guide, pregnancy],
  },
  {
    id: "conceptionInPregnancy",
    slug: "concepcao-na-gestacao",
    title: "Concepção na gestação",
    description:
      "Veja uma referência aproximada de fecundação a partir da data provável do parto.",
    fields: [
      {
        name: "dueDate",
        label: "Data provável do parto informada no pré-natal",
        type: "date",
      },
    ],
    paragraphs: [
      "Voltamos 266 dias, ou 38 semanas, a partir da previsão de parto. Use a previsão do pré-natal, mesmo que o nascimento já tenha acontecido em outra data.",
      "A data real pode diferir. A conta não identifica uma relação sexual, não estabelece paternidade e não se aplica à datação de reprodução assistida.",
    ],
    sources: [fertilization, dating],
  },
  {
    id: "dueDate",
    slug: "data-provavel-do-parto",
    title: "Data provável do parto",
    description:
      "Veja em qual data se completam 40 semanas desde o início da última menstruação.",
    fields: [lastPeriod],
    paragraphs: [
      "Somamos 280 dias corridos ao primeiro dia da última menstruação. O nascimento pode acontecer antes ou depois da data estimada. Use a previsão confirmada no pré-natal para organizar o acompanhamento.",
      prenatalLimit,
    ],
    sources: [prenatal, dating],
  },
  {
    id: "ovulation",
    slug: "ovulacao",
    title: "Ovulação estimada",
    description:
      "Veja em que dia do ciclo o método do calendário situa a ovulação.",
    fields: cycleFields,
    paragraphs: [
      "O dia em que começa a menstruação é o dia 1. O método subtrai 14 da duração habitual do ciclo. Em um ciclo de 30 dias, a referência é o 16º dia.",
      "O calendário não detecta se houve ovulação. A duração da fase após a ovulação varia entre pessoas e entre ciclos.",
      cycleLimit,
    ],
    sources: [calendar, periods],
  },
  {
    id: "conceptionWindow",
    slug: "janela-fertil",
    title: "Janela fértil estimada",
    description:
      "Explore os seis dias que o modelo associa à possibilidade de concepção.",
    fields: cycleFields,
    paragraphs: [
      "A janela inclui os cinco dias anteriores à ovulação estimada e o próprio dia. Em um ciclo de 28 dias, o calendário marca do 9º ao 14º dia, inclusive.",
      "A ovulação pode mudar de data. A janela real pode começar antes ou terminar depois da estimativa. O intervalo não mede sua chance individual de engravidar.",
      cycleLimit,
    ],
    sources: [calendar, study, periods],
  },
  {
    id: "menstrualCycle",
    slug: "ciclo-menstrual",
    title: "Próxima menstruação",
    description:
      "Estime o início da próxima menstruação com base na duração habitual do ciclo.",
    fields: cycleFields,
    paragraphs: [
      "Conte os dias entre os inícios de duas menstruações consecutivas. Esse intervalo é a duração do ciclo. Se uma começa em 1º de março e a outra em 29 de março, o ciclo durou 28 dias.",
      "Somamos esse intervalo à data informada para projetar um único início. A conta não prevê a duração do sangramento nem confirma ou descarta gravidez.",
      cycleLimit,
    ],
    sources: [periods],
  },
].map((tool, index) => ({
  ...tool,
  group: 1,
  index,
  paragraphs: [...tool.paragraphs, disclaimer],
}));

export const clinicalContent = Object.fromEntries(
  clinicalTools.map((tool) => [tool.id, tool]),
);
