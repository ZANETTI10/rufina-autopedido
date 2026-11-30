// Carta de La Rufina para el PROTOTIPO.
// Fuente: carta pública en menupp.co (nov-2026). En producción los ítems, precios,
// modificadores y adiciones se leen de Siesa (familias, t9721, modificadores tipo 3 / adiciones tipo 4)
// y el precio SIEMPRE se recalcula en el servidor, nunca se confía en el que manda el celular.
// Las adiciones marcadas con ejemplo:true tienen precios de ejemplo, pendientes de confirmar en Siesa.

const IMG = "https://dvzwo3mu4ucsq.cloudfront.net/images/restaurants/larufina/";

const TERMINO = { id: "termino", nombre: "Término de la carne", tipo: "uno", obligatorio: true,
  opciones: ["Azul", "Término medio", "Tres cuartos", "Bien asado"].map(n => ({ n })) };

const SIDE = { id: "side", nombre: "Elige tu side", tipo: "uno", obligatorio: true,
  opciones: ["Papas fritas", "Papa criolla con kale", "Ensalada fresca", "Vegetales asados", "Puré trufado", "Plátano ancestral"].map(n => ({ n })) };

const ADIC_BURGER = { id: "adic", nombre: "Adiciones", tipo: "varios", ejemplo: true,
  opciones: [{ n: "Tocineta extra", p: 6000 }, { n: "Queso cheddar extra", p: 5000 }, { n: "Doble carne", p: 18000 }, { n: "Aguacate", p: 5000 }] };

const GELATO = { id: "gelato", nombre: "Acompañar con", tipo: "uno", obligatorio: true, base: true,
  opciones: [{ n: "Gelato vainilla", p: 0 }, { n: "Gelato Rufino", p: 2000 }] };

const quitar = (...ing) => ({ id: "quitar", nombre: "Quitar", tipo: "varios", opciones: ing.map(n => ({ n: "Sin " + n })) });
const tam = (...v) => ({ id: "tam", nombre: "Presentación", tipo: "uno", obligatorio: true, base: true, opciones: v.map(([n, p]) => ({ n, p })) });

const CARTA = [
  { id: "comida", nombre: "Comida", secciones: [
    { id: "entradas", nombre: "Para empezar", img: IMG + "category/ec7857c7-ef41-4de7-9912-81e9b36ba4e1.webp", items: [
      { id: "picada", n: "Picada Rufina", d: "Chorizo argentino, pollo estilo kentucky, chicharrón crocante, queso costeño, papas criollas con kale y arepitas de queso, con salsa criolla, guacamole y mayonesa de yogurt.", p: 145000, tag: "Para compartir", mods: [quitar("guacamole", "chicharrón")] },
      { id: "papas-rufinas", n: "Papas Rufinas", d: "Papas francesas con sal de flor de jamaica, pulled pork, salsa cheddar, sour cream, guacamole y pico de gallo.", p: 79000, mods: [quitar("sour cream", "pico de gallo", "guacamole")] },
      { id: "alitas", n: "Alitas voladoras", d: "Bañadas en mantequilla de hierbas, limón y parmesano, y desnudas con BBQ smoky, búfalo y alabama white. Con papas y totopos.", p: 79000 },
      { id: "nachos", n: "Nachos chingones", d: "Refrito de caraotas y carne molida, gratinado con mozzarella, guacamole, sour cream y pico de gallo.", p: 67000, mods: [quitar("carne molida", "sour cream"), { id: "adic", nombre: "Adiciones", tipo: "varios", ejemplo: true, opciones: [{ n: "Jalapeños", p: 4000 }] }] },
      { id: "papas-brisket", n: "Papas brisket", d: "Láminas de brisket ahumado, papas con flor de jamaica, salsa cheddar, mayonesa de chipotle y cebolla caramelizada.", p: 39000, mods: [quitar("cebolla caramelizada", "rúgula")] },
      { id: "ceviche-tocino", n: "Ceviche de tocino", d: "Tocino crocante, arepa de mote, cebolla encurtida, tomate San Marzano, aguacate y leche de tigre de jengibre y chipotle.", p: 39000, mods: [quitar("cebolla", "cilantro")] },
      { id: "guacamole", n: "Guacamole Rufino", d: "Guacamole rústico con nachos, queso costeño frito, pico de gallo, piña sazonada y cilantro.", p: 33000, mods: [quitar("cilantro")] },
      { id: "arepas-chocolo", n: "Arepas de chócolo", d: "Ricotta de cabra, mozzarella, miel de tomillo y dip de tocineta.", p: 32000 },
    ]},
    { id: "sopas", nombre: "Sopas y ensaladas", img: IMG + "category/695e7303-e487-4358-b401-5c35c3407a57.webp", items: [
      { id: "burrata", n: "Ensalada de burrata", d: "Burrata con aceite de oliva, rúgula, aguacate, tomates San Marzano y aceitunas en balsámico. Con pan de masa madre.", p: 55000, mods: [quitar("aceitunas", "almendras")] },
      { id: "cesar", n: "Ensalada César con pollo", d: "Lechugas, cogollo, aderezo césar con anchoas, tocineta, alcaparras, aguacate, pechuga asada y parmesano.", p: 51000, mods: [quitar("anchoas", "tocineta", "alcaparras")] },
      { id: "sopa-tomate", n: "Sopa de tomate San Marzano", d: "Tomate rostizado con finas hierbas y sándwich de brioche con cheddar.", p: 25000 },
      { id: "caldo", n: "Caldo de costilla", d: "Caldo de costilla y limón.", p: 22000, tag: "Nuevo" },
    ]},
    { id: "burger", nombre: "Hamburguesas", img: IMG + "category/f06bfc6c-99cb-4961-81a3-8ab9d7516fcb.webp", items: [
      { id: "big-box", n: "Big Box Burger", d: "Doble carne de res, crema y mayo de trufa, mozzarella fundido, cebolla crocante y rúgula en brioche.", p: 83000, mods: [TERMINO, quitar("cebolla crocante", "rúgula", "mayo de trufa"), ADIC_BURGER] },
      { id: "rufina-burger", n: "Rufina Burger", d: "Res, cheddar, salsa hamburguesera, tocineta caramelizada en BBQ smoky, cebolla crispy, cogollo y tomate.", p: 54000, mods: [TERMINO, SIDE, quitar("cebolla crispy", "tomate", "cogollo", "tocineta"), ADIC_BURGER] },
      { id: "philadelphia", n: "Philadelphia Burger", d: "Res, queso Philadelphia, mayonesa de chipotle, rúgula baby, cebolla caramelizada con gulupa y tocineta.", p: 54000, mods: [TERMINO, SIDE, quitar("cebolla caramelizada", "rúgula", "tocineta"), ADIC_BURGER] },
      { id: "queso-azul", n: "Queso azul Burger", d: "Res, cheddar, salsa hamburguesera, salsa de quesos, tocineta y cebolla caramelizada.", p: 54000, mods: [TERMINO, SIDE, quitar("cebolla caramelizada", "tocineta"), ADIC_BURGER] },
      { id: "clasica", n: "Clásica Burger", d: "Res, brioche, cheddar, salsa hamburguesera, pepinillos y encurtido de cebolla.", p: 54000, mods: [TERMINO, SIDE, quitar("pepinillos", "cebolla"), ADIC_BURGER] },
      { id: "brisket-burger", n: "Brisket Burger", d: "Brisket ahumado 16 horas con BBQ smoky, cole slaw, pepinillos y mayonesa de chipotle.", p: 54000, mods: [SIDE, quitar("cole slaw", "pepinillos")] },
      { id: "fried-chicken", n: "Fried Chicken Burger", d: "Suprema de pollo crocante, coleslaw, cheddar, mantequilla de maní, pepinillos y salsa hamburguesera.", p: 53000, tag: "Recomendado", mods: [SIDE, quitar("mantequilla de maní", "pepinillos", "coleslaw")] },
      { id: "huerta", n: "De la Huerta Burger", d: "Portobello crocante, remolacha encurtida, kale, ricotta de cabra, aguacate y mayonesa de yogurt. Vegetariana.", p: 54000, mods: [SIDE, quitar("remolacha", "ricotta")] },
    ]},
    { id: "fuertes", nombre: "Fuertes", img: IMG + "category/aaf11250-77c2-47a4-ad31-2379be071bdd.webp", items: [
      { id: "sirloin-azul", n: "Sirloin de queso azul", d: "Solomito a la parrilla bañado en salsa de queso y cebollas caramelizadas.", p: 98000, mods: [TERMINO, SIDE, quitar("cebolla caramelizada")] },
      { id: "sirloin-avellanado", n: "Sirloin avellanado", d: "Medallones de solomito sellados en mantequilla avellanada.", p: 94000, mods: [TERMINO, SIDE] },
      { id: "salmon", n: "Salmón melao", d: "Salmón en salsa de panela, naranja y limón, con espárragos rostizados.", p: 92000, mods: [SIDE] },
      { id: "costillas", n: "Costillas descomunales", d: "Rack de cerdo cocido 9 horas, caramelizado con BBQ smoky.", p: 77000, mods: [SIDE] },
      { id: "pollo-rostizado", n: "Pollo rostizado", d: "Suprema marinada en chimichurri, mantequilla maitre y cebolla crispy, con vegetales rostizados y puré trufado.", p: 65000, tag: "Nuevo", mods: [quitar("cebolla crispy")] },
      { id: "bondiola", n: "Bondiola braseada", d: "Cerdo cocido al vacío 9 horas, caramelizado en BBQ smoky, con mantequilla maitre y cole slaw.", p: 63000, mods: [SIDE] },
    ]},
    { id: "steak", nombre: "Steak house", img: IMG + "category/1fa76d55-6dcf-4c90-a3c0-2a693ebf44d1.webp", items: [
      { id: "rib-eye", n: "Rib eye", d: "Certified Angus Beef a las brasas, con salsa mojo y mix de hojas crocantes.", p: 197000, tag: "Recomendado", mods: [TERMINO, SIDE] },
      { id: "new-york", n: "New York steak", d: "Lomo ancho madurado, asado a la parrilla, con mix de hojas crocantes.", p: 89000, tag: "Nuevo", mods: [TERMINO] },
      { id: "beef-paleta", n: "Beef paleta", d: "Corte de res a fuego lento y brasas, con chimichurri artesanal y mix de hojas.", p: 75000, mods: [TERMINO, SIDE] },
      { id: "porchetta", n: "Porchetta", d: "Porchetta italiana de piel crujiente, en hoja de bijao con chimichurri y tomatina.", p: 69000, mods: [SIDE] },
      { id: "piri-piri", n: "Pollo piri piri", d: "Pierna pernil rostizada al barril, marinada en ají dulce y chiles, con un toque cítrico.", p: 65000, mods: [SIDE] },
      { id: "trucha", n: "Trucha campera", d: "A las brasas con mojo de finas hierbas, ajo ahumado y limón mandarino.", p: 59000, mods: [SIDE] },
      { id: "puerco-barril", n: "Puerco al barril", d: "Chicharrón al barril caramelizado en BBQ Jack Daniel's, con rúgula y limón mandarino.", p: 48000 },
      { id: "elote", n: "Elote a las brasas", d: "Mazorca asada con sour cream, parmesano, tocineta crujiente y cebollín.", p: 21000, tag: "Nuevo", mods: [quitar("tocineta", "cebollín")] },
    ]},
    { id: "sides", nombre: "Sides", img: IMG + "category/36ca9eca-0760-4db3-926f-22320ffea8a2.webp", items: [
      { id: "papas-fritas", n: "Papas fritas", d: "Crocantes, con sal de flor de jamaica y salsa hamburguesera.", p: 14000 },
      { id: "criolla", n: "Papa criolla con kale", d: "Balines de papa criolla con mantequilla maitre, kale y limón.", p: 14000 },
      { id: "pure", n: "Puré trufado", d: "Puré de papa con tartufata, mantequilla avellanada y polvo de hongos.", p: 14000 },
      { id: "platano", n: "Plátano ancestral", d: "Maduro a las brasas con queso costeño, sour cream y paprika.", p: 14000 },
    ]},
    { id: "postres", nombre: "Postres", img: IMG + "category/ff624e05-33c0-4790-a1a4-67a42e5263ae.webp", items: [
      { id: "smores", n: "S'mores Rufino", d: "Crotones de torta de vainilla en crema de avellanas, marshmallows flameados y fresas.", p: 31000, mods: [GELATO] },
      { id: "carrot", n: "Carrot cake", d: "Torta de zanahoria artesanal, caramelo líquido y crocante de almendras.", p: 29000, mods: [GELATO] },
      { id: "cookie", n: "Chocolate chunk cookie", d: "Galleta de vainilla caliente con trozos de chocolate semiamargo.", p: 29000, mods: [GELATO] },
      { id: "pecan", n: "Pecan pie", d: "Masa sablé de vainilla, relleno de nueces pecan y salsa toffee.", p: 29000, tag: "Nuevo" },
      { id: "vasca", n: "Tarta vasca", d: "Queso Philadelphia y camembert, bañada con caramelo salado.", p: 29000 },
      { id: "matilda", n: "Matilda", d: "Pastel de chocolate húmedo relleno de ganache.", p: 24000, tag: "Nuevo" },
      { id: "paleta-pistacho", n: "Paleta de pistacho", d: "Helado cremoso 100% natural con trozos de pistacho.", p: 8000, tag: "Nuevo" },
    ]},
    { id: "ninos", nombre: "Menú infantil", img: IMG + "category/b7489597-45a7-411f-b57e-bf1f8a071d83.webp", items: [
      { id: "kids-burger", n: "Kids burger", d: "Res, cheddar, tocineta, cogollo y tomate. Con papas, gelato de vainilla y bebida.", p: 42000, mods: [{ id: "bebida", nombre: "Bebida", tipo: "uno", obligatorio: true, opciones: [{ n: "Té Hatsu" }, { n: "Agua" }] }, quitar("tocineta", "tomate")] },
      { id: "chicken-fingers", n: "Chicken fingers", d: "Lomitos de pollo empanizados con papas, gelato de vainilla y bebida.", p: 42000, mods: [{ id: "bebida", nombre: "Bebida", tipo: "uno", obligatorio: true, opciones: [{ n: "Té Hatsu" }, { n: "Agua" }] }] },
    ]},
  ]},
  { id: "bebidas", nombre: "Bebidas", secciones: [
    { id: "cocteles", nombre: "Cócteles", img: IMG + "category/6dd8ddaa-0d34-4685-8e66-c893283c5a50.webp", items: [
      { id: "red-man", n: "Red Man", d: "Mezcal Ojo de Tigre, chiles y jengibre caramelizado. Intenso, picante y dulce.", p: 49000 },
      { id: "whisky-sour", n: "Whisky sour", d: "Black Label, limón mandarino, lulo y syrup de masala.", p: 45000, tag: "Nuevo" },
      { id: "tennessee", n: "Tennessee mule", d: "Jack Daniel's, ginger beer, limón y jengibre caramelizado.", p: 45000 },
      { id: "diva-gin", n: "Diva gin", d: "Ginebra rosada, naranja, fresas y durazno.", p: 35000, tag: "Nuevo" },
      { id: "margarita", n: "Margarita", d: "Tequila silver, sal y limón.", p: 45000, tag: "Recomendado" },
      { id: "mojito", n: "Mojito", d: "Ron blanco, menta, limón y soda.", p: 45000 },
      { id: "aperol", n: "Aperol spritz", d: "Aperol, prosecco, soda y naranja.", p: 35000 },
    ]},
    { id: "ponches", nombre: "Ponches", img: IMG + "category/a56a012f-a5b2-44a8-aeb2-914819b3d62d.webp", items: [
      { id: "malva", n: "Ponche Malva", d: "Sangría de bayas: gin, ginger ale, arándanos, lychees y lambrusco rosado.", p: 0, mods: [tam(["Copa", 38000], ["Jarra", 195000])] },
      { id: "escarlata", n: "Ponche Escarlata", d: "Lambrusco rosso, ron, almíbar de especias, uchuva, naranja y pomelo.", p: 0, mods: [tam(["Copa", 38000], ["Jarra", 175000])] },
    ]},
    { id: "sin-licor", nombre: "Sin licor", img: IMG + "category/99a7ee4b-71e8-4f54-bb4e-c77a2f39e029.webp", items: [
      { id: "reina-damasco", n: "Reina Damasco", d: "Almíbar de fresa, limón y aire de damasco.", p: 25000 },
      { id: "passiflora", n: "Passiflora oceánica", d: "Almíbar de gulupa con eucalipto, soda y jengibre.", p: 24000 },
      { id: "opio", n: "Opio de Bengala", d: "Limonaria, jengibre, soda y limón.", p: 24000 },
      { id: "mojito-sin", n: "Mojito sin licor", d: "Hierbabuena, limón, almíbar de hierbas y ginger ale.", p: 24000 },
      { id: "rose", n: "Rose flavor", d: "Soda Bretaña, fresa, flor de jamaica y romero.", p: 24000 },
    ]},
    { id: "vinos", nombre: "Vinos", img: IMG + "category/a5bcd846-c4f0-4447-86ec-02ba5ca4d782.webp", items: [
      { id: "enate", n: "Enate tinto", d: "Vino de la casa. Cabernet – Merlot del Somontano, frutos del bosque y especias.", p: 0, mods: [tam(["Copa", 53000], ["Botella", 260000])] },
      { id: "enate-chardo", n: "Enate Chardonnay", d: "Vino de la casa. Manzana verde y melocotón, fresco.", p: 0, mods: [tam(["Copa", 53000], ["Botella", 260000])] },
      { id: "trivento", n: "Trivento Malbec", d: "Malbec argentino.", p: 0, tag: "Nuevo", mods: [tam(["Copa", 43000], ["Botella", 195000])] },
      { id: "adobe", n: "Adobe orgánico", d: "Carmenere chileno, ciruela y grosellas negras.", p: 190000 },
    ]},
    { id: "licores", nombre: "Licores", img: IMG + "category/3c920dee-8233-44ea-be07-bbe40394c8a6.webp", items: [
      { id: "don-julio-blanco", n: "Don Julio Blanco", d: "Tequila.", p: 0, mods: [tam(["Trago", 45000], ["Botella", 580000])] },
      { id: "montelobos", n: "Mezcal Montelobos", d: "Mezcal.", p: 0, mods: [tam(["Trago", 42000], ["Botella", 530000])] },
      { id: "black-label", n: "Johnnie Walker Black Label", d: "Whisky blend.", p: 0, mods: [tam(["Trago", 37000], ["Botella", 420000])] },
      { id: "jack-7", n: "Jack Daniel's #7", d: "Tennessee whiskey.", p: 0, mods: [tam(["Trago", 33000], ["Media", 190000], ["Botella", 380000])] },
    ]},
  ]},
];
