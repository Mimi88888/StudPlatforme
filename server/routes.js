const express = require("express");
const router = express.Router();

module.exports = function (db) {
  // Add user route
  router.post("/add_user", (req, res) => {
    const { name, email, age, gender } = req.body;

    if (!name || !email || !age || !gender) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["name", "email", "age", "gender"],
        received: req.body,
      });
    }

    const sql =
      "INSERT INTO student_details (name, email, age, gender) VALUES (?, ?, ?, ?)";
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
  router.get("/students", (req, res) => {
    const sql = "SELECT * FROM student_details ORDER BY id ASC";
    db.query(sql, (err, result) => {
      if (err) {
        console.error("Database error:", err);
        return res.status(500).json({ error: err.message });
      }
      res.status(200).json(result);
    });
  });

  // Get single student route
  router.get("/students/:id", (req, res) => {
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
  router.put("/students/:id", (req, res) => {
    const id = req.params.id;
    const { name, email, age, gender } = req.body;

    if (!name || !email || age === undefined || !gender) {
      return res.status(400).json({
        error: "Missing required fields",
        required: ["name", "email", "age", "gender"],
        received: req.body,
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

  // Delete student route with ID reordering
  router.delete("/students/:id", (req, res) => {
    const id = req.params.id;
    
    // Start a transaction to ensure all operations complete together
    db.getConnection((err, connection) => {
      if (err) {
        console.error("Connection error:", err);
        return res.status(500).json({
          error: "Database connection error",
          message: err.message
        });
      }

      connection.beginTransaction(err => {
        if (err) {
          connection.release();
          return res.status(500).json({
            error: "Transaction error",
            message: err.message
          });
        }

        // Step 1: Delete the student
        connection.query("DELETE FROM student_details WHERE id = ?", [id], (err, deleteResult) => {
          if (err) {
            return connection.rollback(() => {
              connection.release();
              res.status(500).json({
                error: "Delete error",
                message: err.message
              });
            });
          }

          if (deleteResult.affectedRows === 0) {
            return connection.rollback(() => {
              connection.release();
              res.status(404).json({
                error: "Not found",
                message: "Student not found"
              });
            });
          }

          // Step 2: Reorder IDs
          // Step 2: Reorder IDs
          connection.query("SET @counter = 0", (err) => {
            if (err) {
              return connection.rollback(() => {
                connection.release();
                res.status(500).json({
                  error: "Reorder error",
                  message: err.message
                });
              });
            }

            connection.query(
              "UPDATE student_details SET id = (@counter:=@counter+1) ORDER BY id",
              (err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    res.status(500).json({
                      error: "Reorder error",
                      message: err.message
                    });
                  });
                }

                connection.query("ALTER TABLE student_details AUTO_INCREMENT = 1", (err) => {
                  if (err) {
                    return connection.rollback(() => {
                      connection.release();
                      res.status(500).json({
                        error: "Auto-increment error",
                        message: err.message
                      });
                    });
                  }

                  connection.commit((err) => {
                    if (err) {
                      return connection.rollback(() => {
                        connection.release();
                        res.status(500).json({
                          error: "Commit error",
                          message: err.message
                        });
                      });
                    }

                    connection.release();
                    res.status(200).json({
                      message: "Student deleted and IDs reordered successfully"
                    });
                  });
                });
              }
            );
          });

        // Execute delete and reorder in transaction
        connection.query(queries[0], (err) => {
          if (err) {
            return connection.rollback(() => {
              connection.release();
              res.status(500).json({
                error: "Table creation error",
                message: err.message,
              });
            });
          }

          connection.query(queries[1], [id], (err, result) => {
            if (err) {
              return connection.rollback(() => {
                connection.release();
                res.status(500).json({
                  error: "Data copy error",
                  message: err.message,
                });
              });
            }

            if (result.affectedRows === 0) {
              return connection.rollback(() => {
                connection.release();
                res.status(404).json({
                  error: "Not found",
                  message: "Student not found"
                });
              });
            }

            // Truncate original table
            connection.query(queries[2], (err) => {
              if (err) {
                return connection.rollback(() => {
                  connection.release();
                  res.status(500).json({
                    error: "Truncate error",
                    message: err.message
                  });
                });
              }

              // Reset auto increment
              connection.query(queries[3], (err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    res.status(500).json({
                      error: "Reset error",
                      message: err.message
                    });
                  });
                }

                // Reinsert data with new IDs
                connection.query(queries[4], (err) => {
                  if (err) {
                    return connection.rollback(() => {
                      connection.release();
                      res.status(500).json({
                        error: "Reinsert error",
                        message: err.message
                      });
                    });
                  }

                  // Drop temporary table
                  connection.query(queries[5], (err) => {
                    if (err) {
                      return connection.rollback(() => {
                        connection.release();
                        res.status(500).json({
                          error: "Cleanup error",
                          message: err.message
                        });
                      });
                    }

                    // Commit all changes
                    connection.commit((err) => {
                      if (err) {
                        return connection.rollback(() => {
                          connection.release();
                          res.status(500).json({
                            error: "Commit error",
                            message: err.message
                          });
                        });
                      }

                      connection.release();
                      res.status(200).json({
                        message: "Student deleted and IDs reordered successfully"
                      });
                    });
                  });
                });
              });
            });
          });
        });
      });
    });
  });
                });
              });
            }

            // 2. Create temporary table and copy data
            const reorderSQL = `
            SET @count = 0;
            UPDATE student_details SET id = @count:= @count + 1 ORDER BY id;
            ALTER TABLE student_details AUTO_INCREMENT = 1;
          `;

            connection.query(reorderSQL, (err, updateResult) => {
              if (err) {
                return connection.rollback(() => {
                  connection.release();
                  res.status(500).json({
                    error: "Reorder error",
                    message: err.message,
                  });
                });
              }

              // Commit transaction
              connection.commit((err) => {
                if (err) {
                  return connection.rollback(() => {
                    connection.release();
                    res.status(500).json({
                      error: "Commit error",
                      message: err.message,
                    });
                  });
                }

                connection.release();
                res.status(200).json({
                  message: "Student deleted successfully and IDs reordered",
                  affectedRows: deleteResult.affectedRows,
                });
              });
            });
          }
        );
      });
    });
  });

  return router;
};
