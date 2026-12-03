const axios = require("axios");
const { prepare, api } = require("../setup/test-helper");

describe("Input validation for API endpoints", () => {
    
    let userConfig = null;

    beforeAll(async () => {
        login = await axios.post(prepare("/login"), {
            email: "testuser@test.com",
            password: "12345"
        });
        const {accessToken} = login.data;
        userConfig = { headers: { Authorization: `Bearer ${accessToken}` } };
    });

    it("rejects malformed JSON", async () => {
        const res = await api.post(prepare("/order"), '{{**"type":"Box2", ""', {
            headers: { ...userConfig.headers, "Content-Type": "application/json" },
        });
        expect(res.status).toEqual(400);
        console.log(res);
        expect(res.statusText).toEqual("Bad Request");
    });

    it("rejects when body of request is not JSON", async () => {
        const res = await api.post(prepare("/order"), '{{**"type":"Box2", ""', userConfig);
        expect(res.status).toEqual(415);
        expect(res.data.message).toEqual("Content-Type must be application/json.");
    });
});
    