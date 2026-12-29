export const dishes = [
  {
    id: "rice",
    servings: 2,
    ingredients: [
      ["3", 240, "cooked"],
      ["561", 200, "cooked"],
      ["157", 100, "raw"],
      ["107", 20, "raw"],
      ["153", 6, "raw"],
    ],
    pt: {
      slug: "arroz-feijao-vinagrete",
      title: "Arroz e feijão com tomate e salsa",
      intro:
        "O caldo do feijão aquece o arroz. O tomate entra só no prato, para manter o contraste de temperatura e textura.",
      steps: [
        "Pese o arroz e o feijão já cozidos, sem acrescentar óleo ou sal. Mantenha os dois quentes.",
        "Lave o tomate e a salsa. Corte o tomate em cubos pequenos, mantendo as sementes e o suco.",
        "Pique a cebola e a salsa. Misture com o tomate e deixe descansar por cinco minutos.",
        "Divida o arroz e o feijão entre dois pratos. Junte a mistura de tomate e seu suco na hora de servir.",
      ],
    },
    en: {
      slug: "rice-beans-tomato-relish",
      title: "Rice and beans with fresh tomato relish",
      intro:
        "Serve warm rice and beans with a cool spoonful of tomato relish. The tomato juices dress the rice without extra oil.",
      steps: [
        "Weigh the cooked rice and beans without added salt or oil. Keep them hot.",
        "Wash the tomato and parsley. Dice the tomato and keep the seeds and juices.",
        "Finely chop the onion and parsley. Fold them into the tomato and let the relish stand for five minutes.",
        "Divide the rice and beans between two plates. Spoon the relish and its juices over each just before serving.",
      ],
    },
  },
  {
    id: "papaya",
    servings: 2,
    ingredients: [
      ["226", 240, "raw"],
      ["179", 120, "raw"],
      ["7", 40, "raw"],
    ],
    pt: {
      slug: "mamao-banana-aveia",
      title: "Mamão com creme de banana e aveia",
      intro:
        "Amasse a banana com parte do mamão para hidratar a aveia. Reserve alguns cubos de fruta para a última camada.",
      steps: [
        "Lave as frutas e retire a casca e as sementes do mamão. Pese só a parte comestível das frutas.",
        "Corte o mamão em cubos. Amasse metade deles com a banana até formar um creme.",
        "Misture os flocos de aveia ao creme e deixe hidratar por dez minutos na geladeira.",
        "Divida em duas tigelas e cubra com o restante do mamão.",
      ],
    },
    en: {
      slug: "papaya-banana-oats",
      title: "Papaya bowls with banana and oats",
      intro:
        "Mashed banana and papaya soften the oats. Set aside a few cubes of fruit for a juicy top layer.",
      steps: [
        "Wash and peel the fruit. Remove the papaya seeds before weighing the edible portions.",
        "Dice the papaya. Mash half of the cubes with the banana until creamy.",
        "Stir in the rolled oats and refrigerate for ten minutes to let them soften.",
        "Divide between two bowls and top with the remaining papaya.",
      ],
    },
  },
  {
    id: "avocado",
    servings: 2,
    ingredients: [
      ["163", 160, "raw"],
      ["157", 100, "raw"],
      ["107", 16, "raw"],
      ["153", 4, "raw"],
    ],
    pt: {
      slug: "abacate-tomate-salsa",
      title: "Abacate amassado com tomate e salsa",
      intro:
        "Amasse só uma parte do abacate. Os pedaços que ficam inteiros dão textura ao acompanhamento.",
      steps: [
        "Lave o abacate, o tomate e a salsa. Retire o caroço e a casca do abacate antes de pesar.",
        "Amasse metade da polpa com um garfo e corte o restante em cubos.",
        "Pique o tomate com as sementes, a cebola e a salsa. Misture com o abacate amassado.",
        "Incorpore os cubos sem esmagar e sirva logo em duas porções.",
      ],
    },
    en: {
      slug: "chunky-avocado-tomato",
      title: "Chunky avocado with tomato and parsley",
      intro:
        "Mash half the avocado to bind this simple side dish. Fold in the remaining cubes at the end for texture.",
      steps: [
        "Wash the avocado, tomato and parsley. Remove the pit and skin before weighing the avocado.",
        "Mash half the flesh with a fork. Dice the other half.",
        "Chop the tomato with its seeds, the onion and the parsley. Stir them into the mashed avocado.",
        "Gently fold in the cubes and serve immediately in two equal portions.",
      ],
    },
  },
];

export const activities = [
  [
    "17152",
    2.8,
    "walking",
    "Caminhada leve no plano, piso firme (3,2–3,9 km/h)",
    "Easy level walk on firm ground (2.0–2.4 mph)",
  ],
  [
    "17190",
    3.8,
    "walking",
    "Caminhada moderada no plano, piso firme (4,5–5,5 km/h)",
    "Moderate level walk on firm ground (2.8–3.4 mph)",
  ],
  [
    "17200",
    4.8,
    "walking",
    "Caminhada rápida no plano, piso firme (5,6–6,3 km/h)",
    "Brisk level walk on firm ground (3.5–3.9 mph)",
  ],
  [
    "12020",
    7.5,
    "running",
    "Trote em ritmo escolhido pela pessoa",
    "Jogging at a self-selected pace",
  ],
  ["12030", 8.5, "running", "Corrida a 8,0–8,4 km/h", "Running at 5.0–5.2 mph"],
  [
    "01010",
    4,
    "bicycling",
    "Pedalada de lazer abaixo de 16,1 km/h",
    "Leisure cycling below 10 mph",
  ],
  [
    "01016",
    7,
    "bicycling",
    "Pedalada em ritmo moderado escolhido pela pessoa",
    "Cycling at a self-selected moderate pace",
  ],
  [
    "02054",
    3.5,
    "conditioning-exercise",
    "Musculação com cargas variadas, 8 a 15 repetições por exercício",
    "Weight training with varied loads, 8 to 15 repetitions per exercise",
  ],
  [
    "02103",
    1.8,
    "conditioning-exercise",
    "Pilates tradicional no solo",
    "Traditional mat Pilates",
  ],
  [
    "03040",
    3,
    "dancing",
    "Dança de salão em ritmo lento",
    "Slow ballroom dancing",
  ],
  [
    "03030",
    5.5,
    "dancing",
    "Dança de salão em ritmo rápido",
    "Fast ballroom dancing",
  ],
  [
    "18240",
    5.8,
    "water-activities",
    "Nado livre recreativo em ritmo lento",
    "Slow recreational freestyle laps",
  ],
  [
    "18230",
    9.8,
    "water-activities",
    "Nado livre rápido com esforço vigoroso",
    "Fast freestyle laps with vigorous effort",
  ],
  [
    "18255",
    4.8,
    "water-activities",
    "Nado de costas recreativo",
    "Recreational backstroke",
  ],
  [
    "18355",
    5.5,
    "water-activities",
    "Hidroginástica geral",
    "General water aerobics",
  ],
];
