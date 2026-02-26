const express = require("express");
const cors = require("cors");
require("dotenv").config();
const { Pool } = require("pg");

const app = express();
app.use(cors());
app.use(express.json());

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

function badRequest(res, message) {
  return res.status(400).json({ ok: false, message });
}

function parseId(id) {
  const n = Number(id);
  return Number.isInteger(n) && n > 0 ? n : null;
}

function requireString(v) {
  return typeof v === "string" && v.trim().length > 0;
}

function dbError(res, err) {
  console.error("DB ERROR:", err);
  return res.status(500).json({
    ok: false,
    message: err?.message || String(err),
    code: err?.code,
    detail: err?.detail,
  });
}

// ---------------- HEALTH ----------------
app.get("/ping", (req, res) => res.send("pong"));

app.get("/health", async (req, res) => {
  try {
    const r = await pool.query("select 1 as ok");
    res.json({ ok: true, db: r.rows[0].ok });
  } catch (err) {
    dbError(res, err);
  }
});

// ---------------- AGENTS ----------------

// GET all agents
app.get("/agents", async (req, res) => {
  try {
    const r = await pool.query("select * from agents order by updated_at desc");
    res.json(r.rows);
  } catch (err) {
    dbError(res, err);
  }
});

// CREATE agent
app.post("/agents", async (req, res) => {
  try {
    const { name, apiName, description, role, company, notes, agentType } = req.body;

    if (!requireString(name)) return badRequest(res, "Name required");
    if (!requireString(apiName)) return badRequest(res, "apiName required");

    const r = await pool.query(
      `insert into agents
       (name, api_name, description, role, company, notes, agent_type, status)
       values ($1,$2,$3,$4,$5,$6,$7,'draft')
       returning *`,
      [
        name.trim(),
        apiName.trim(),
        description ?? null,
        role ?? null,
        company ?? null,
        notes ?? null,
        agentType ?? null,
      ]
    );

    res.status(201).json(r.rows[0]);
  } catch (err) {
    dbError(res, err);
  }
});

// UPDATE agent
app.put("/agents/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, "Invalid id");

    const { name, apiName, description, role, company, notes, agentType } = req.body;

    if (!requireString(name)) return badRequest(res, "Name required");
    if (!requireString(apiName)) return badRequest(res, "apiName required");

    const r = await pool.query(
      `update agents
       set name=$1,
           api_name=$2,
           description=$3,
           role=$4,
           company=$5,
           notes=$6,
           agent_type=$7,
           updated_at=now()
       where id=$8
       returning *`,
      [
        name.trim(),
        apiName.trim(),
        description ?? null,
        role ?? null,
        company ?? null,
        notes ?? null,
        agentType ?? null,
        id,
      ]
    );

    if (!r.rows.length) return res.status(404).json({ ok: false, message: "Not found" });
    res.json(r.rows[0]);
  } catch (err) {
    dbError(res, err);
  }
});

// DELETE agent
app.delete("/agents/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, "Invalid id");

    await pool.query("delete from agents where id=$1", [id]);
    res.json({ ok: true });
  } catch (err) {
    dbError(res, err);
  }
});

// ---------------- TOPICS ----------------

// GET topics (with instruction array)
app.get("/agents/:agentId/topics", async (req, res) => {
  try {
    const agentId = parseId(req.params.agentId);
    if (!agentId) return badRequest(res, "Invalid agentId");

    const r = await pool.query(
      `
      select
        t.*,
        coalesce(
          json_agg(ti.text order by ti.position)
          filter (where ti.id is not null),
          '[]'
        ) as instructions
      from topics t
      left join topic_instructions ti on ti.topic_id = t.id
      where t.agent_id=$1
      group by t.id
      order by t.updated_at desc
      `,
      [agentId]
    );

    res.json(r.rows);
  } catch (err) {
    dbError(res, err);
  }
});

// CREATE topic (instructions array)
app.post("/agents/:agentId/topics", async (req, res) => {
  const client = await pool.connect();
  try {
    const agentId = parseId(req.params.agentId);
    if (!agentId) return badRequest(res, "Invalid agentId");

    const { name, apiName, classificationDescription, scope, notes, instructions } = req.body;

    if (!requireString(name)) return badRequest(res, "Name required");
    if (!requireString(apiName)) return badRequest(res, "apiName required");

    const cleanInstructions = (instructions || [])
      .filter((x) => typeof x === "string" && x.trim().length > 0)
      .map((x) => x.trim());

    await client.query("begin");

    const topicR = await client.query(
      `insert into topics
       (agent_id,name,api_name,classification_description,scope,notes,status)
       values ($1,$2,$3,$4,$5,$6,'draft')
       returning *`,
      [
        agentId,
        name.trim(),
        apiName.trim(),
        classificationDescription ?? null,
        scope ?? null,
        notes ?? null,
      ]
    );

    const topic = topicR.rows[0];

    for (let i = 0; i < cleanInstructions.length; i++) {
      await client.query(
        `insert into topic_instructions (topic_id,position,text)
         values ($1,$2,$3)`,
        [topic.id, i + 1, cleanInstructions[i]]
      );
    }

    await client.query("commit");
    res.status(201).json({ ...topic, instructions: cleanInstructions });
  } catch (err) {
    await client.query("rollback");
    dbError(res, err);
  } finally {
    client.release();
  }
});

// UPDATE topic (replace instruction list)
app.put("/topics/:id", async (req, res) => {
  const client = await pool.connect();
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, "Invalid id");

    const { name, apiName, classificationDescription, scope, notes, instructions } = req.body;

    if (!requireString(name)) return badRequest(res, "Name required");
    if (!requireString(apiName)) return badRequest(res, "apiName required");

    const cleanInstructions = (instructions || [])
      .filter((x) => typeof x === "string" && x.trim().length > 0)
      .map((x) => x.trim());

    await client.query("begin");

    const r = await client.query(
      `update topics
       set name=$1,
           api_name=$2,
           classification_description=$3,
           scope=$4,
           notes=$5,
           updated_at=now()
       where id=$6
       returning *`,
      [
        name.trim(),
        apiName.trim(),
        classificationDescription ?? null,
        scope ?? null,
        notes ?? null,
        id,
      ]
    );

    if (!r.rows.length) {
      await client.query("rollback");
      return res.status(404).json({ ok: false, message: "Not found" });
    }

    await client.query("delete from topic_instructions where topic_id=$1", [id]);

    for (let i = 0; i < cleanInstructions.length; i++) {
      await client.query(
        `insert into topic_instructions (topic_id,position,text)
         values ($1,$2,$3)`,
        [id, i + 1, cleanInstructions[i]]
      );
    }

    await client.query("commit");
    res.json({ ...r.rows[0], instructions: cleanInstructions });
  } catch (err) {
    await client.query("rollback");
    dbError(res, err);
  } finally {
    client.release();
  }
});

// DELETE topic
app.delete("/topics/:id", async (req, res) => {
  try {
    const id = parseId(req.params.id);
    if (!id) return badRequest(res, "Invalid id");

    await pool.query("delete from topics where id=$1", [id]);
    res.json({ ok: true });
  } catch (err) {
    dbError(res, err);
  }
});

const port = process.env.PORT || 3001;
app.listen(port, "127.0.0.1", () => {
  console.log(`API running on ${port}`);
});