 const sanitizedInput = (value) => {
  const cleaned = value.trim();
  const regex = /^[A-Za-z0-9\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\u064B-\u065F\s\-_.]+$/u;
  return regex.test(cleaned) || "Only letters, numbers, Arabic, and common symbols (- _ .) are allowed";
}

export default sanitizedInput;