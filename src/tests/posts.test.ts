import request from 'supertest';
import app from '../app';
import mongoose from 'mongoose';
import { MongoMemoryServer } from 'mongodb-memory-server';
import User from '../models/User';
import RootPost from '../models/RootPost';

let mongoServer: MongoMemoryServer;

beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    const uri = mongoServer.getUri();
    await mongoose.connect(uri);
});

afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
});

afterEach(async () => {
    await User.deleteMany({});
    await RootPost.deleteMany({});
});

describe('Posts API', () => {
    it('should return 200 and empty list for unregistered users', async () => {
        const res = await request(app).get('/api/posts');
        expect(res.status).toBe(200);
        expect(Array.isArray(res.body)).toBe(true);
        expect(res.body.length).toBe(0);
    });

    it('should return 401 when creating post without auth', async () => {
        const res = await request(app).post('/api/posts').send({ title: 'Test', content: 'Content' });
        expect(res.status).toBe(401);
    });

    it('should create a post when authorized', async () => {
        // 1. Register
        const authRes = await request(app).post('/api/auth/register').send({
            username: 'testuser',
            password: 'password123'
        });
        const token = authRes.body.token;

        // 2. Create Post
        const res = await request(app)
            .post('/api/posts')
            .set('Authorization', `Bearer ${token}`)
            .send({ title: 'My Post', content: 'Hello World' });

        expect(res.status).toBe(201);
        expect(res.body.title).toBe('My Post');
        expect(res.body.content).toBe('Hello World');
        expect(res.body.userId).toBeDefined();
    });
});
