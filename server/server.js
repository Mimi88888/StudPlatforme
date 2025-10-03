const express = require("express");
const cors = require("cors");
const mysql = require("mysql");
const path = require("path");

const app = express();

app.use(express.static(path.join(__dirname, "public")));
app.use(cors());
app.use(express.json());

const port = 5000;

// Create the pool first, before using it in routes
const db = mysql.createPool({
  connectionLimit: 10,
  host: "localhost",
  user: "root",
  password: "", // Empty password for default XAMPP installation
  database: "students",
});

// Initialize database and ensure table exists (won't drop existing table)
db.getConnection((err, connection) => {
  if (err) {
    console.error("Error connecting to database:", err);
    return;
  }
  console.log("Connected to the database.");

  // Create table if it doesn't exist
  const createTableSQL = `
    CREATE TABLE IF NOT EXISTS student_details (
      id INT NOT NULL AUTO_INCREMENT,
      name VARCHAR(255) NOT NULL,
      email VARCHAR(255) NOT NULL,
      age INT NOT NULL,
      gender VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      PRIMARY KEY (id)
      ) ENGINE=InnoDB AUTO_INCREMENT=1;
    `;

  connection.query(createTableSQL, (err, result) => {
    if (err) {
      console.error("Error creating table:", err);
    } else {
      console.log("Table is ready");
    }
    connection.release();
  });
});
// Add user route
app.post("/add_user", (req, res) => {
  const { name, email, age, gender } = req.body;

  if (!name || !email || !age || !gender) {
    return res.status(400).json({
      error: "Missing required fields",
      required: ["name", "email", "age", "gender"],
      received: req.body,
    });
  }

  const sql = `
    INSERT INTO student_details 
    (name, email, age, gender) 
    VALUES (?, ?, ?, ?)
  `;
  const values = [name, email, age, gender];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        error: "Database error",
        message: err.message,
      });
    }
    console.log("Insert successful:", result);
    res.status(200).json({
      success: true,
      message: "User added successfully",
      id: result.insertId,
    });
  });
});

// Get all students route
app.get("/students", (req, res) => {
  const sql = "SELECT * FROM student_details";
  db.query(sql, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    res.status(200).json(result);
  });
});

// Get single student route
app.get("/students/:id", (req, res) => {
  const id = req.params.id;
  const sql = "SELECT * FROM student_details WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({ error: err.message });
    }
    if (result.length === 0) {
      return res.status(404).json({ message: "Student not found" });
    }
    res.status(200).json(result[0]);
  });
});

// Update student route
app.put("/update/:id", (req, res) => {
  const id = req.params.id;
  const { name, email, age, gender } = req.body;

  // Validate input
  if (!name || !email || age === undefined || !gender) {
    return res.status(400).json({
      error: "Missing required fields",
      required: ["name", "email", "age", "gender"],
      received: req.body,
    });
  }

  // Validate data types
  if (
    typeof name !== "string" ||
    typeof email !== "string" ||
    typeof age !== "number" ||
    typeof gender !== "string"
  ) {
    return res.status(400).json({
      error: "Invalid data types",
      expected: {
        name: "string",
        email: "string",
        age: "number",
        gender: "string",
      },
      received: {
        name: typeof name,
        email: typeof email,
        age: typeof age,
        gender: typeof gender,
      },
    });
  }

  const sql =
    "UPDATE student_details SET name=?, email=?, age=?, gender=? WHERE id=?";
  const values = [name, email, age, gender, id];

  db.query(sql, values, (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        error: "Database error",
        message: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: "Student not found",
        message: "No student found with the given ID",
      });
    }

    res.status(200).json({
      message: "Student updated successfully",
      affectedRows: result.affectedRows,
    });
  });
});

// Delete student route
app.delete("/students/:id", (req, res) => {
  const id = req.params.id;
  const sql = "DELETE FROM student_details WHERE id = ?";

  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Database error:", err);
      return res.status(500).json({
        error: "Database error",
        message: err.message,
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        error: "Not found",
        message: "Student not found",
      });
    }

    res.status(200).json({
      message: "Student deleted successfully",
      affectedRows: result.affectedRows,
    });
  });
});

app.listen(port, () => {
  console.log("Server running on port", port);
});
