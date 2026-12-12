require("dotenv").config();

const bcrypt = require("bcryptjs");
const { randomUUID } = require("crypto");
const readline = require("readline");
const { databaseRequest } = require("../src/config/supabase");

function question(prompt) {
  const terminal = readline.createInterface({ input: process.stdin, output: process.stdout });
  return new Promise((resolve) => terminal.question(prompt, (answer) => {
    terminal.close();
    resolve(answer.trim());
  }));
}

function hiddenQuestion(prompt) {
  return new Promise((resolve) => {
    const input = process.stdin;
    const output = process.stdout;
    output.write(prompt);
    let answer = "";
    const onData = (chunk) => {
      for (const char of chunk.toString("utf8")) {
        if (char === "\r" || char === "\n") {
          input.off("data", onData);
          if (typeof input.setRawMode === "function") input.setRawMode(false);
          output.write("\n");
          resolve(answer);
        } else if (char === "\u0003") {
          process.exit(1);
        } else if (char === "\u007f" || char === "\b") {
          answer = answer.slice(0, -1);
        } else {
          answer += char;
        }
      }
    };
    if (typeof input.setRawMode === "function") input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function main() {
  const email = (await question("Admin email: ")).toLowerCase();
  const name = await question("Admin display name: ");
  const password = await hiddenQuestion("New password (min 8 characters; hidden): ");
  if (!/^\S+@\S+\.\S+$/.test(email) || !name || password.length < 8) {
    throw new Error("Enter a valid email, a name, and a password with at least 8 characters.");
  }

  const existing = await databaseRequest("users", {
    query: `email=eq.${encodeURIComponent(email)}&select=id&limit=1`
  });
  const password_hash = await bcrypt.hash(password, 12);
  if (existing.length) {
    await databaseRequest("users", {
      method: "PATCH",
      query: `id=eq.${encodeURIComponent(existing[0].id)}&select=id`,
      body: { name, email, password_hash, role: "admin" }
    });
    console.log(`Admin access restored for ${email}.`);
  } else {
    await databaseRequest("users", {
      method: "POST",
      query: "select=id",
      body: { id: randomUUID(), name, email, password_hash, role: "admin" }
    });
    console.log(`Admin account created for ${email}.`);
  }
}

main().catch((error) => {
  console.error(`Admin recovery failed: ${error.message}`);
  process.exitCode = 1;
});
