import React from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";

function Home() {
  const [data, setData] = useState([]);
  const navigate = useNavigate();

  // Fetch students data
  const fetchStudents = () => {
    axios
      .get("http://localhost:5000/students")
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => {
        console.error("Error fetching students:", err);
        alert("Error loading students. Please try again.");
      });
  };

  // Initial data fetch
  useEffect(() => {
    fetchStudents();
  }, []);

  // Handle student deletion
  const handleDelete = (id) => {
    if (window.confirm("Are you sure you want to delete this student?")) {
      axios
        .delete(`http://localhost:5000/students/${id}`)
        .then((res) => {
          console.log("Delete response:", res.data);
          // Fetch the updated list to get the reordered IDs
          fetchStudents();
          alert(res.data.message || "Student deleted successfully!");
        })
        .catch((err) => {
          console.error("Error deleting student:", err.response?.data || err);
          alert(
            "Error deleting student: " +
              (err.response?.data?.message || "An unexpected error occurred")
          );
        });
    }
  };

  return (
    <div className="container vh-100 vw-100 bg-primary p-4">
      <div className="bg-white p-4 rounded shadow">
        <div className="d-flex justify-content-between align-items-center mb-4">
          <h3 className="m-0">Students List</h3>
          <Link to="/create" className="btn btn-success">
            Add Student
          </Link>
        </div>
        <div className="table-responsive">
          <table className="table table-striped table-hover">
            <thead className="table-dark">
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Age</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center">
                    No students found
                  </td>
                </tr>
              ) : (
                data.map((student) => (
                  <tr key={student.id}>
                    <td>{student.id}</td>
                    <td>{student.name}</td>
                    <td>{student.email}</td>
                    <td>{student.age}</td>
                    <td>
                      <Link
                        className="btn btn-sm btn-info mx-1"
                        to={`/read/${student.id}`}
                      >
                        Read
                      </Link>
                      <Link
                        className="btn btn-sm btn-primary mx-1"
                        to={`/edit/${student.id}`}
                      >
                        Edit
                      </Link>
                      <button
                        onClick={() => handleDelete(student.id)}
                        className="btn btn-sm btn-danger mx-1"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Home;
