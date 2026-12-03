const axios = require("axios");
const {prepare, api} = require("../setup/test-helper");

describe("Admin User Tests", () => {

  let adminConfig = null;
  let userLogin = null;
  let userToDeleteLogin = null;
  let adminLogin = null;
  let admin2Login = null;

  beforeAll(async () => {

    // Login all related users.

    userLogin = await axios.post(prepare("/login"), {
      email: "testuser@test.com",
      password: "12345"
    });

    userToDeleteLogin = await axios.post(prepare("/login"), {
      email: "testusertodelete@test.com",
      password: "12345"
    });

    adminLogin = await axios.post(prepare("/login"), {
      email: "test@test.com",
      password: "12345"
    });

    admin2Login = await axios.post(prepare("/login"), {
      email: "test2@test.com",
      password: "12345"
    });

    const {accessToken} = adminLogin.data;
    // Note we use JWT authentication for the API,
    // therefore we need to authenticate our request for the test.
    adminConfig = {
      headers: { Authorization: `Bearer ${accessToken}` }
    }  
  });

  it("should get all users", async () => {
    const response = await axios.get(prepare("/users"), adminConfig);
    expect(response.status).toEqual(200);
  });

  it("should get posted orders", async () => {
    // Get all orders of user.
    const response = await axios.get(prepare("/orders/all"), adminConfig);
    expect(response.status).toEqual(200);
  });

  it("should get orders of another user", async () => {
    // Get all orders of user.
    const {id} = userLogin.data.user;
    const response = await axios.get(prepare("/orders/user/" + id), adminConfig);
    expect(response.status).toEqual(200);
  });

    it("should get user info of another user", async () => {
      const { id } = userLogin.data.user;
      const response = await axios.get(prepare("/user/" + id), adminConfig);
      expect(response.data.email).toEqual(userLogin.data.user.email);
      expect(response.status).toEqual(200);
  });

  it("should hit admin user error", async () => {
    // nouser is a bad request, so an error is expected
    const res = await api.get(prepare("/user/nouser"), adminConfig);
    expect(res.status).toEqual(400);
  });


  it("should add an order", async () => {
    // Insert order.
    const insertedOrderResponse = await axios.post(prepare("/order"), {
      "type": "Box2",
      "description": "{Test Order}"
    }, adminConfig);

    const {_id} = insertedOrderResponse.data;
    
    // Get previously inserted object and check.
    const responseOrders = await axios.get(prepare("/order/" + _id), adminConfig);
    expect(responseOrders.data.type).toEqual("Box2");
  });

  it("should delete a simple user", async () => {
    const response = await axios.delete(prepare("/user/" + userToDeleteLogin.data.user.id), adminConfig);
    expect(response.status).toEqual(200);

  });

  it("should fail to delete an admin user", async () => {
    const res = await api.delete(prepare("/user/" + admin2Login.data.user.id), adminConfig);
    // Unauthorized.
    expect(res.status).toEqual(403);
  });
  
  // Other potential cases for testing. Leaving this as TODO.
  // it("should update credentials", async () => {
  //   expect(true).toEqual(true);
  // });

  // it("should fail updating credentials of another user", async () => {
  //   expect(true).toEqual(true);
  // });
});