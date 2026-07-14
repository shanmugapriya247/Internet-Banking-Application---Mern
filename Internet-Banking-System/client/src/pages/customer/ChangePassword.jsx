import { useState } from "react";
import { toast } from "react-toastify";
import { FaKey } from "react-icons/fa";
import api from "../../services/api";
import { PASSWORD_REGEX, getPasswordStrength } from "../../utils/validators";

const ChangePassword = () => {
  const [form, setForm] = useState({ oldPassword: "", newPassword: "", confirmPassword: "" });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const strength = getPasswordStrength(form.newPassword);

  const validate = () => {
    const errs = {};
    if (!form.oldPassword) errs.oldPassword = "Old password is required";
    if (!PASSWORD_REGEX.test(form.newPassword))
      errs.newPassword = "Min 8 chars with uppercase, lowercase, number & special character";
    if (form.newPassword !== form.confirmPassword) errs.confirmPassword = "Passwords do not match";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      const res = await api.put("/auth/change-password", form);
      toast.success(res.data.message);
      setForm({ oldPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err) {
      const msg = err.response?.data?.errors?.[0]?.msg || err.response?.data?.message || "Failed to change password";
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="row justify-content-center">
      <div className="col-md-6">
        <div className="glass-card">
          <h5 className="fw-bold text-navy mb-3"><FaKey /> Change Password</h5>

          <form onSubmit={handleSubmit}>
            <div className="mb-3">
              <label className="form-label">Old Password</label>
              <input
                type="password"
                className={`form-control ${errors.oldPassword ? "is-invalid" : ""}`}
                value={form.oldPassword}
                onChange={(e) => setForm({ ...form, oldPassword: e.target.value })}
              />
              {errors.oldPassword && <div className="invalid-feedback">{errors.oldPassword}</div>}
            </div>

            <div className="mb-2">
              <label className="form-label">New Password</label>
              <input
                type="password"
                className={`form-control ${errors.newPassword ? "is-invalid" : ""}`}
                value={form.newPassword}
                onChange={(e) => setForm({ ...form, newPassword: e.target.value })}
              />
              {errors.newPassword && <div className="invalid-feedback">{errors.newPassword}</div>}
            </div>

            {form.newPassword && (
              <div className="mb-3">
                <div className="password-strength-bar" style={{ width: `${strength.percent}%`, backgroundColor: strength.color }} />
                <small style={{ color: strength.color }}>{strength.label}</small>
              </div>
            )}

            <div className="mb-4">
              <label className="form-label">Confirm New Password</label>
              <input
                type="password"
                className={`form-control ${errors.confirmPassword ? "is-invalid" : ""}`}
                value={form.confirmPassword}
                onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              />
              {errors.confirmPassword && <div className="invalid-feedback">{errors.confirmPassword}</div>}
            </div>

            <button className="btn btn-primary w-100" disabled={loading}>
              {loading ? "Updating..." : "Update Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default ChangePassword;
