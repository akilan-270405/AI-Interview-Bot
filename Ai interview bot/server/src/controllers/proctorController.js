import ProctorEvent from "../models/ProctorEvent.js";

export async function logEvent(req, res) {
  try {
    const { type, metadata = {}, interviewRound } = req.body || {};
    if (!type || !interviewRound) {
      return res.status(400).json({ success: false, error: "type and interviewRound required" });
    }

    const userId = req.user?._id || req.body.userId; // supports optional auth
    if (!userId) {
      return res.status(401).json({ success: false, error: "user authentication required" });
    }

    const event = await ProctorEvent.create({
      user: userId,
      interviewRound,
      type,
      metadata,
      severity: metadata?.severity || "warning"
    });

    return res.json({ success: true, event });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function heartbeat(req, res) {
  try {
    const userId = req.user?._id || req.body.userId;
    const { interviewRound, metadata = {} } = req.body || {};
    if (!userId || !interviewRound) {
      return res.status(400).json({ success: false, error: "user and interviewRound required" });
    }
    const event = await ProctorEvent.create({
      user: userId,
      interviewRound,
      type: "heartbeat",
      metadata,
      severity: "info"
    });
    return res.json({ success: true, eventId: event._id });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}

export async function listEvents(req, res) {
  try {
    const { userId } = req.params;
    const { round } = req.query;
    const query = { user: userId };
    if (round) query.interviewRound = Number(round);
    const events = await ProctorEvent.find(query).sort({ createdAt: -1 }).limit(500);
    return res.json({ success: true, events });
  } catch (e) {
    return res.status(500).json({ success: false, error: e.message });
  }
}


