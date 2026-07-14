const StatCard = ({ title, value, icon: Icon, variant = "gradient" }) => {
  return (
    <div
      className={`p-4 rounded-4 h-100 shadow-sm ${
        variant === "gradient" ? "stat-card" : "glass-card"
      }`}
    >
      <div className="d-flex justify-content-between align-items-start">
        <div>
          <p className={`mb-1 small ${variant === "gradient" ? "text-white-50" : "text-muted"}`}>
            {title}
          </p>
          <h4 className="fw-bold mb-0">{value}</h4>
        </div>
        {Icon && <Icon size={28} className={variant === "gradient" ? "text-white-50" : "text-primary"} />}
      </div>
    </div>
  );
};

export default StatCard;
