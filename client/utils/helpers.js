// Currency Formatter (INR default)
export const formatCurrency = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0
  }).format(amount);
};

// Date Formatter
export const formatDate = (dateString) => {
  if (!dateString) return 'N/A';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-IN', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

// Password strength calculation helper (returns strength 0 to 4 and text/color)
export const checkPasswordStrength = (password) => {
  if (!password) return { score: 0, text: 'Too Weak', color: 'bg-red-500' };
  
  let score = 0;
  if (password.length >= 6) score++;
  if (/[a-zA-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  switch (score) {
    case 0:
    case 1:
      return { score, text: 'Too Weak', color: 'bg-red-500' };
    case 2:
      return { score, text: 'Weak', color: 'bg-orange-500' };
    case 3:
      return { score, text: 'Medium', color: 'bg-yellow-500' };
    case 4:
      return { score, text: 'Strong', color: 'bg-green-500' };
    default:
      return { score: 0, text: 'Too Weak', color: 'bg-red-500' };
  }
};

// Validate email format
export const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};
