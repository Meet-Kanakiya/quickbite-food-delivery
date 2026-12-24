
import "dotenv/config";

import app from "./app.js";
import connectDB from "./config/db.js";

// Connect to MongoDB before starting the server
await connectDB();

const PORT = process.env.PORT || 5000;

app.listen(PORT, "0.0.0.0", () => {
    console.log(`QuickBite server running on port ${PORT}`);
});
