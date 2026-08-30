import bcrypt from "bcryptjs";
import { v4 as uuid } from "uuid";
import { db } from "./db";

const DEMO_PASSWORD = "demo1234";

const demoUsers = [
  {
    name: "Marina Torres",
    email: "marina.torres@demo.eleven10.app",
    sport: "Corrida",
    city: "São Paulo, SP",
    bio: "Maratonista amadora. Foco em provas de 21km em 2026. Treino toda manhã antes do trabalho.",
  },
  {
    name: "Lucas Andrade",
    email: "lucas.andrade@demo.eleven10.app",
    sport: "Futebol",
    city: "Belo Horizonte, MG",
    bio: "Meio-campo em time amador de várzea. Jogando bola desde os 6 anos, hoje treino 3x por semana.",
  },
  {
    name: "Beatriz Nunes",
    email: "beatriz.nunes@demo.eleven10.app",
    sport: "Natação",
    city: "Florianópolis, SC",
    bio: "Ex-atleta federada, hoje nadadora master. Apaixonada por provas de águas abertas.",
  },
  {
    name: "Rafael Costa",
    email: "rafael.costa@demo.eleven10.app",
    sport: "Jiu-Jitsu",
    city: "Rio de Janeiro, RJ",
    bio: "Faixa roxa, competindo há 4 anos. Treino na Gracie Barra e busco o próximo campeonato estadual.",
  },
  {
    name: "Camila Ferreira",
    email: "camila.ferreira@demo.eleven10.app",
    sport: "Vôlei",
    city: "Curitiba, PR",
    bio: "Levantadora de time universitário. Vôlei é vida — treino, jogo e assisto nas horas vagas.",
  },
  {
    name: "Diego Martins",
    email: "diego.martins@demo.eleven10.app",
    sport: "Ciclismo",
    city: "Porto Alegre, RS",
    bio: "Pedalando há 8 anos. Já completei duas provas de estrada de 100km. Próxima meta: 160km.",
  },
  {
    name: "Fernanda Lima",
    email: "fernanda.lima@demo.eleven10.app",
    sport: "Crossfit",
    city: "Salvador, BA",
    bio: "Box 5x por semana. Focada em melhorar meu clean and jerk esse ano.",
  },
  {
    name: "Thiago Souza",
    email: "thiago.souza@demo.eleven10.app",
    sport: "Tênis",
    city: "Campinas, SP",
    bio: "Categoria intermediária, jogo em torneios amadores. Procurando parceiros de treino na região.",
  },
];

const demoPosts: Record<string, string[]> = {
  "marina.torres@demo.eleven10.app": [
    "Fechei 18km hoje de manhã com pace melhor que o esperado! A meia maratona de outubro tá cada vez mais perto. 🏃‍♀️",
    "Dica pra quem tá começando a correr: não subestime o descanso. Treino é só metade da equação.",
  ],
  "lucas.andrade@demo.eleven10.app": [
    "Vitória de virada no jogo de ontem, 3x2! O time tá cada vez mais entrosado.",
    "Treino de finalização hoje foi puxado, mas valeu cada gota de suor.",
  ],
  "beatriz.nunes@demo.eleven10.app": [
    "Primeira vez nadando 3km em águas abertas sem parar. Sensação incrível de superação!",
    "Alguém mais treina natação master por aqui? Bora trocar experiência sobre provas de 2026.",
  ],
  "rafael.costa@demo.eleven10.app": [
    "Fechei o campeonato regional em 2º lugar na categoria faixa roxa. Semana que vem já é treino pro próximo.",
    "Rolou uma sessão de sparring hoje que resumiu bem o que preciso melhorar: passagem de guarda.",
  ],
  "camila.ferreira@demo.eleven10.app": [
    "Semifinal do campeonato universitário marcada pra próxima semana! Ansiedade e empolgação lutando entre si.",
    "Treino de saque foi o foco de hoje. Consistência é tudo nesse fundamento.",
  ],
  "diego.martins@demo.eleven10.app": [
    "120km rodados no fim de semana com o pessoal do pedal. Vista da serra valeu cada subida.",
    "Trocando o guidão da bike essa semana — algum de vocês já testou guidão aero pra prova de estrada?",
  ],
  "fernanda.lima@demo.eleven10.app": [
    "Novo PR no clean and jerk hoje: 62kg! Trabalho duro compensando.",
    "WOD de hoje quase me derrubou, mas terminei entre os 3 primeiros do box. 💪",
  ],
  "thiago.souza@demo.eleven10.app": [
    "Alguém da região de Campinas joga tênis e topa um treino nas próximas semanas?",
    "Perdi no tie-break hoje, mas o nível de jogo só melhora quando a gente joga contra quem é melhor.",
  ],
};

function upsertUser(u: (typeof demoUsers)[number], passwordHash: string) {
  const existing = db.prepare("SELECT id FROM users WHERE email = ?").get(u.email) as { id: string } | undefined;
  if (existing) return existing.id;

  const id = uuid();
  db.prepare(
    `INSERT INTO users (id, name, email, password_hash, sport, bio, city) VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).run(id, u.name, u.email, passwordHash, u.sport, u.bio, u.city);
  return id;
}

function insertPost(userId: string, content: string, daysAgo: number) {
  const id = uuid();
  db.prepare(
    `INSERT INTO posts (id, user_id, content, created_at) VALUES (?, ?, ?, datetime('now', ?))`
  ).run(id, userId, content, `-${daysAgo} days`);
}

function insertConnection(requesterId: string, targetId: string, status: "pending" | "accepted") {
  const exists = db
    .prepare(
      "SELECT id FROM connections WHERE (requester_id = ? AND target_id = ?) OR (requester_id = ? AND target_id = ?)"
    )
    .get(requesterId, targetId, targetId, requesterId);
  if (exists) return;

  const id = uuid();
  db.prepare(`INSERT INTO connections (id, requester_id, target_id, status) VALUES (?, ?, ?, ?)`).run(
    id,
    requesterId,
    targetId,
    status
  );
}

async function seed() {
  console.log("Populando banco com dados de demonstração...");
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  const idByEmail: Record<string, string> = {};
  for (const u of demoUsers) {
    idByEmail[u.email] = upsertUser(u, passwordHash);
  }

  for (const [email, posts] of Object.entries(demoPosts)) {
    const userId = idByEmail[email];
    if (!userId) continue;
    posts.forEach((content, i) => insertPost(userId, content, i * 2 + 1));
  }

  const emails = Object.keys(idByEmail);
  insertConnection(idByEmail[emails[0]], idByEmail[emails[1]], "accepted");
  insertConnection(idByEmail[emails[0]], idByEmail[emails[2]], "accepted");
  insertConnection(idByEmail[emails[3]], idByEmail[emails[4]], "accepted");
  insertConnection(idByEmail[emails[5]], idByEmail[emails[6]], "accepted");
  insertConnection(idByEmail[emails[1]], idByEmail[emails[3]], "pending");
  insertConnection(idByEmail[emails[7]], idByEmail[emails[0]], "pending");

  console.log(`\nPronto! ${demoUsers.length} atletas de demonstração criados.`);
  console.log(`Senha de todos: ${DEMO_PASSWORD}`);
  console.log("E-mails:");
  demoUsers.forEach((u) => console.log(`  - ${u.email}`));
  console.log("\nFaça login com qualquer um desses e-mails + a senha acima para ver o feed populado.");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Erro ao popular o banco:", err);
  process.exit(1);
});