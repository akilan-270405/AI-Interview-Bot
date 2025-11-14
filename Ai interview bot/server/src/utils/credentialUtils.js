import crypto from "crypto";

// Generate cryptographically secure user id with format: <ROLE>-<YYMMDD>-<RANDOM6>
// RANDOM6 is base32 (uppercase letters and digits), excludes ambiguous chars
export function generateUserId(role = "USR") {
  const rolePart = String(role || "USR").trim().toUpperCase().slice(0, 3);
  const now = new Date();
  const y = String(now.getFullYear()).slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const datePart = `${y}${m}${d}`;
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"; // no I, O, 0, 1
  const bytes = crypto.randomBytes(4); // 32 bits
  let rand = "";
  for (let i = 0; i < bytes.length; i++) {
    rand += alphabet[bytes[i] % alphabet.length];
  }
  return `${rolePart}-${datePart}-${rand}`;
}

// Generate a 12-char strong password meeting complexity requirements
export function generateTempPassword() {
  const upper = "ABCDEFGHJKLMNPQRSTUVWXYZ";
  const lower = "abcdefghijkmnpqrstuvwxyz";
  const digits = "23456789";
  const specials = "!@#$%^&*()-_=+[]{},.?:";

  const pick = (set, n = 1) => Array.from({ length: n }, () => set[crypto.randomInt(0, set.length)]).join("");

  // Ensure diversity: at least 3 from each category, then shuffle
  let pwd = pick(upper, 3) + pick(lower, 3) + pick(digits, 3) + pick(specials, 3);
  const arr = pwd.split("");
  for (let i = arr.length - 1; i > 0; i--) {
    const j = crypto.randomInt(0, i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr.join("");
}

export function isValidEmail(email) {
  const re = /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.[A-Za-z]{2,})+$/;
  return re.test(String(email || "").trim().toLowerCase());
}

export function maskEmail(email) {
  const e = String(email || "");
  const [u, d] = e.split("@");
  if (!d) return "***";
  const maskedU = u.length <= 2 ? u[0] + "*" : u[0] + "***" + u.slice(-1);
  return `${maskedU}@${d}`;
}


