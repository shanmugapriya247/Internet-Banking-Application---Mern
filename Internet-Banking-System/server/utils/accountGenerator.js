// Generates a unique 4-digit-prefixed Customer ID -> e.g. CUST100234
const generateCustomerId = () => {
  const random = Math.floor(100000 + Math.random() * 900000);
  return `CUST${random}`;
};

// Generates a 12-digit bank account number -> e.g. 400123456789
const generateAccountNumber = () => {
  let accNo = "40"; // bank prefix
  for (let i = 0; i < 10; i++) {
    accNo += Math.floor(Math.random() * 10);
  }
  return accNo;
};

module.exports = { generateCustomerId, generateAccountNumber };
