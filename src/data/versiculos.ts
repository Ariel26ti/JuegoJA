import type { VerseItem } from '../types/game'

export const BIBLE_VERSION_LABEL = 'Biblia Adventista · RVR95'
export const MAX_TEAMS = 5
export const GRACE_MS = 5000
export const ANSWER_MS = 15000

export const VERSICULOS: VerseItem[] = [
  { id: 1, difficulty: 'FACIL', reference: 'Éxodo 20:8', text: 'Recuerda el día sábado para santificarlo', searchSeconds: 35 },
  { id: 2, difficulty: 'FACIL', reference: 'Salmos 23:1', text: 'El Señor es mi pastor nada me faltará', searchSeconds: 35 },
  { id: 3, difficulty: 'FACIL', reference: 'Filipenses 4:13', text: 'Todo lo puedo en Cristo que me da fuerzas', searchSeconds: 35 },
  { id: 4, difficulty: 'FACIL', reference: 'Salmos 119:105', text: 'Tu palabra es lámpara para mis pies y luz para mi camino', searchSeconds: 40 },
  { id: 5, difficulty: 'FACIL', reference: 'Mateo 24:35', text: 'El cielo y la tierra pasarán pero mis palabras permanecerán', searchSeconds: 40 },
  { id: 6, difficulty: 'FACIL', reference: 'Salmos 119:9', text: 'Cómo limpiará el joven su camino guardando tu palabra', searchSeconds: 40 },
  { id: 7, difficulty: 'FACIL', reference: 'Proverbios 3:5', text: 'Confía en el Señor con todo tu corazón y no en tu propia prudencia', searchSeconds: 45 },

  { id: 8, difficulty: 'INTERMEDIO', reference: 'Santiago 1:22', text: 'Sean hacedores de la palabra y no solamente oidores engañándose a sí mismos', searchSeconds: 50 },
  { id: 9, difficulty: 'INTERMEDIO', reference: '1 Tesalonicenses 5:6', text: 'No durmamos como los demás sino vigilemos y seamos sobrios siempre', searchSeconds: 50 },
  { id: 10, difficulty: 'INTERMEDIO', reference: 'Apocalipsis 22:12', text: 'Vengo pronto con mi recompensa para dar a cada uno según sus obras', searchSeconds: 50 },
  { id: 11, difficulty: 'INTERMEDIO', reference: '1 Corintios 10:31', text: 'Si comen o beben o hacen cualquier otra cosa háganlo todo para gloria de Dios', searchSeconds: 55 },
  { id: 12, difficulty: 'INTERMEDIO', reference: 'Mateo 24:44', text: 'Estén preparados también ustedes porque el Hijo del hombre vendrá cuando menos lo piensen', searchSeconds: 55 },
  { id: 13, difficulty: 'INTERMEDIO', reference: 'Juan 14:6', text: 'Jesús respondió yo soy el camino la verdad y la vida nadie va al Padre sino por mí', searchSeconds: 55 },
  { id: 14, difficulty: 'INTERMEDIO', reference: 'Isaías 40:8', text: 'La hierba se seca y la flor se marchita pero la palabra de nuestro Dios permanece siempre', searchSeconds: 55 },

  { id: 15, difficulty: 'DIFICIL', reference: '1 Timoteo 4:12', text: 'Que nadie menosprecie tu juventud sino sé ejemplo para los creyentes en palabra conducta amor fe y pureza', searchSeconds: 65 },
  { id: 16, difficulty: 'DIFICIL', reference: 'Mateo 24:14', text: 'Este evangelio del reino será predicado en todo el mundo como testimonio a todas las naciones y luego vendrá el fin', searchSeconds: 65 },
  { id: 17, difficulty: 'DIFICIL', reference: 'Eclesiastés 12:1', text: 'Acuérdate de tu Creador en los días de tu juventud antes que lleguen los días difíciles y los años sin alegría', searchSeconds: 70 },
  { id: 18, difficulty: 'DIFICIL', reference: 'Romanos 8:28', text: 'Sabemos que para quienes aman a Dios todas las cosas cooperan para bien conforme al propósito de su llamado', searchSeconds: 70 },
  { id: 19, difficulty: 'DIFICIL', reference: 'Juan 3:16', text: 'Tanto amó Dios al mundo que dio a su Hijo único para que todo el que crea en él tenga vida eterna', searchSeconds: 70 },
  { id: 20, difficulty: 'DIFICIL', reference: 'Hechos 1:8', text: 'Recibirán poder cuando el Espíritu Santo venga sobre ustedes y serán mis testigos en Jerusalén Judea Samaria y hasta lo último de la tierra', searchSeconds: 75 },
]