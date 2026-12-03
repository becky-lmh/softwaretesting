const { Order } = require("../../models/order");

describe("Order schema validation", () => {
  it("rejects types that are not in the enum", () => {
    const err = new Order({
      type: "Box3"
    }).validateSync();
    expect(err.errors.type.kind).toEqual("enum");
  });

  it("defaults to Box1 when type is missing", () => {
    expect(new Order({}).type).toEqual("Box1");
  });
});
