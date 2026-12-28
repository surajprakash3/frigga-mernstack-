const swaggerJsdoc = require("swagger-jsdoc");

const options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "CloudOps API",
      version: "1.0.0",
      description: "Cloud resource management, monitoring, incidents, alerts, administration and activity API"
    },
    servers: [{ url: "/" }],
    paths: {
      "/api/health": {
        get: { summary: "Health check", responses: { "200": { description: "Service healthy" } } }
      },
      "/api/auth/register": {
        post: { summary: "Register user", security: [], responses: { "201": { description: "Registered" }, "400": { description: "Invalid input" }, "409": { description: "Duplicate email" } } }
      },
      "/api/auth/login": {
        post: { summary: "Login", security: [], responses: { "200": { description: "Authenticated" }, "401": { description: "Invalid credentials" } } }
      },
      "/api/auth/me": {
        get: { summary: "Current user", responses: { "200": { description: "Current user" }, "401": { description: "Unauthorized" } } }
      },
      "/api/resources": {
        get: { summary: "List resources", parameters: [
          { name: "search", in: "query", schema: { type: "string" } },
          { name: "status", in: "query", schema: { type: "string" } },
          { name: "type", in: "query", schema: { type: "string" } },
          { name: "page", in: "query", schema: { type: "integer", minimum: 1 } },
          { name: "limit", in: "query", schema: { type: "integer", minimum: 1, maximum: 100 } }
        ], responses: { "200": { description: "Resources" }, "401": { description: "Unauthorized" } } },
        post: { summary: "Create resource", responses: { "201": { description: "Created" }, "400": { description: "Invalid input" } } }
      },
      "/api/monitoring": { get: { summary: "Current simulated monitoring", responses: { "200": { description: "Monitoring data" } } } },
      "/api/incidents": { get: { summary: "List incidents", responses: { "200": { description: "Incidents" } } }, post: { summary: "Create incident", responses: { "201": { description: "Created" } } } },
      "/api/alerts": { get: { summary: "List alerts", responses: { "200": { description: "Alerts" } } } },
      "/api/admin/dashboard": { get: { summary: "Admin dashboard", responses: { "200": { description: "Statistics" }, "403": { description: "Forbidden" } } } },
      "/api/admin/users": { get: { summary: "Admin user list", responses: { "200": { description: "Users" }, "403": { description: "Forbidden" } } } },
      "/api/activity": { get: { summary: "Authorized activity logs", responses: { "200": { description: "Activity" } } } }
    },
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" }
      }
    },
    security: [{ bearerAuth: [] }]
  },
  apis: ["./src/**/*.js"]
};

module.exports = swaggerJsdoc(options);
