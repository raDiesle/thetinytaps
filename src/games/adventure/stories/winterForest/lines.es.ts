import type { StoryTranslation } from "../story";

// What Tapsi says in „Snowy Forest“ in Spanish: the English lines of lines.ts, step by step (translated with the
// story, 14 December 2026). Zippy, the magic sled, is „Zipi“. Nothing that changes for a boy or a girl ("listo", "lista").

/** „Snowy Forest“ in Spanish. */
export const TRANSLATION: StoryTranslation = {
  title: "El bosque nevado",
  defaultTurn: "¡Ahora tú!",
  opening: [
    "¡Mira, el bosque está lleno de nieve!",
    "Aquí está la cabeza de un muñeco de nieve. Pero ¿dónde está su barriga?",
    "¡Vamos a hacerla! ¿Vienes conmigo?",
  ],
  steps: [
    // 👋
    {
      name: "Saludar a Kiki",
      situation: "¡Hola! Soy Tapsi. ¡Y este es Zipi, mi trineo mágico!",
      instruction: "¡Ahí viene Kiki! Saludamos con la mano, ¡así!",
      turn: "¿Saludas tú también a Kiki?",
      again: "¡Hola, Kiki!",
      praise: "¡Kiki viene con nosotros!",
    },
    // 🌲
    {
      name: "Agacharse bajo las ramas nevadas",
      situation: "Zipi se desliza por el bosque. ¡Mira, ramas bajas!",
      instruction: "Cuando viene una, nos agachamos, ¡así!",
      turn: "¡Cuidado! ¡Agáchate!",
      again: "¡Y otra vez, agáchate!",
      praise: "¡Ya pasamos!",
    },
    // ⚪
    {
      name: "Lanzar bolas de nieve",
      situation: "¡Oh! Hay nieve delante de las casitas de los pájaros.",
      instruction: "Toma una bola de nieve y lánzala, ¡así!",
      turn: "Ahora tú: ¡lanza!",
      again: "¡Pop! ¡Un pájaro se asoma!",
      praise: "¡Todos los pájaros pueden salir!",
    },
    // 🪑
    {
      name: "Sentarse",
      instruction: "¡Ahora Zipi va muy rápido! Siéntate conmigo, ¡así!",
      turn: "¡Siéntate conmigo!",
      praise: "¡Agárrate fuerte!",
    },
    // 🎿
    {
      name: "Inclinarse en las curvas",
      situation: "Zipi pasa alrededor de los arbolitos.",
      instruction: "Inclínate hacia un lado y estira la mano, ¡así!",
      turn: "Ahora tú: ¡inclínate!",
      again: "¡Fiuuu! ¡La nieve sale volando!",
      praise: "¡Qué paseo tan divertido!",
    },
    // 🧍
    {
      name: "Levantarse",
      instruction: "¡Aquí hay un claro! Levántate conmigo, ¡así!",
      turn: "¡Levántate conmigo!",
      praise: "¡Ya estamos de pie!",
    },
    // ⛄
    {
      name: "Rodar la gran bola de nieve",
      situation: "¡Mira, una bola de nieve! Puede ser la barriga del muñeco.",
      instruction: "Las dos patitas encima, y empuja, ¡así!",
      turn: "Ahora tú: ¡empuja!",
      again: "¡Se hace cada vez más grande!",
      praise: "¡Qué barriga tan grande!",
    },
    // 🎉
    {
      name: "¡Hurra!",
      situation: "¡Hop! ¡La cabeza ya está arriba!",
      instruction: "Brazos arriba, ¡hurra!",
      turn: "¡Tú también, hurra!",
      praise: "¡Hurra por el muñeco de nieve!",
    },
    // 👋
    {
      name: "Decir adiós",
      situation: "Ahora Zipi nos lleva a casa.",
      instruction: "Decimos adiós con la mano, ¡así!",
      turn: "¿Dices adiós conmigo?",
      again: "¡Adiós, muñeco de nieve! ¡Adiós, Kiki!",
      praise: "¡Gracias por ayudar! ¡Hasta pronto!",
    },
  ],
};
