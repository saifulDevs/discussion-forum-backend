import mongoose, { Schema, Document } from 'mongoose';

export interface IComment extends Document {
    rootPostId: mongoose.Types.ObjectId;
    parentId?: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    content: string;
    createdAt: Date;
}

const CommentSchema: Schema = new Schema({
    rootPostId: { type: Schema.Types.ObjectId, ref: 'RootPost', required: true },
    parentId: { type: Schema.Types.ObjectId, ref: 'Comment' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    content: { type: String, required: true },
    createdAt: { type: Date, default: Date.now },
});

// Index for faster lookups
CommentSchema.index({ rootPostId: 1 });
CommentSchema.index({ parentId: 1 });

export default mongoose.model<IComment>('Comment', CommentSchema);
