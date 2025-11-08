const express = require("express");
const app = express();
const cors = require("cors");
const port = process.env.PORT || 3000;
const { MongoClient, ServerApiVersion, ObjectId } = require("mongodb");
require("dotenv").config();

const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASSWORD}@myfirstcluster.agauwwe.mongodb.net/?appName=MyFirstCluster`;

// Middleware
app.use(cors());
app.use(express.json());

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
  serverApi: {
    version: ServerApiVersion.v1,
    strict: true,
    deprecationErrors: true,
  },
});

// Server Entrypoint
app.get("/", (req, res) => {
  res.send("Hello From Smart Deals Server");
});

async function run() {
  try {
    await client.connect();
    const db = client.db("smartDealsDB");
    const productsCollection = db.collection("products");
    const bidsCollection = db.collection("bids");
    const usersCollection = db.collection("users");

    // Saving user to db
    app.post("/users", async (req, res) => {
      const newUser = req.body;
      const query = { email: req.body.email };
      const existingUser = usersCollection.findOne(query);
      if (existingUser) {
        res.send({ message: "User already exists in DB" });
      } else {
        const result = await usersCollection.insertOne(newUser);
        res.send(result);
      }
    });

    // Posting Products
    app.post("/products", async (req, res) => {
      const product = req.body;
      const result = await productsCollection.insertOne(product);

      res.send(result);
    });

    // LATEST PRODUCTS
    app.get("/latestProducts", async (req, res) => {
      const cursor = productsCollection
        .find()
        .limit(6)
        .sort({ created_at: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    // Updating Product with Id
    app.patch("/products/:id", async (req, res) => {
      const id = req.params.id;
      const updatedProduct = req.body;
      const query = { _id: new ObjectId(id) };
      const update = {
        $set: updatedProduct,
      };
      const result = await productsCollection.updateOne(query, update);
      res.send(result);
    });

    // Deleting product With Id
    app.delete("/products/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.deleteOne(query);

      res.send(result);
    });

    // Getting All Products
    app.get("/products", async (req, res) => {
      const email = req.query.email;
      const query = {};
      if (email) {
        query.email = email;
      }
      const cursor = productsCollection.find(query);
      // .sort({ price_min: -1 })
      // .skip(2)
      // .project({ title: 1, category: 1, price_max: 1, image: 1 });

      const result = await cursor.toArray();
      res.send(result);
    });

    // Getting Single Product
    app.get("/product/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await productsCollection.findOne(query);

      res.send(result);
    });

    // Creating bids
    app.post("/bids", async (req, res) => {
      const newBid = req.body;
      const result = await bidsCollection.insertOne(newBid);
      res.send(result);
    });

    // // Delete bids
    // app.delete("/bid/:id", async (req, res) => {
    //   const id = req.params.id;
    //   const query = { _id: id };
    //   const result = await bidsCollection.deleteOne(query);
    //   res.send(result);
    // });

    // DELETE BIDS by ID
    app.delete("/bid/:id", async (req, res) => {
      const id = req.params.id;
      const query = { _id: new ObjectId(id) };
      const result = await bidsCollection.deleteOne(query);
      res.send(result);
    });

    // Delete All
    app.delete("/mybids/deleteAll", async (req, res) => {
      const userEmail = req.query.email;
      const query = { buyer_email: userEmail };
      const result = bidsCollection.deleteMany(query);
      res.send(result);
    });

    // Getting my bids
    app.get("/bids", async (req, res) => {
      const buyer_name = req.query.buyer_name;
      const query = {};
      if (buyer_name) {
        query.buyer_name = buyer_name;
      }

      const cursor = bidsCollection.find(query);
      const result = await cursor.toArray();

      res.send(result);
    });

    // GETTING MYBIDS
    app.get("/mybids", async (req, res) => {
      const userEmail = req.query.email;
      const cursor = bidsCollection.find({ buyer_email: userEmail });
      const result = await cursor.toArray();
      res.send(result);
    });

    // Getting single bid by id
    app.get("/bid/:productId", async (req, res) => {
      const id = req.params.productId;
      const query = { productId: id };
      const cursor = bidsCollection.find(query).sort({ bid_price: -1 });
      const result = await cursor.toArray();
      res.send(result);
    });

    await client.db("admin").command({ ping: 1 });
    console.log(
      "Pinged your deployment. You successfully connected to MongoDB!"
    );
  } finally {
  }
}

run().catch(console.dir);

app.listen(port, () => {
  console.log(`smart-deals server is running on port ${port}`);
});
