
import request from "supertest";
import app from "../app";
import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";
import User from "../models/User";
import Node from "../models/Node";
import jwt from "jsonwebtoken";

let mongoServer: MongoMemoryServer;
let token: string;
let userId: string;

beforeAll(async () => {
  mongoServer = await MongoMemoryServer.create();
  const mongoUri = mongoServer.getUri();
  await mongoose.connect(mongoUri);

  const user = await User.create({
    username: "testuser",
    passwordHash: "password",
  });
  userId = user._id;
  token = jwt.sign({ id: userId, isAdmin: false }, process.env.JWT_SECRET || "secret");
});

afterAll(async () => {
  await mongoose.disconnect();
  await mongoServer.stop();
});

beforeEach(async () => {
  await Node.deleteMany({});
});

describe("Nodes API", () => {
  it("should create a root node", async () => {
    const res = await request(app)
      .post("/api/nodes")
      .set("Authorization", `Bearer ${token}`)
      .send({ value: 50 });
    expect(res.statusCode).toEqual(201);
    expect(res.body.value).toEqual(50);
  });

  it("should create a reply node", async () => {
    const rootNode = await Node.create({ value: 50, userId });
    const res = await request(app)
      .post(`/api/nodes/${rootNode._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ operation: "+", rightNumber: 20 });
    expect(res.statusCode).toEqual(201);
    expect(res.body.value).toEqual(70);
  });

  it("should not create a reply node with division by zero", async () => {
    const rootNode = await Node.create({ value: 50, userId });
    const res = await request(app)
      .post(`/api/nodes/${rootNode._id}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ operation: "/", rightNumber: 0 });
    expect(res.statusCode).toEqual(400);
  });

  it("should fetch the full computation tree", async () => {
    const rootNode = await Node.create({ value: 50, userId });
    await Node.create({
      parentId: rootNode._id,
      operation: "+",
      rightNumber: 20,
      value: 70,
      userId,
    });
    const res = await request(app).get("/api/nodes");
    expect(res.statusCode).toEqual(200);
    expect(res.body.length).toEqual(1);
    expect(res.body[0].children.length).toEqual(1);
  });

  it("should delete a node", async () => {
    const rootNode = await Node.create({ value: 50, userId });
    const res = await request(app)
      .delete(`/api/nodes/${rootNode._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toEqual(200);
  });

  it("should not delete a node if not the creator", async () => {
    const anotherUser = await User.create({
      username: "anotheruser",
      passwordHash: "password",
    });
    const rootNode = await Node.create({ value: 50, userId: anotherUser._id });
    const res = await request(app)
      .delete(`/api/nodes/${rootNode._id}`)
      .set("Authorization", `Bearer ${token}`);
    expect(res.statusCode).toEqual(401);
  });
});
