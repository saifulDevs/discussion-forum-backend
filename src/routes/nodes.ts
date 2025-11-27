
import { Router, Request, Response } from "express";
import Node, { INode, Operation } from "../models/Node";
import User, { IUser } from "../models/User";
import { protect, AuthRequest } from "../middleware/auth";
import mongoose from "mongoose";
import { buildTree } from "../utils/tree";
import { deleteChildren } from "../utils/delete";

const router = Router();

// Create a root node
router.post("/", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { value } = req.body;
    const userId = (req.user as IUser).id;

    if (typeof value !== "number") {
      return res.status(400).json({ msg: "Invalid value" });
    }

    const newNode = new Node({
      value,
      userId,
    });

    await newNode.save();
    res.status(201).json(newNode);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Create a reply node
router.post("/:id", protect, async (req: AuthRequest, res: Response) => {
  try {
    const { operation, rightNumber } = req.body;
    const parentId = req.params.id;
    const userId = (req.user as IUser).id;

    if (!mongoose.Types.ObjectId.isValid(parentId)) {
      return res.status(400).json({ msg: "Invalid parent ID" });
    }

    const parentNode = await Node.findById(parentId);
    if (!parentNode) {
      return res.status(404).json({ msg: "Parent node not found" });
    }

    if (
      !operation ||
      !["+", "-", "*", "/"].includes(operation) ||
      typeof rightNumber !== "number"
    ) {
      return res.status(400).json({ msg: "Invalid operation or right number" });
    }

    if (operation === "/" && rightNumber === 0) {
      return res.status(400).json({ msg: "Division by zero" });
    }

    let value: number;
    switch (operation as Operation) {
      case "+":
        value = parentNode.value + rightNumber;
        break;
      case "-":
        value = parentNode.value - rightNumber;
        break;
      case "*":
        value = parentNode.value * rightNumber;
        break;
      case "/":
        value = parentNode.value / rightNumber;
        break;
    }

    const newNode = new Node({
      parentId,
      operation,
      rightNumber,
      value,
      userId,
    });

    await newNode.save();
    res.status(201).json(newNode);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Fetch full computation tree
router.get("/", async (req: Request, res: Response) => {
  try {
    const nodes = await Node.find().populate("userId", "username");
    const tree = buildTree(nodes);
    res.json(tree);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});


// Fetch a single node
router.get("/:id", async (req: Request, res: Response) => {
  try {
    const nodeId = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(nodeId)) {
      return res.status(400).json({ msg: "Invalid node ID" });
    }

    const node = await Node.findById(nodeId).populate("userId", "username");

    if (!node) {
      return res.status(404).json({ msg: "Node not found" });
    }

    res.json(node);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete a node
router.delete("/:id", protect, async (req: AuthRequest, res: Response) => {
  try {
    const nodeId = req.params.id;
    const userId = (req.user as IUser).id;
    const user = await User.findById(userId);

    if (!mongoose.Types.ObjectId.isValid(nodeId)) {
      return res.status(400).json({ msg: "Invalid node ID" });
    }

    const node = await Node.findById(nodeId);

    if (!node) {
      return res.status(404).json({ msg: "Node not found" });
    }

    if (node.userId.toString() !== userId.toString() && !user?.isAdmin) {
      return res.status(401).json({ msg: "Not authorized" });
    }

    // Also delete all children of the node
    await deleteChildren(nodeId);

    await Node.findByIdAndDelete(nodeId);

    res.json({ msg: "Node deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

export default router;
