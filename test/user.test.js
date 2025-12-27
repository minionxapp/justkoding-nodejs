
import supertest from "supertest";
import { app } from "../server.js";
import { UtilTest } from './test-util.js'
import prisma from '../src/prisma/prisma.js'
import bcrypt from 'bcrypt'

describe("POST /api/auth/register", function () {

    beforeEach(async () => {
        await UtilTest.createUser()
    })

    afterEach(async () => {
        await UtilTest.deleteUser()
    })


    it('should register new user', async () => {
        const response = await supertest(app)
            .post('/api/auth/register')
            .send({
                username: "test1234",
                fullname: "Test 1234",
                email: "test1234@mail.com",
                password: "rahasia123"
            });
        // console.log('should register new user')
        // console.log(JSON.stringify(response))
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBeDefined()
        expect(response.body.data.username).toBe("test1234")
        // expect(response.text.message).toBeDefined();
        //hapus user yang di register
        const responseDelete = await prisma.user.delete({
            where: {
                username: "test1234",
            }
        })
    })


    it('should cannot register new user username,fullname,email,password is null', async () => {
        // console.log('should cannot register new user')
        const response = await supertest(app)
            .post('/api/auth/register')
            .send({
                username: "",
                fullname: "",//"Test aja",
                email: "",
                password: ""
            });
        expect(response.status).toBe(400);
        expect(response.error).toBeDefined();
        expect(response.error.text).toContain('Username minimal 6 karakter')
        expect(response.error.text).toContain('Fullname minimal 6 karakter')
        expect(response.error.text).toContain('Password minimal 8 karakter')
        expect(response.error.text).toContain('Email harus berformat email example@mail.com')
    })

    it('should cannot register new user email wrong format', async () => {
        const response = await supertest(app)
            .post('/api/auth/register')
            .send({
                username: "test1234",
                fullname: "Test 1234",
                email: "test1234@mail",
                password: "rahasia123"
            });
        // console.log(response.error.text)
        expect(response.status).toBe(400);
        expect(response.error.text).toContain('Email harus berformat email example@mail.com')
    })

    it('should cannot register new user password < 8 char ', async () => {
        const response = await supertest(app)
            .post('/api/auth/register')
            .send({
                username: "test1234",
                fullname: "Test 1234",
                email: "test1234@mail.com",
                password: "raha"
            });
        // console.log(response.error.text)
        expect(response.status).toBe(400);
        expect(response.error.text).toContain('Password minimal 8 karakter')
    })


})

describe("POST /api/auth/login", function () {
    beforeEach(async () => {
        await UtilTest.createUser()
    })

    afterEach(async () => {
        await UtilTest.deleteUser()
    })
    it('should login', async () => {
        const response = await supertest(app)
            .post('/api/auth/login')
            .send({
                email: "test@mail.com",//pake dari beforeEach
                password: "rahasia123"
            });
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBeDefined()
        expect(response.body.data.username).toBe("test")
        expect(response.body.token).toBeDefined()
        expect(response.body.refresh_token).toBeDefined()
    })

    it('should cannot login invalid password', async () => {
        const response = await supertest(app)
            .post('/api/auth/login')
            .send({
                email: "test@mail.com",//pake dari beforeEach
                password: "rahasia1231"
            });
        expect(response.status).toBe(400);
        expect(response.error).toBeDefined()
        expect(response.error.text).toContain("Invalid User")
    })

    it('shoud cannot login invalid email', async () => {
        const response = await supertest(app)
            .post('/api/auth/login')
            .send({
                email: "test2@mail.com",//pake dari beforeEach
                password: "rahasia123"
            });
        expect(response.status).toBe(400);
        expect(response.error).toBeDefined()
        expect(response.error.text).toContain("Email belum terdaftar")
    })

    it('shoud cannot login invalid email or password null', async () => {
        const response = await supertest(app)
            .post('/api/auth/login')
            .send({
                email: "",//pake dari beforeEach
                password: ""
            });
        expect(response.status).toBe(500);
        expect(response.error).toBeDefined()
        expect(response.error.text).toContain("server down")
    })
})

describe("GET /api/user", function () {
    beforeEach(async () => {
        await UtilTest.createUser()
    })

    afterEach(async () => {
        await UtilTest.deleteUser()
    })
    it('should can get new user ', async () => {
        const response = await supertest(app)
            .get('/api/user/test')
        expect(response.status).toBe(200);
        expect(response.body.data.id).toBeDefined()
        expect(response.body.data.username).toBe("test")
        expect(response.body.data.fullname).toBe("Test aja")
        expect(response.body.data.email).toBe("test@mail.com")
    })

    it('should cannot get new user ', async () => {
        const response = await supertest(app)
            .get('/api/user/test2')
        expect(response.status).toBe(404);
        expect(response.error.text).toBeDefined()
        expect(response.error.text).toContain("Username tidak ditemukan")
    })
})