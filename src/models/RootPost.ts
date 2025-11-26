import mongoose, { Schema, Document } from 'mongoose';

export interface IRootPost extends Document {
    startNumber: number;
    userId: mongoose.Types.ObjectId;
    createdAt: Date;
}

const RootPostSchema: Schema = new Schema({
    startNumber: { type: Number, required: true },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IRootPost>('RootPost', RootPostSchema);
