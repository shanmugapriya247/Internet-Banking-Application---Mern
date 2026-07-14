import { useContext, useState } from "react";
import { toast } from "react-toastify";
import { FaUser } from "react-icons/fa";
import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import { NAME_REGEX, PHONE_REGEX } from "../../utils/validators";

const Profile = () => {
  const { user, updateUser } = useContext(AuthContext);
  const [form, setForm] = useState({
    name: user?.name || "",
    phone: user?.phone || "",
    address: user?.address || "",
  });
  const [picture, setPicture] = useState(null);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const errs = {};
    if (!NAME_REGEX.test(form.name)) errs.name = "Name must contain only alphabets";
    if (!PHONE_REGEX.test(form.phone)) errs.phone = "Phone number must be exactly 10 digits";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const data = new FormData();
      data.append("name", form.name);
      data.append("phone", form.phone);
      data.append("address", form.address);
      if (picture) data.append("profilePicture", picture);

      const res = await api.put("/users/profile", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      updateUser(res.data.user);
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-7">
        <div className="glass-card">
          <h5 className="fw-bold text-navy mb-3"><FaUser /> My Profile</h5>

          <div className="row mb-3">
            <div className="col-6">
              <label className="form-label text-muted small">Customer ID</label>
              <input type="text" className="form-control" value={user?.customerId} disabled />
            </div>
            <div className="col-6">
              <label className="form-label text-muted small">Account Number</label>
              <input type="text" className="form-control" value={user?.accountNumber} disabled />
            </div>
          </div>

          <label className="form-label text-muted small">Email (cannot be changed)</label>
          <input type="email" className="form-control mb-3" value={user?.email} disabled />

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                className={`form-control ${errors.name ? "is-invalid" : ""}`}
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                maxLength={10}
                className={`form-control ${errors.phone ? "is-invalid" : ""}`}
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
              {errors.phone && <div className="invalid-feedback">{errors.phone}</div>}
            </div>

            <div className="mb-3">
              <label className="form-label">Address</label>
              <textarea
                rows="2"
                className="form-control"
                value={form.address}
                onChange={(e) => setForm({ ...form, address: e.target.value })}
              />
            </div>

            <div className="mb-4">
              <label className="form-label">Profile Picture</label>
              <input
                type="file"
                accept="image/*"
                className="form-control"
                onChange={(e) => setPicture(e.target.files[0])}
              />
            </div>

            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Profile;
