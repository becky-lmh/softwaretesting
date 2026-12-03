const express = require("express");
const request = require("supertest");

// set up the app with the endpoint but no db connection
const app = express();
app.use(express.json());
require("../../endpoints/users")(app);
require("../../endpoints/orders")(app);


describe("Database connection failure", () => {
  it("POST login handles DB failure", async () => {
    const res = await request(app).post("/login")
        .send({
            email: "test@test.com",
            password: "12345"
        })
          .timeout(3000);
      console.log(res);
      expect(res.status).toEqual(503);
      expect(res.body.message).toEqual("Service unavailable: database connection lost.");
  });
});
