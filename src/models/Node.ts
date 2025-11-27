import mongoose, { Schema, Document } from "mongoose";

export type Operation = "+" | "-" | "*" | "/";

export interface INode extends Document {
  parentId?: mongoose.Types.ObjectId;
  operation?: Operation;
  rightNumber?: number;
  value: number;
  userId: mongoose.Types.ObjectId;
  createdAt: Date;
}

const NodeSchema: Schema = new Schema({
  parentId: { type: Schema.Types.ObjectId, ref: "Node" },
  operation: { type: String, enum: ["+", "-", "*", "/"] },
  
  rightNumber: { type: Number },
  value: { type: Number, required: true },
  userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
  createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<INode>("Node", NodeSchema);