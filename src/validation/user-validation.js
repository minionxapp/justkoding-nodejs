import * as z from 'zod'

export const registerUserValidation = z.object({
    fullname: z.string().min(6, "Fullname minimal 6 karakter"),
    username: z.string().min(6, "Username minimal 6 karakter"),
    email: z.email("Email harus berformat email example@mail.com"),
    password: z.string().min(8, "Password minimal 8 karakter"),
})

export const loginUserValidation = z.object({
    email: z.email("Email harus berformat email example@mail.com"),
    password: z.string().min(8, "Password minimal 8 karakter"),
})
// export {
//     userSchema 
// }
//import { z, ZodType } from "zod";

// export class AkademiValidation {
//     static readonly CREATE: ZodType = z.object({
//         kode: z.string().min(1).max(30),
//         nama: z.string().min(1).max(100),
//         aktive: z.string().min(1).max(30),
//     })
