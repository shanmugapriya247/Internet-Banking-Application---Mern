import { Link } from "react-router-dom";
import { FaShieldAlt, FaExchangeAlt, FaChartLine, FaBell } from "react-icons/fa";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";

const services = [
  { icon: FaShieldAlt, title: "Secure Authentication", desc: "JWT-based login with bcrypt password hashing and account lockout protection." },
  { icon: FaExchangeAlt, title: "Instant Transfers", desc: "Send and receive money instantly between SecureBank accounts." },
  { icon: FaChartLine, title: "Smart Dashboard", desc: "Track balances, deposits, withdrawals and spending trends at a glance." },
  { icon: FaBell, title: "Real-time Alerts", desc: "Get notified instantly for every transaction on your account." },
];

const Home = () => {
  return (
    <>
      <Navbar />

      <header className="bg-navy text-white py-5">
        <div className="container py-5 text-center">
          <h1 className="display-5 fw-bold">Secure Digital Banking Portal</h1>
          <p className="lead text-white-50 mt-3">
            Bank smarter with SecureBank — modern, safe and always available.
          </p>
          <div className="mt-4 d-flex gap-3 justify-content-center">
            <Link to="/register" className="btn btn-primary btn-lg">Open an Account</Link>
            <Link to="/login" className="btn btn-outline-light btn-lg">Customer Login</Link>
          </div>
        </div>
      </header>

      <section id="about" className="container py-5">
        <div className="row align-items-center">
          <div className="col-md-6">
            <h2 className="fw-bold text-navy">About SecureBank</h2>
            <p className="text-muted">
              SecureBank is a simulated internet banking platform built to demonstrate
              modern, secure financial software engineering — covering authentication,
              authorization, transaction processing, and administrative oversight,
              all wrapped in a responsive, professional interface.
            </p>
          </div>
          <div className="col-md-6">
            <div className="glass-card">
              <h5 className="text-navy">Why customers trust us</h5>
              <ul className="mb-0">
                <li>Bank-grade password hashing (bcrypt)</li>
                <li>JWT protected sessions</li>
                <li>Account lockout after failed attempts</li>
                <li>Full transaction transparency</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      <section id="services" className="bg-white py-5">
        <div className="container">
          <h2 className="text-center fw-bold text-navy mb-5">Our Services</h2>
          <div className="row g-4">
            {services.map((s) => (
              <div className="col-md-3 col-sm-6" key={s.title}>
                <div className="glass-card text-center h-100">
                  <s.icon size={32} className="text-primary mb-3" />
                  <h6 className="fw-bold">{s.title}</h6>
                  <p className="text-muted small mb-0">{s.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </>
  );
};

export default Home;
