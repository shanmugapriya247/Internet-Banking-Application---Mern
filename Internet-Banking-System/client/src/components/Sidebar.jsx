import { NavLink } from "react-router-dom";

// links: [{ to, label, icon: IconComponent }]
const Sidebar = ({ links, brand }) => {
  return (
    <div className="sidebar p-3 d-none d-lg-block" style={{ width: "250px" }}>
      <h5 className="text-white mb-4 px-2">{brand}</h5>
      <ul className="nav flex-column">
        {links.map((link) => (
          <li className="nav-item" key={link.to}>
            <NavLink
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `nav-link px-3 py-2 ${isActive ? "active" : ""}`
              }
            >
              <link.icon /> {link.label}
            </NavLink>
          </li>
        ))}
      </ul>
    </div>
  );
};

export default Sidebar;
