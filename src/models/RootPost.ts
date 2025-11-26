import mongoose, { Schema, Document } from 'mongoose';

export interface IRootPost extends Document {
    title: string;
    content: string;
    userId: mongoose.Types.ObjectId;
    createdAt: Date;
}

const RootPostSchema: Schema = new Schema({
    title: { type: String, required: true },
    content: { type: String, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IRootPost>('RootPost', RootPostSchema);
