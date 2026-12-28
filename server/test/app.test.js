const request = require("supertest");
const app = require("../src/app");

describe("CloudOps HTTP API", () => {
  test("GET /api/health returns health status", async () => {
    const response = await request(app).get("/api/health");
    expect(response.status).toBe(200);
    expect(response.body).toEqual({ success: true, status: "Healthy" });
  });

  test("protected resources reject missing JWT", async () => {
    const response = await request(app).get("/api/resources");
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("protected monitoring reject missing JWT", async () => {
    const response = await request(app).get("/api/monitoring");
    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  test("unknown route returns JSON 404", async () => {
    const response = await request(app).get("/api/does-not-exist");
    expect(response.status).toBe(404);
    expect(response.body.success).toBe(false);
  });

  test("invalid bearer JWT is rejected", async () => {
    const response = await request(app)
      .get("/api/resources")
      .set("Authorization", "Bearer invalid.token.value");
    expect(response.status).toBe(401);
  });
});
