const axios = require("axios");
const mongoose = require("mongoose");
const { prepare } = require("../setup/test-helper");
const { Order } = require("../../models/order");

describe("performance under a large order set", () => {

    let userLogin = null;
    let userConfig = null;

  beforeAll(async () => {
    userLogin = await axios.post(prepare("/login"), {
        email: "test@test.com",
        password: "12345"
    });
    const {accessToken} = userLogin.data;
    userConfig = { headers: { Authorization: `Bearer ${accessToken}` } };

    await mongoose.connect(process.env.DB_ENDPOINT);
    await Order.insertMany(
        Array.from({ length: 10000 }, () => ({
            user: userLogin.data.user.id,
            type: "Box1",
            description: "{Test Order}"
        }))
    );
    await mongoose.connection.close();
  }, 60000);

  it("repeated api calls of the large order set", async () => {
    const times = [];
    for (let i = 0; i < 20; i++) {
      const start = Date.now();
      const res = await axios.get(prepare("/orders/user/" + userLogin.data.user.id), userConfig);
      times.push(Date.now() - start);
    }

    times.sort((a, b) => a - b);
    const p95 = times[Math.ceil(0.95 * times.length) - 1];
    console.log("times (ms):", times, "p95:", p95);
    expect(p95).toBeLessThan(1000);
  }, 120000);
});
