import React from "react";
import { useState, useEffect } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";

function Read() {
  const [data, setData] = useState([]);
  const { id } = useParams();

  React.useEffect(() => {
    axios
      .get("http://localhost:5000/students/" + id)
      .then((res) => {
        setData(res.data);
      })
      .catch((err) => console.log(err));
  }, [id]);

  return (
    <div className="container vh-100 vw-100 bg-primary">
      <h3>Student Details</h3>
      <div className="d-flex justify-content-end mb-3">
        <Link to="/" className="btn btn-success">
          Back
        </Link>
      </div>
      <div className="card">
        <div className="card-body">
          <ul className="list-group list-group-flush">
            <li className="list-group-item">
              <strong>ID:</strong> {data.id}
            </li>
            <li className="list-group-item">
              <strong>Name:</strong> {data.name}
            </li>
            <li className="list-group-item">
              <strong>Email:</strong> {data.email}
            </li>
            <li className="list-group-item">
              <strong>Age:</strong> {data.age}
            </li>
            <li className="list-group-item">
              <strong>Gender:</strong> {data.gender}
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default Read;
