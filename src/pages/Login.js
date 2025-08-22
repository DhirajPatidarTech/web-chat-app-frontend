import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../index.css";

export default function Login() {
    const [form, setForm] = useState({ username: "", password: "" });
    const [error, setError] = useState("");
    const navigate = useNavigate();

    const handleChange = (e) =>
        setForm({ ...form, [e.target.name]: e.target.value });

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        try {
            const res = await fetch(`${process.env.REACT_APP_BACKENDHOST}/api/auth/login`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                credentials: "include",
                body: JSON.stringify(form),
            });

            const data = await res.json();

            if (data.success) {
                // ✅ Save userId in localStorage for later use (Room.js, sockets, etc.)
                localStorage.setItem("userId", data.userId);
                localStorage.setItem("username", form.username);

                navigate("/home");
            } else {
                setError("Invalid login");
            }
        } catch (err) {
            console.error("Login failed:", err);
            setError("Something went wrong");
        }
    };

    return (
        <div className="container">
            <div className="card">
                <h2>Login</h2>
                {error && <p className="error">{error}</p>}
                <form onSubmit={handleSubmit}>
                    <input
                        type="text"
                        name="username"
                        placeholder="Enter username"
                        value={form.username}
                        onChange={handleChange}
                        required
                    />
                    <input
                        type="password"
                        name="password"
                        placeholder="Enter password"
                        value={form.password}
                        onChange={handleChange}
                        required
                    />
                    <button type="submit">Login</button>
                </form>
                <p style={{ marginTop: "1rem" }}>
                    Don’t have an account?{" "}
                    <span
                        style={{ color: "#4a90e2", cursor: "pointer" }}
                        onClick={() => navigate("/")}
                    >
                        Sign up
                    </span>
                </p>
            </div>
        </div>
    );
}
