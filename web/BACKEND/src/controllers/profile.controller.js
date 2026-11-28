import UserProfile from "../models/UserProfile.js";

function validateProfile(body = {}) {
  const data = {};
  const fields = ["name", "email", "phone", "timezone"];

  for (const field of fields) {
    if (body[field] === undefined) continue;
    if (typeof body[field] !== "string") {
      return { error: `${field} must be text.` };
    }
    data[field] = body[field].trim();
  }

  if (data.name?.length > 120) return { error: "Name is too long." };
  if (data.phone?.length > 40) return { error: "Phone number is too long." };
  if (data.timezone?.length > 80) return { error: "Timezone is too long." };
  if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) {
    return { error: "Enter a valid email address." };
  }
  if (data.email) data.email = data.email.toLowerCase();

  return { data };
}

export async function getProfile(req, res, next) {
  try {
    let profile = await UserProfile.findOne({ clientId: req.clientId });
    if (!profile) {
      profile = await UserProfile.create({ clientId: req.clientId });
    }
    return res.json({ profile });
  } catch (error) {
    next(error);
  }
}

export async function updateProfile(req, res, next) {
  try {
    const { data, error } = validateProfile(req.body || {});
    if (error) {
      return res.status(400).json({
        error: { code: "VALIDATION_ERROR", message: error },
      });
    }

    if (!Object.keys(data).length) {
      return res.status(400).json({
        error: { code: "EMPTY_UPDATE", message: "Provide at least one profile field." },
      });
    }

    const profile = await UserProfile.findOneAndUpdate(
      { clientId: req.clientId },
      { $set: data, $setOnInsert: { clientId: req.clientId } },
      { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
    );

    return res.json({ profile });
  } catch (error) {
    next(error);
  }
}
