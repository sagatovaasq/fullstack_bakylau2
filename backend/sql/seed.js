import "dotenv/config";
import pg from "pg";
import bcrypt from "bcryptjs";

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
try {
  const hash = await bcrypt.hash("demo123", 10);
  const userResult = await client.query(
    "INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) ON CONFLICT(email) DO UPDATE SET name=EXCLUDED.name RETURNING id",
    ["Demo Student", "demo@example.com", hash]
  );
  const userId = userResult.rows[0].id;
  const names = ["Оқу", "Жеке", "Жоба", "Маңызды", "Күнделікті"];
  const categoryIds = [];
  for (const name of names) {
    const result = await client.query("INSERT INTO categories(user_id,name) VALUES($1,$2) RETURNING id", [userId, name]);
    categoryIds.push(result.rows[0].id);
  }
  const taskNames = [
    "Fullstack жобасын аяқтау", "REST API тексеру", "Деректер қорын оқу",
    "Презентация дайындау", "Кодты GitHub-қа жүктеу"
  ];
  for (let i = 0; i < taskNames.length; i++) {
    await client.query(
      "INSERT INTO tasks(user_id,category_id,title,description,completed) VALUES($1,$2,$3,$4,$5)",
      [userId, categoryIds[i], taskNames[i], "Демо тапсырма", i === 0]
    );
  }
  console.log("Seed дайын. Демо кіру: demo@example.com / demo123");
} finally { await client.end(); }
