import React, { useState, useEffect } from "react";
import axios from "axios";
import { Link, useNavigate, useParams } from "react-router-dom";

function Edit() {
  const { id } = useParams();
  const [values, setValues] = useState({
    name: "",
    email: "",
    age: "",
    gender: "",
  });
  const navigate = useNavigate();

  useEffect(() => {
    axios
      .get(`http://localhost:5000/students/${id}`)
      .then((res) => {
        if (res.data) {
          console.log("Fetched student:", res.data);
          // Convert age to string for the form input
          const studentData = {
            ...res.data,
            age: res.data.age.toString(),
          };
          setValues(studentData);
        }
      })
      .catch((err) => {
        console.error("Error fetching student:", err);
        alert("Error fetching student details");
        navigate("/");
      });
  }, [id, navigate]);

  function handleSubmit(e) {
    e.preventDefault();
    // Convert age to number before sending
    const formData = {
      ...values,
      age: parseInt(values.age, 10),
    };
    console.log("Editing values:", formData);

    axios
      .put(`http://localhost:5000/update/${id}`, formData)
      .then((res) => {
        console.log("Server response:", res);
        alert("Student updated successfully!");
        navigate("/");
      })
      .catch((err) => {
        console.error("Error details:", err.response?.data || err.message);
        alert(
          "Error updating student: " +
            (err.response?.data?.message || "Failed to update student")
        );
      });
  }

  return (
    <div className="container vh-100 vw-100 bg-primary">
      <div className="row">
        <h3>Edit Student</h3>
        <div className="d-flex justify-content-end">
          <Link to="/" className="btn btn-success">
            Home
          </Link>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group my-3">
            <label htmlFor="name">Name</label>
            <input
              value={values.name}
              type="text"
              className="form-control"
              placeholder="Enter Name"
              name="name"
              required
              onChange={(e) => setValues({ ...values, name: e.target.value })}
            />
          </div>
          <div className="form-group my-3">
            <label htmlFor="email">Email</label>
            <input
              value={values.email}
              type="email"
              className="form-control"
              placeholder="Enter Email"
              name="email"
              required
              onChange={(e) => setValues({ ...values, email: e.target.value })}
            />
          </div>
          <div className="form-group my-3">
            <label htmlFor="age">Age</label>
            <input
              value={values.age}
              type="number"
              className="form-control"
              placeholder="Enter Age"
              name="age"
              required
              onChange={(e) => setValues({ ...values, age: e.target.value })}
            />
          </div>
          <div className="form-group my-3">
            <label htmlFor="gender">Gender</label>
            <input
              value={values.gender}
              type="text"
              className="form-control"
              placeholder="Enter Gender"
              name="gender"
              required
              onChange={(e) => setValues({ ...values, gender: e.target.value })}
            />
          </div>
          <div className="d-flex justify-content-end">
            <button type="submit" className="btn btn-success">
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Edit;
