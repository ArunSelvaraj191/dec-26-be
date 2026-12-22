// console.log("Welcome to Node Js Application");
// console.log("Hi, AjayKumar!");
// console.log("Hello Akila");
// console.log("Hello Faiza");

// import express from "express";
const express = require("express");
const dotenv = require("dotenv");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcrypt");
const User = require("./models/userModel");

dotenv.config();
const app = express();

app.use(cors());
app.use(express.json());

const PORT = process.env.PORT;
const MONGODB_URL = process.env.MONGODB_URL;

console.log("MONGODB_URL ::::", MONGODB_URL);

mongoose
  .connect(MONGODB_URL)
  .then(() => {
    console.log("Mongo DB connected!");
  })
  .catch((error) => {
    console.log("error =>", error);
    return new Error(error);
  });
console.log("PORT =>", PORT);

app.get("/", (req, res) => {
  res.send("Response from node js");
});

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    console.log(">>>>", email, password);
    const userExist = await User.findOne({ email });
    console.log("userExist ::::", userExist);
    if (!userExist) {
      return res.status(401).json({ message: "User not exist!" });
    }
    // if (password == userExist.password) {
    //   return res.json({ message: "User login successfully!" });
    // }
    const passwordCompare = await bcrypt.compare(password, userExist.password);
    if (!passwordCompare) {
      return res.status(401).json({ message: "Password not valid!" });
    }
    console.log("Password compare ::", passwordCompare);
    return res.json({ message: "User login successfully!" });
  } catch (error) {
    res.status(500).json({ error });
  }
});

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;
    const userExist = await User.findOne({ email });
    if (userExist?.email == email) {
      return res.status(400).json({ message: "User already exist" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const result = {
      ...req.body,
      password: hashedPassword,
    };
    const user = await User.create(result);
    return res.json({ message: "User created", user });
  } catch (error) {
    res.status(500).json({ error });
  }
});

app.listen(PORT, () => {
  console.log(`Server is running on ${PORT}`);
});
