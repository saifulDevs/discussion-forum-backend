import mongoose, { Schema, Document } from 'mongoose';

export interface IOperation extends Document {
    rootPostId: mongoose.Types.ObjectId;
    parentOpId?: mongoose.Types.ObjectId;
    userId: mongoose.Types.ObjectId;
    opType: 'add' | 'sub' | 'mul' | 'div';
    leftNumber: number;
    rightNumber: number;
    resultNumber: number;
    createdAt: Date;
}

const OperationSchema: Schema = new Schema({
    rootPostId: { type: Schema.Types.ObjectId, ref: 'RootPost', required: true },
    parentOpId: { type: Schema.Types.ObjectId, ref: 'Operation' },
    userId: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    opType: { type: String, enum: ['add', 'sub', 'mul', 'div'], required: true },
    leftNumber: { type: Number, required: true },
    rightNumber: { type: Number, required: true },
    resultNumber: { type: Number, required: true },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.model<IOperation>('Operation', OperationSchema);
