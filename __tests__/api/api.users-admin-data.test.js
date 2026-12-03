const axios = require("axios");
const {prepare, api} = require("../setup/test-helper");

describe("Admin Data Tests", () => {

    let userLogin = null;
    let userConfig = null;
    let adminLogin = null;
    let adminConfig = null;

    beforeAll(async () => {
        // Register and login a user that will add an order
        const response = await axios.post(prepare("/register"), {
            "name": "User New",
            "role": "User",
            "email": "testusernew@test.com",
            "password": "12345",
            "address": "Somewhere 10"
        });
        expect(response.status).toEqual(201);
        userLogin = await axios.post(prepare("/login"), {
            email: "testusernew@test.com",
            password: "12345"
        });
        const {accessToken: userAccessToken} = userLogin.data;
        userConfig = { headers: { Authorization: `Bearer ${userAccessToken}` } };

        // Login admin user 
        adminLogin = await axios.post(prepare("/login"), {
            email: "test@test.com",
            password: "12345"
        });
        const {accessToken} = adminLogin.data;
        adminConfig = { headers: { Authorization: `Bearer ${accessToken}` } };
    });

    it("admin can delete another user's orders", async () => {
        // Insert order
        const insertedResponse = await axios.post(prepare("/order"), {
            "type": "Box1",
            "description": "{Test Order}"
        }, userConfig);

        // Use admin config to delete the user's order
        const deleted = await api.delete(prepare("/order/" + insertedResponse.data._id), adminConfig);
        expect(deleted.status).toEqual(200);

        // Check order is deleted
        const getOrder = await api.get(prepare("/order/" + deleted.data._id), adminConfig);
        expect(getOrder.status).toEqual(404);
    });

    it("admin can update another user's orders", async () => {
        // Insert order
        const insertedResponse = await axios.post(prepare("/order"), {
            "type": "Box1",
            "description": "{Test Order}"
        }, userConfig);

        // Use admin config to update the user's order
        const updated = await api.put(prepare("/order/"), {
            "_id": insertedResponse.data._id,
            "type": "Box2",
            "description": "{Test Order Updated}"
        }, adminConfig);
        expect(updated.status).toEqual(201);

        // Get previously inserted object and check it has been updated
        const getOrder = await api.get(prepare("/order/" + insertedResponse.data._id), adminConfig);
        expect(getOrder.data.type).toEqual("Box2");
        expect(getOrder.data.description).toEqual("{Test Order Updated}");
        expect(getOrder.status).toEqual(200);
    });

    it("admin deleting a user with existing orders should raise error", async () => {
        // Insert order
        const insertedResponse = await axios.post(prepare("/order"), {
            "type": "Box1",
            "description": "{Test Order}"
        }, userConfig);
        expect(insertedResponse.status).toEqual(201);

        // Check that the user has orders
        const userOrders = await api.get(prepare("/orders/user/" + userLogin.data.user.id), adminConfig);
        expect(userOrders.status).toEqual(200);
        expect(userOrders.data.length).toBeGreaterThan(0);

        // Attempt to delete the user
        const deleteUserResponse = await api.delete(prepare("/user/" + userLogin.data.user.id), adminConfig);
        expect(deleteUserResponse.status).toEqual(400);
        expect(deleteUserResponse.data.message).toEqual("User has existing orders. Delete orders first.");

        // Check that the user still exists
        const getUserResponse = await api.get(prepare("/user/" + userLogin.data.user.id), adminConfig);
        expect(getUserResponse.data.email).toEqual(userLogin.data.user.email);
        expect(getUserResponse.status).toEqual(200);
    });

});