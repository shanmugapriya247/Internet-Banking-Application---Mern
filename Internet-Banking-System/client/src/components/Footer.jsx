const Footer = () => {
  return (
    <footer id="contact" className="bg-navy text-light py-4 mt-5">
      <div className="container d-flex flex-column flex-md-row justify-content-between align-items-center">
        <p className="mb-2 mb-md-0">© {new Date().getFullYear()} SecureBank Digital Banking Portal. All rights reserved.</p>
        <p className="mb-0 small text-white-50">This is a simulated academic banking project — not a real financial institution.</p>
      </div>
    </footer>
  );
};

export default Footer;
