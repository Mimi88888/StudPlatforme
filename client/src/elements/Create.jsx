import React, { useState } from "react";
import axios from "axios";
import { Link, useNavigate } from "react-router-dom";

function Create() {
  const [values, setValues] = useState({
    name: "",
    email: "",
    age: "",
    gender: "",
  });
  const navigate = useNavigate();
  function handleSubmit(e) {
    e.preventDefault();
    console.log("Submitting values:", values);
    axios
      .post("http://localhost:5000/add_user", values)
      .then((res) => {
        console.log("Server response:", res);
        alert("Student added successfully!");
        navigate("/");
      })
      .catch((err) => {
        console.error("Error details:", err.response?.data || err.message);
        alert(
          "Error adding student: " +
            (err.response?.data?.message || err.message)
        );
      });
  }

  return (
    <div className="container vh-100 vw-100 bg-primary">
      <div className="row">
        <h3>Add Student</h3>
        <div className="d-flex justify-content-end">
          <Link to="/" className="btn btn-success">
            Home
          </Link>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group my-3">
            <label htmlFor="name">Name</label>
            <input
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

export default Create;
