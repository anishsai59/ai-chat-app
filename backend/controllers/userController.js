import User from "../model/userSchema.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import { signupSchema, loginSchema } from "../validators/userValidators.js";
import { resetUsageIfNeeded } from "../utils/userUsage.js";


const createToken = (id, email) => {

    if (!process.env.JWT_SECRET) {
        throw new Error("JWT Secret key is Missing")
    }

    const token = jwt.sign({ id, email }, process.env.JWT_SECRET, { expiresIn: "7d" })
    return token;
}

const isProduction = process.env.NODE_ENV === "production";

const cookieOption = {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "lax" : "lax",
    path: "/",
    maxAge: 7 * 24 * 60 * 60 * 1000,
}

export const signup = async (req, res) => {
    try {

        const result = signupSchema.safeParse(req.body)

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            })
        }

        const { name, age, email, password } = result.data;


        const user = await User.findOne({ email })

        if (user) {
            return res.status(409).json({
                message: "Email ID already exist"
            })
        }

        const hashPassword = await bcrypt.hash(password, 12);

        const userCreated = await User.create({
            name,
            age,
            email,
            password: hashPassword
        })



        const token = createToken(userCreated._id, email)

        res.cookie("token", token, cookieOption);

        res.status(201).json({
            message: "User created Sucessfully",
            name,
            age,
            email
        })

    }

    catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Internal Server error"
        })
    }
}

export const login = async (req, res) => {
    try {

        const result = loginSchema.safeParse(req.body)

        if (!result.success) {
            return res.status(400).json({
                message: result.error.issues[0].message
            })
        }

        const { email, password } = result.data;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email, password or some field are missing"
            })
        }

        const existingUser = await User.findOne({ email });

        if (!existingUser) {
            return res.status(401).json({
                message: "Invalid Credentials"
            })
        }

        const isMatch = await bcrypt.compare(password, existingUser.password);

        if (!isMatch) {
            return res.status(401).json({
                message: "Invalid credentials"
            })
        }

        const token = createToken(existingUser._id, email)

        res.cookie("token", token, cookieOption);

        res.status(200).json({
            message: "User logged in sucessfully",
            name: existingUser.name,
            age: existingUser.age,
            email: existingUser.email,
            usage: existingUser.usage
        })
    }
    catch (err) {
        console.log(err)
        res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const logout = async (req, res) => {

    res.clearCookie("token", {
        httpOnly: true,
        secure: isProduction,
        sameSite: isProduction ? "none" : "lax",
        path: "/",
    })

    res.status(200).json({
        message: "User logged out sucessfully"
    })
}

export const profile = async (req, res) => {
    try {
        res.status(200).json({
            name: req.user.name,
            age: req.user.age,
            email: req.user.email,
            usage: req.user.usage
        })
    }
    catch (err) {
        console.log(err)
        res.status(500).json({
            message: "Internal Server Error"
        })
    }
}

export const getUsage = async (req, res) => {
    try {
        await resetUsageIfNeeded(req.user);

        res.status(200).json({
            tokenUsed: req.user.usage.tokenUsed,
            tokenLimit: req.user.usage.tokenLimit,
            totalTokenUsed: req.user.usage.totalTokenUsed,
            resetAt: req.user.usage.resetAt,
        });
    }
    catch (err) {
        console.log(err);
        res.status(500).json({
            message: "Internal Server Error"
        });
    }
}