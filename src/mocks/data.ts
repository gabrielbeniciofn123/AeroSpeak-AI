import type {
  AppState,
  Competency,
  Localized,
  PlanId,
  Question,
  Simulation,
  StudyActivity,
  TrainingRecord,
} from "@/types";

export const competencies: Competency[] = [
  {
    id: "pronunciation",
    name: "Pronunciation",
    label: { pt: "Pronúncia", en: "Pronunciation" },
    score: 4,
    previous: 3,
    description: {
      pt: "Seja compreendido com clareza, mesmo sob pressão.",
      en: "Be understood clearly, even under pressure.",
    },
    feedback: {
      pt: "Boa inteligibilidade. Pratique a tonicidade de palavras como altitude e turbulence.",
      en: "Good intelligibility. Practice word stress in altitude and turbulence.",
    },
  },
  {
    id: "structure",
    name: "Structure",
    label: { pt: "Estrutura", en: "Structure" },
    score: 4,
    previous: 4,
    description: {
      pt: "Construa mensagens precisas com estruturas consistentes.",
      en: "Build precise messages with consistent structures.",
    },
    feedback: {
      pt: "Estruturas básicas consistentes. Revise o passado ao relatar ocorrências.",
      en: "Consistent basic structures. Review past tenses when reporting events.",
    },
  },
  {
    id: "vocabulary",
    name: "Vocabulary",
    label: { pt: "Vocabulário", en: "Vocabulary" },
    score: 5,
    previous: 4,
    description: {
      pt: "Encontre as palavras certas em qualquer situação.",
      en: "Find the right words in any situation.",
    },
    feedback: {
      pt: "Bom repertório aeronáutico e capacidade de parafrasear quando necessário.",
      en: "Good aviation vocabulary and an ability to paraphrase when needed.",
    },
  },
  {
    id: "fluency",
    name: "Fluency",
    label: { pt: "Fluência", en: "Fluency" },
    score: 4,
    previous: 3,
    description: {
      pt: "Expresse suas ideias com ritmo e naturalidade.",
      en: "Express your ideas with a natural, steady pace.",
    },
    feedback: {
      pt: "Ritmo adequado em assuntos familiares. Reduza pausas em cenários inesperados.",
      en: "Appropriate pace on familiar topics. Reduce pauses in unexpected scenarios.",
    },
  },
  {
    id: "comprehension",
    name: "Comprehension",
    label: { pt: "Compreensão", en: "Comprehension" },
    score: 5,
    previous: 4,
    description: {
      pt: "Compreenda diferentes sotaques e contextos operacionais.",
      en: "Understand different accents and operational contexts.",
    },
    feedback: {
      pt: "Compreende as informações principais e identifica detalhes relevantes.",
      en: "Understands key information and identifies relevant details.",
    },
  },
  {
    id: "interaction",
    name: "Interaction",
    label: { pt: "Interação", en: "Interaction" },
    score: 4,
    previous: 4,
    description: {
      pt: "Responda, confirme e esclareça com confiança.",
      en: "Respond, confirm and clarify with confidence.",
    },
    feedback: {
      pt: "Respostas relevantes. Use pedidos de esclarecimento mais específicos.",
      en: "Relevant responses. Use more specific requests for clarification.",
    },
  },
];

export const simulations: Simulation[] = [
  {
    id: "complete",
    title: { pt: "Simulado completo SDEA", en: "Full SDEA simulation" },
    subtitle: "FULL FLIGHT EXPERIENCE",
    description: {
      pt: "Uma jornada pelas quatro etapas, com relatório demonstrativo nas seis competências ICAO.",
      en: "A journey through all four parts, with a sample report across six ICAO competencies.",
    },
    duration: 35,
    difficulty: "advanced",
    icon: "plane",
    category: "exam",
  },
  {
    id: "part-1",
    title: { pt: "Aviation Topics", en: "Aviation Topics" },
    subtitle: "PART 1",
    description: {
      pt: "Fale sobre sua experiência, rotina e temas do universo da aviação.",
      en: "Talk about your experience, routine and aviation-related topics.",
    },
    duration: 8,
    difficulty: "intermediate",
    icon: "message",
    category: "exam",
  },
  {
    id: "part-2",
    title: { pt: "Interacting as a Pilot", en: "Interacting as a Pilot" },
    subtitle: "PART 2",
    description: {
      pt: "Pratique a interação piloto-controlador em situações operacionais.",
      en: "Practice pilot-controller interaction in operational situations.",
    },
    duration: 10,
    difficulty: "intermediate",
    icon: "radio",
    category: "exam",
  },
  {
    id: "part-3",
    title: { pt: "Unexpected Situations", en: "Unexpected Situations" },
    subtitle: "PART 3",
    description: {
      pt: "Organize suas ideias e comunique decisões em situações inesperadas.",
      en: "Organize your ideas and communicate decisions in unexpected situations.",
    },
    duration: 8,
    difficulty: "advanced",
    icon: "alert",
    category: "exam",
  },
  {
    id: "part-4",
    title: { pt: "Picture Description", en: "Picture Description" },
    subtitle: "PART 4",
    description: {
      pt: "Descreva uma imagem e desenvolva uma discussão sobre o cenário.",
      en: "Describe an image and discuss the scenario in depth.",
    },
    duration: 9,
    difficulty: "advanced",
    icon: "image",
    category: "exam",
  },
  {
    id: "conversation",
    title: { pt: "Conversação livre", en: "Free conversation" },
    subtitle: "SPEAK WITH CONFIDENCE",
    description: {
      pt: "Explore assuntos aeronáuticos no seu ritmo, sem pressão de tempo.",
      en: "Explore aviation topics at your own pace, without time pressure.",
    },
    duration: 15,
    difficulty: "guided",
    icon: "message",
    category: "practice",
  },
  {
    id: "pronunciation",
    title: { pt: "Treino de pronúncia", en: "Pronunciation practice" },
    subtitle: "MAKE YOURSELF CLEAR",
    description: {
      pt: "Trabalhe sons, ritmo e tonicidade com vocabulário aeronáutico.",
      en: "Work on sounds, rhythm and stress with aviation vocabulary.",
    },
    duration: 10,
    difficulty: "guided",
    icon: "mic",
    category: "practice",
  },
  {
    id: "listening",
    title: { pt: "Compreensão auditiva", en: "Listening comprehension" },
    subtitle: "LISTEN. UNDERSTAND. RESPOND.",
    description: {
      pt: "Treine a identificação de informações essenciais em comunicações.",
      en: "Practice identifying essential information in communications.",
    },
    duration: 12,
    difficulty: "intermediate",
    icon: "headphones",
    category: "practice",
  },
  {
    id: "atc",
    title: { pt: "Comunicação ATC", en: "ATC communication" },
    subtitle: "READY FOR READBACK",
    description: {
      pt: "Ouça instruções, pratique readbacks e confira a transcrição.",
      en: "Listen to instructions, practice readbacks and check the transcript.",
    },
    duration: 10,
    difficulty: "intermediate",
    icon: "radio",
    category: "practice",
  },
];

export const evolution = [
  { week: "W1", pt: "19 out", en: "Oct 19", score: 3.0, goal: 5 },
  { week: "W2", pt: "26 out", en: "Oct 26", score: 3.2, goal: 5 },
  { week: "W3", pt: "02 nov", en: "Nov 02", score: 3.1, goal: 5 },
  { week: "W4", pt: "09 nov", en: "Nov 09", score: 3.5, goal: 5 },
  { week: "W5", pt: "16 nov", en: "Nov 16", score: 3.6, goal: 5 },
  { week: "W6", pt: "23 nov", en: "Nov 23", score: 3.8, goal: 5 },
  { week: "W7", pt: "30 nov", en: "Nov 30", score: 4.0, goal: 5 },
];

export const seedRecords: TrainingRecord[] = [
  {
    id: "demo-8",
    date: "2026-11-30T18:00:00-03:00",
    mode: "complete",
    duration: 32,
    level: 4,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-7",
    date: "2026-11-27T17:00:00-03:00",
    mode: "part-3",
    duration: 8,
    level: 4,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-6",
    date: "2026-11-24T19:00:00-03:00",
    mode: "part-2",
    duration: 10,
    level: 4,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-5",
    date: "2026-11-20T18:00:00-03:00",
    mode: "complete",
    duration: 29,
    level: 3,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-4",
    date: "2026-11-17T18:00:00-03:00",
    mode: "part-1",
    duration: 5,
    level: 3,
    status: "partial",
    demo: true,
  },
  {
    id: "demo-3",
    date: "2026-11-13T18:00:00-03:00",
    mode: "part-4",
    duration: 9,
    level: 3,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-2",
    date: "2026-11-06T18:00:00-03:00",
    mode: "complete",
    duration: 31,
    level: 3,
    status: "completed",
    demo: true,
  },
  {
    id: "demo-1",
    date: "2026-10-30T18:00:00-03:00",
    mode: "part-1",
    duration: 8,
    level: 3,
    status: "completed",
    demo: true,
  },
];

export const studyActivities: StudyActivity[] = [
  {
    id: "s1",
    title: { pt: "Clareza na comunicação", en: "Communication clarity" },
    category: "speaking",
    day: 0,
    duration: 15,
    href: "/dashboard/examiner?mode=pronunciation",
  },
  {
    id: "s2",
    title: { pt: "Readback de autorizações", en: "Clearance readbacks" },
    category: "listening",
    day: 1,
    duration: 12,
    href: "/dashboard/listening",
  },
  {
    id: "s3",
    title: { pt: "Unexpected Situations", en: "Unexpected Situations" },
    category: "speaking",
    day: 1,
    duration: 15,
    href: "/dashboard/examiner?mode=part-3",
  },
  {
    id: "s4",
    title: { pt: "Vocabulário: meteorologia", en: "Vocabulary: weather" },
    category: "vocabulary",
    day: 2,
    duration: 10,
    href: "/dashboard/questions",
  },
  {
    id: "s5",
    title: { pt: "Revisão de estruturas", en: "Structure review" },
    category: "review",
    day: 3,
    duration: 15,
    href: "/dashboard/performance",
  },
  {
    id: "s6",
    title: { pt: "Simulado completo SDEA", en: "Full SDEA simulation" },
    category: "speaking",
    day: 4,
    duration: 35,
    href: "/dashboard/examiner?mode=complete",
  },
  {
    id: "s7",
    title: { pt: "Listening: aproximação", en: "Listening: approach" },
    category: "listening",
    day: 5,
    duration: 12,
    href: "/dashboard/listening",
  },
];

export const questions: Question[] = [
  {
    id: "q1",
    part: 1,
    difficulty: "intermediate",
    topic: { pt: "Experiência profissional", en: "Professional experience" },
    prompt: "What inspired you to become a pilot, and how has your career developed?",
    answer:
      "I have been interested in aviation since childhood. I started my training at a local flying club and earned my commercial pilot licence. My experience has taught me the importance of preparation, teamwork and clear communication.",
    tip: {
      pt: "Organize a resposta em passado, presente e próximos objetivos.",
      en: "Structure your answer around the past, present and future goals.",
    },
  },
  {
    id: "q2",
    part: 1,
    difficulty: "intermediate",
    topic: { pt: "Preparação de voo", en: "Flight preparation" },
    prompt: "Describe the steps you usually take when preparing for a flight.",
    answer:
      "First, I review the weather conditions, NOTAMs and flight plan. Then I calculate fuel requirements and check the aircraft documents. Finally, I conduct a pre-flight inspection and brief the crew.",
    tip: {
      pt: "Use conectores como first, then e finally para dar clareza.",
      en: "Use connectors such as first, then and finally for clarity.",
    },
  },
  {
    id: "q3",
    part: 2,
    difficulty: "intermediate",
    topic: { pt: "Comunicação ATC", en: "ATC communication" },
    prompt: "ATC has given you an instruction you did not fully understand. How would you respond?",
    answer:
      "I would ask the controller to say again the part I did not understand. For example: Confirm assigned altitude for AeroSpeak 245, please. I would never guess an unclear instruction.",
    tip: {
      pt: "Seja específico ao solicitar esclarecimento; evite adivinhar instruções.",
      en: "Be specific when requesting clarification; avoid guessing instructions.",
    },
  },
  {
    id: "q4",
    part: 2,
    difficulty: "advanced",
    topic: { pt: "Mudança de rota", en: "Route change" },
    prompt: "Tell ATC that you need to deviate from your route due to severe weather.",
    answer:
      "AeroSpeak 245, requesting twenty miles deviation to the right of track due to a thunderstorm ahead. We can maintain our present altitude and will advise when able to return to the planned route.",
    tip: {
      pt: "Inclua o motivo, a ação desejada e as informações operacionais relevantes.",
      en: "Include the reason, requested action and relevant operational information.",
    },
  },
  {
    id: "q5",
    part: 3,
    difficulty: "advanced",
    topic: { pt: "Situações inesperadas", en: "Unexpected situations" },
    prompt:
      "You notice smoke in the cabin during cruise. Describe your priorities and communication.",
    answer:
      "My first priority would be to maintain control of the aircraft. I would follow the appropriate checklist, coordinate with the cabin crew and inform ATC about the situation and our intentions, including any need to divert.",
    tip: {
      pt: "Concentre-se na clareza linguística. Este exercício não substitui procedimentos operacionais.",
      en: "Focus on language clarity. This exercise does not replace operational procedures.",
    },
  },
  {
    id: "q6",
    part: 4,
    difficulty: "intermediate",
    topic: { pt: "Descrição de imagem", en: "Picture description" },
    prompt: "Describe an aircraft on a wet apron and discuss possible operational challenges.",
    answer:
      "In the foreground, there is a passenger aircraft parked on a wet apron. The ground appears slippery and visibility seems reduced. The crew may need to consider weather updates and coordinate carefully with ground personnel.",
    tip: {
      pt: "Separe o que você observa do que está inferindo com may ou seems.",
      en: "Separate observations from inferences using may or seems.",
    },
  },
  {
    id: "q7",
    part: 1,
    difficulty: "advanced",
    topic: { pt: "Fatores humanos", en: "Human factors" },
    prompt: "How can effective crew communication help prevent misunderstandings?",
    answer:
      "Effective communication creates a shared understanding of the situation. Clear briefings, active listening and confirmation of instructions help crew members identify misunderstandings early and work together.",
    tip: {
      pt: "Desenvolva sua resposta com um exemplo concreto.",
      en: "Develop your answer with a concrete example.",
    },
  },
  {
    id: "q8",
    part: 3,
    difficulty: "advanced",
    topic: { pt: "Meteorologia", en: "Weather" },
    prompt:
      "Your destination becomes unavailable due to weather. Explain the situation to your passengers.",
    answer:
      "Ladies and gentlemen, the weather at our destination has deteriorated. We will be landing at an alternate airport. Your safety is our priority, and we will provide more information as soon as it becomes available.",
    tip: {
      pt: "Ajuste o vocabulário ao público e mantenha um tom claro e tranquilo.",
      en: "Adapt vocabulary to your audience and maintain a clear, calm tone.",
    },
  },
];

export const interviewPrompts = [
  {
    part: 1,
    title: "Aviation Topics",
    prompt:
      "Welcome. Could you tell me about your experience in aviation and what you enjoy most about flying?",
    sample:
      "I started flying five years ago. What I enjoy most is the combination of technical knowledge, teamwork and the opportunity to discover new places.",
  },
  {
    part: 2,
    title: "Interacting as a Pilot",
    prompt:
      "You are unable to maintain your assigned altitude due to turbulence. How would you communicate this to air traffic control?",
    sample:
      "AeroSpeak 245, unable to maintain assigned altitude due to severe turbulence. Requesting descent to flight level two eight zero.",
  },
  {
    part: 3,
    title: "Unexpected Situations",
    prompt:
      "During your flight, a passenger becomes seriously ill. Explain the situation and describe the communication you would prioritize.",
    sample:
      "I would coordinate with the cabin crew to understand the situation, inform ATC of a medical issue on board and communicate our intentions clearly.",
  },
  {
    part: 4,
    title: "Picture Description",
    prompt:
      "Look at the aircraft on the apron. Describe what you can see and discuss the challenges the ground crew might face.",
    sample:
      "I can see a commercial aircraft on the apron. Ground personnel need to maintain situational awareness and coordinate clearly during aircraft preparation.",
  },
];

export const listeningTracks = [
  {
    id: "clearance",
    title: { pt: "Autorização de saída", en: "Departure clearance" },
    subtitle: "Ground · Intermediate",
    duration: "0:24",
    text: "AeroSpeak two four five, cleared to destination via the published departure. Climb initially to five thousand feet. Squawk four two seven one. Contact departure on one two four decimal seven.",
    question: {
      pt: "Qual é a altitude inicial autorizada?",
      en: "What is the cleared initial altitude?",
    },
    options: ["3,000 ft", "5,000 ft", "7,000 ft"],
    correct: 1,
  },
  {
    id: "approach",
    title: { pt: "Vetoração para aproximação", en: "Approach vectors" },
    subtitle: "Approach · Intermediate",
    duration: "0:19",
    text: "AeroSpeak two four five, turn left heading two seven zero. Descend to three thousand feet. Reduce speed to one eight zero knots. Expect ILS approach runway two seven.",
    question: { pt: "Qual velocidade foi solicitada?", en: "What speed was requested?" },
    options: ["160 kt", "180 kt", "210 kt"],
    correct: 1,
  },
  {
    id: "weather",
    title: { pt: "Desvio meteorológico", en: "Weather deviation" },
    subtitle: "En route · Advanced",
    duration: "0:21",
    text: "AeroSpeak two four five, deviation twenty miles right of track is approved. Maintain flight level three three zero. Advise when able to resume own navigation. Report any changes in weather conditions.",
    question: { pt: "Qual desvio foi autorizado?", en: "What deviation was approved?" },
    options: ["20 NM right", "20 NM left", "10 NM right"],
    correct: 0,
  },
];

export const plans: {
  id: PlanId;
  name: string;
  monthly: number;
  yearly: number;
  description: Localized;
  features: Localized[];
}[] = [
  {
    id: "essentials",
    name: "Essentials",
    monthly: 79,
    yearly: 63,
    description: {
      pt: "O primeiro passo para ganhar confiança.",
      en: "Your first step toward greater confidence.",
    },
    features: [
      { pt: "Treinamento por etapas", en: "Practice by exam part" },
      { pt: "Banco de questões", en: "Question bank" },
      { pt: "Listening ATC", en: "ATC listening" },
      { pt: "Plano de estudos pessoal", en: "Personal study plan" },
    ],
  },
  {
    id: "professional",
    name: "Professional",
    monthly: 149,
    yearly: 119,
    description: {
      pt: "Uma preparação completa para seu próximo nível.",
      en: "Complete preparation for your next level.",
    },
    features: [
      { pt: "Tudo do Essentials", en: "Everything in Essentials" },
      { pt: "Simulados completos", en: "Full exam simulations" },
      { pt: "Examinadora virtual", en: "Virtual examiner" },
      { pt: "Relatório das 6 competências", en: "Six-competency report" },
      { pt: "Histórico de evolução", en: "Progress history" },
    ],
  },
  {
    id: "command",
    name: "Command",
    monthly: 249,
    yearly: 199,
    description: {
      pt: "Mais foco para objetivos ambiciosos.",
      en: "More focus for ambitious goals.",
    },
    features: [
      { pt: "Tudo do Professional", en: "Everything in Professional" },
      { pt: "Trilhas de prática avançada", en: "Advanced practice paths" },
      { pt: "Rotina de treino intensiva", en: "Intensive training routine" },
      { pt: "Relatórios exportáveis", en: "Exportable reports" },
    ],
  },
];

export const defaultState: AppState = {
  locale: "pt",
  theme: "light",
  sidebarCollapsed: false,
  signedIn: false,
  profile: {
    name: "Alex Morgan",
    email: "pilot@example.com",
    experience: "commercial",
    english: "intermediate",
    target: 5,
    objective: "international",
    assessmentDate: "",
    weeklyHours: 4,
    onboarded: false,
  },
  completedActivities: ["2026-11-30:s1"],
  savedQuestions: [],
  addedActivities: [],
  records: [],
  plan: "professional",
  billingAnnual: false,
  notifications: true,
};
