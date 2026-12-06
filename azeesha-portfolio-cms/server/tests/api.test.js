import test from "node:test";
import assert from "node:assert/strict";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test_secret_key_for_portfolio_api_tests";
process.env.ADMIN_EMAIL = "006248bectf24@student.iiu.edu.pk";
process.env.ADMIN_PASSWORD = await bcrypt.hash("3740277201284", 8);

const { createApp } = await import("../src/app.js");
const { Admin, Blog, Education, Experience, Message, Project, Skill } = await import(
  "../src/models/index.js"
);

/**
 * Lightweight in-memory mock helper for Mongoose Model methods so API endpoint tests
 * verify Express routing, auth, validation, and CRUD without requiring a live MongoDB server.
 */
function attachMemoryStore(Model, initialDocs = []) {
  const store = [...initialDocs];

  const matchQuery = (doc, query = {}) =>
    Object.entries(query).every(([key, val]) => {
      if (val && typeof val === "object" && "$ne" in val) {
        return doc[key] !== val.$ne;
      }
      if (val instanceof RegExp) {
        return Array.isArray(doc[key]) ? doc[key].some((v) => val.test(v)) : val.test(doc[key]);
      }
      return String(doc[key]) === String(val);
    });

  const makeChain = (rows) => ({
    _rows: [...rows],
    sort() {
      return this;
    },
    limit(n) {
      this._rows = this._rows.slice(0, n);
      return this;
    },
    select() {
      return this;
    },
    then(resolve, reject) {
      return Promise.resolve(this._rows).then(resolve, reject);
    }
  });

  Model.find = (query = {}) => makeChain(store.filter((d) => matchQuery(d, query)));
  Model.findOne = async (query = {}) => store.find((d) => matchQuery(d, query)) || null;
  Model.countDocuments = async (query = {}) => store.filter((d) => matchQuery(d, query)).length;
  Model.create = async (data) => {
    const doc = {
      _id: new mongoose.Types.ObjectId().toString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      published: true,
      ...data
    };
    store.push(doc);
    return doc;
  };
  Model.findByIdAndUpdate = async (id, data) => {
    const idx = store.findIndex((d) => String(d._id) === String(id));
    if (idx === -1) return null;
    store[idx] = { ...store[idx], ...data, updatedAt: new Date().toISOString() };
    return store[idx];
  };
  Model.findByIdAndDelete = async (id) => {
    const idx = store.findIndex((d) => String(d._id) === String(id));
    if (idx === -1) return null;
    const [removed] = store.splice(idx, 1);
    return removed;
  };

  return store;
}

let server;
let baseUrl;
let token;

test.before(async () => {
  attachMemoryStore(Admin, [
    {
      _id: new mongoose.Types.ObjectId().toString(),
      email: process.env.ADMIN_EMAIL,
      passwordHash: process.env.ADMIN_PASSWORD,
      role: "admin"
    }
  ]);
  attachMemoryStore(Project, []);
  attachMemoryStore(Skill, []);
  attachMemoryStore(Experience, []);
  attachMemoryStore(Education, []);
  attachMemoryStore(Blog, []);
  attachMemoryStore(Message, []);

  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, "127.0.0.1", () => {
      const { port } = server.address();
      baseUrl = `http://127.0.0.1:${port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

test("GET / and GET /api/health return service ok", async () => {
  const rootRes = await fetch(`${baseUrl}/`);
  assert.equal(rootRes.status, 200);
  const rootBody = await rootRes.json();
  assert.equal(rootBody.status, "ok");

  const res = await fetch(`${baseUrl}/api/health`);
  assert.equal(res.status, 200);
  const body = await res.json();
  assert.equal(body.status, "ok");
});

test("POST /api/auth/login rejects invalid credentials and accepts valid owner login", async () => {
  const badRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Forwarded-For": "203.0.113.10"
    },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: "wrong-password" })
  });
  assert.equal(badRes.status, 401);

  const okRes = await fetch(`${baseUrl}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email: process.env.ADMIN_EMAIL, password: "3740277201284" })
  });
  assert.equal(okRes.status, 200);
  const data = await okRes.json();
  assert.ok(data.token);
  assert.equal(data.admin.email, process.env.ADMIN_EMAIL);
  token = data.token;
});

test("Protected admin routes reject unauthenticated requests", async () => {
  const res = await fetch(`${baseUrl}/api/admin/projects`);
  assert.equal(res.status, 401);
});

test("Admin can create, read, update, publish/unpublish, and delete projects", async () => {
  // Create published project
  const createRes = await fetch(`${baseUrl}/api/admin/projects`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: "Test Portfolio CMS",
      category: "Full Stack",
      description: "Full stack CMS test project",
      challenges: "Solved route ordering bug",
      stack: ["React", "Express", "MongoDB"],
      published: true
    })
  });
  assert.equal(createRes.status, 201);
  const created = await createRes.json();
  assert.equal(created.title, "Test Portfolio CMS");

  // Public content endpoint returns published project
  const pubRes = await fetch(`${baseUrl}/api/content/projects`);
  assert.equal(pubRes.status, 200);
  const pubList = await pubRes.json();
  assert.equal(pubList.length, 1);

  // Single project details endpoint returns the project
  const detailRes = await fetch(`${baseUrl}/api/content/projects/${created._id}`);
  assert.equal(detailRes.status, 200);
  const detail = await detailRes.json();
  assert.equal(detail.challenges, "Solved route ordering bug");

  // Update project to unpublished
  const updateRes = await fetch(`${baseUrl}/api/admin/projects/${created._id}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ ...created, published: false, title: "Updated Draft Project" })
  });
  assert.equal(updateRes.status, 200);
  const updated = await updateRes.json();
  assert.equal(updated.published, false);

  // Public list hides unpublished project
  const pubAfter = await (await fetch(`${baseUrl}/api/content/projects`)).json();
  assert.equal(pubAfter.length, 0);

  // Delete project
  const delRes = await fetch(`${baseUrl}/api/admin/projects/${created._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(delRes.status, 200);
});

test("Contact form validates input, stores messages, and admin inbox lists & deletes them", async () => {
  // Invalid short message rejected
  const invalidRes = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Recruiter",
      email: "recruiter@example.com",
      subject: "Hi",
      message: "Short"
    })
  });
  assert.equal(invalidRes.status, 400);

  // Valid message saved
  const validRes = await fetch(`${baseUrl}/api/contact`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      name: "Recruiter",
      email: "recruiter@example.com",
      subject: "Interview Invitation",
      message: "We would love to discuss your full-stack portfolio project."
    })
  });
  assert.equal(validRes.status, 201);

  // Admin inbox route is NOT shadowed by /api/admin/:type
  const inboxRes = await fetch(`${baseUrl}/api/admin/messages`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(inboxRes.status, 200);
  const inbox = await inboxRes.json();
  assert.equal(inbox.length, 1);
  assert.equal(inbox[0].subject, "Interview Invitation");

  // Overview endpoint returns accurate counts
  const overviewRes = await fetch(`${baseUrl}/api/admin/overview`, {
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(overviewRes.status, 200);
  const overview = await overviewRes.json();
  assert.equal(overview.counts.messages, 1);
  assert.equal(overview.counts.unreadMessages, 1);

  // Reply endpoint validates empty text and unconfigured SMTP cleanly
  const emptyReplyRes = await fetch(`${baseUrl}/api/admin/messages/${inbox[0]._id}/reply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ replyText: "   " })
  });
  assert.equal(emptyReplyRes.status, 400);

  const unconfiguredReplyRes = await fetch(`${baseUrl}/api/admin/messages/${inbox[0]._id}/reply`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ replyText: "Thanks for reaching out!" })
  });
  assert.equal(unconfiguredReplyRes.status, 503);

  // Delete message
  const delMsgRes = await fetch(`${baseUrl}/api/admin/messages/${inbox[0]._id}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` }
  });
  assert.equal(delMsgRes.status, 200);
});

test("API docs, blog slug lookup, image upload validation, and 404 unknown type behave properly", async () => {
  const docsRes = await fetch(`${baseUrl}/api/docs`);
  assert.equal(docsRes.status, 200);
  const docs = await docsRes.json();
  assert.ok(Array.isArray(docs.endpoints) && docs.endpoints.length >= 15);

  const blogCreateRes = await fetch(`${baseUrl}/api/admin/blogs`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      title: "Portfolio Architecture Notes",
      excerpt: "REST API and React CMS notes",
      content: "# Architecture\n\nBuilt with React, Express, and MongoDB.",
      tags: ["React", "Express"],
      published: true
    })
  });
  assert.equal(blogCreateRes.status, 201);
  const createdBlog = await blogCreateRes.json();
  assert.equal(createdBlog.slug, "portfolio-architecture-notes");

  const blogFetchRes = await fetch(`${baseUrl}/api/content/blogs/portfolio-architecture-notes`);
  assert.equal(blogFetchRes.status, 200);

  const badUploadRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({ image: "not-a-data-uri" })
  });
  assert.equal(badUploadRes.status, 400);

  const okUploadRes = await fetch(`${baseUrl}/api/admin/upload`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify({
      image: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=="
    })
  });
  assert.equal(okUploadRes.status, 201);

  const unknownTypeRes = await fetch(`${baseUrl}/api/content/unknown`);
  assert.equal(unknownTypeRes.status, 404);
});
