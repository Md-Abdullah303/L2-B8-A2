import app from "./app";
import { initDB } from "./config/db";

const PORT = 5000;

const runningServer = () => {
  try {
    initDB();

    app.listen(PORT, () => {
      console.log(`Server is running on port: ${PORT}`);
    });
  } catch (err) {
    console.log(err);
  }
};

runningServer();
