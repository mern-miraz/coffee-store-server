const express = require("express");
const app = express();
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();
const cors = require("cors");

const port = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const uri = `mongodb://${process.env.DB_USER}:${process.env.DB_PASS}@ac-ihgtwgg-shard-00-00.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-01.1jcz2bl.mongodb.net:27017,ac-ihgtwgg-shard-00-02.1jcz2bl.mongodb.net:27017/?ssl=true&replicaSet=atlas-jb96jr-shard-0&authSource=admin&appName=Cluster0`;

const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

async function run() {
  try {
    const db = client.db("coffee_shop_db");
    const coffeeCollection = db.collection("coffee_items");
    const userCollection = db.collection("user");

    // ── Coffee Routes ──────────────────────────────────────

    app.post("/coffees", async (req, res) => {
      const newCoffee = req.body;
      const result = await coffeeCollection.insertOne(newCoffee);
      res.send(result);
    });

    app.get("/coffees", async (req, res) => {
      const result = await coffeeCollection.find().toArray();
      res.send(result);
    });

    app.get("/coffees/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await coffeeCollection.findOne(query);
      res.send(result);
    });

    app.put("/updateCoffees/:id", async (req, res) => {
      const id = req.params.id;
      const updatedCoffee = req.body;
      const query = { _id: new ObjectId(id) };
      const updatedDoc = { $set: updatedCoffee };
      const result = await coffeeCollection.updateOne(query, updatedDoc);
      res.send(result);
    });

    app.delete("/coffees/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await coffeeCollection.deleteOne(query);
      res.send(result);
    });

    // ── User Routes ────────────────────────────────────────

    app.post("/users", async (req, res) => {
      const user = req.body;
      const result = await userCollection.insertOne(user);
      res.send(result);
    });

    app.get("/users", async (req, res) => {
      const result = await userCollection.find().toArray();
      res.send(result);
    });

    app.patch("/users/sign-in", async (req, res) => {
      const { uid, lastSignInTime } = req.body;
      const filter = { uid };
      const updateDoc = { $set: { lastSignInTime } };
      const result = await userCollection.updateOne(filter, updateDoc);
      res.send(result);
    });

    // ── Delete User (MongoDB only) ─────────────────────────

    app.delete("/users/:id", async (req, res) => {
      const id = req.params.id;
      try {
        const query = { _id: new ObjectId(id) };
        const result = await userCollection.deleteOne(query);
        res.send(result);
      } catch (err) {
        console.error("Delete error:", err);
        res.status(500).json({ error: err.message });
      }
    });

    await client.connect();
    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!",
    );
  } finally {
    // await client.close();
  }
}

run().catch(console.dir);

app.get("/", (req, res) => {
  res.send("Coffee Store Server is running now");
});

app.listen(port, () => {
  console.log(`Coffee Store running on this ${port}`);
});
