import { Router } from "express";
import mongoose from "mongoose";
import ReturnRequest from "../models/ReturnRequest.js";
import { requireAuth, allowRoles } from "../middleware/auth.js";
import { isAllowedTransition, validatePurchaseDate, isValidRefundAmount } from "../domain/returns.js";

const router = Router();
router.use(requireAuth);
const staff = allowRoles("staff", "admin");
const safePopulate = { path: "customer", select: "name email" };
const validReasons = ["damaged", "wrong_item", "not_as_described", "size_fit", "changed_mind", "other"];
const validStatuses = ["REQUESTED", "UNDER_REVIEW", "APPROVED", "REJECTED", "IN_TRANSIT", "RECEIVED", "INSPECTED", "RESOLVED", "COMPLETED", "CANCELLED"];
const validId = (id) => mongoose.isValidObjectId(id);

router.post("/", allowRoles("customer"), async (req, res, next) => {
  try {
    const { orderReference, productName, purchaseDate, quantity, unitPrice, reason, description, evidenceUrl, sku } = req.body;
    if (![orderReference, productName, purchaseDate, reason].every(v => typeof v === "string" && v.trim()) || quantity == null || unitPrice == null) {
      return res.status(400).json({ message: "Complete all required fields." });
    }
    if (orderReference.trim().length > 80 || productName.trim().length > 120 ||
        (typeof description === "string" && description.length > 1000) ||
        (sku != null && (typeof sku !== "string" || sku.length > 80))) {
      return res.status(400).json({ message: "One or more fields exceed the allowed length." });
    }
    if (!validReasons.includes(reason)) return res.status(400).json({ message: "Choose a valid return reason." });
    if (evidenceUrl && (typeof evidenceUrl !== "string" || evidenceUrl.length > 2048 || !/^https?:\/\//i.test(evidenceUrl))) {
      return res.status(400).json({ message: "Evidence must be a valid HTTP or HTTPS URL." });
    }

    const configuredWindow = Number(process.env.RETURN_WINDOW_DAYS || 14);
    const windowDays = Number.isFinite(configuredWindow) && configuredWindow >= 0 ? configuredWindow : 14;
    const dateCheck = validatePurchaseDate(purchaseDate, new Date(), windowDays);
    if (!dateCheck.valid && dateCheck.reason === "outside-window") {
      return res.status(422).json({ message: "This purchase is outside the " + windowDays + "-day return window." });
    }
    if (!dateCheck.valid) return res.status(400).json({ message: "Purchase date must be valid and in the past." });

    const qty = Number(quantity), price = Number(unitPrice);
    if (!Number.isInteger(qty) || qty < 1 || qty > 20 || !Number.isFinite(price) || price < 0 || price > 100000000) {
      return res.status(400).json({ message: "Quantity or price is invalid." });
    }

    const doc = await ReturnRequest.create({
      customer: req.user.id, orderReference: orderReference.trim(), productName: productName.trim(),
      purchaseDate: dateCheck.date, quantity: qty, unitPrice: price, reason,
      description: typeof description === "string" ? description.trim() : "",
      sku: sku?.trim(), evidenceUrl,
      activity: [{ action: "REQUESTED", note: "Return submitted", by: req.user.id }]
    });
    return res.status(201).json({ returnRequest: await doc.populate(safePopulate) });
  } catch (error) { return next(error); }
});

router.get("/", async (req, res, next) => {
  try {
    if (req.query.status && !validStatuses.includes(req.query.status)) {
      return res.status(400).json({ message: "Invalid return status filter." });
    }
    const filter = {};
    if (req.user.role === "customer") filter.customer = req.user.id;
    if (req.query.status) filter.status = req.query.status;
    const docs = await ReturnRequest.find(filter).populate(safePopulate).sort({ createdAt: -1 }).limit(100);
    return res.json({ returnRequests: docs });
  } catch (error) { return next(error); }
});

router.get("/analytics/overview", staff, async (req, res, next) => {
  try {
    const [total, groups, reasons] = await Promise.all([
      ReturnRequest.countDocuments(),
      ReturnRequest.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
      ReturnRequest.aggregate([{ $group: { _id: "$reason", count: { $sum: 1 } } }, { $sort: { count: -1 } }])
    ]);
    return res.json({ total, byStatus: Object.fromEntries(groups.map(x => [x._id, x.count])), topReasons: reasons });
  } catch (error) { return next(error); }
});

router.get("/:id", async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findById(req.params.id).populate(safePopulate).populate("activity.by", "name role");
    if (!doc) return res.status(404).json({ message: "Return not found." });
    if (req.user.role === "customer" && String(doc.customer?._id || doc.customer) !== String(req.user.id)) {
      return res.status(403).json({ message: "Not your return request." });
    }
    return res.json({ returnRequest: doc });
  } catch (error) { return next(error); }
});

router.patch("/:id/status", staff, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Return not found." });
    const status = req.body.status;
    if (!isAllowedTransition(doc.status, status)) return res.status(409).json({ message: "Transition from " + doc.status + " to " + status + " is not allowed." });
    const note = typeof req.body.note === "string" ? req.body.note.trim().slice(0, 500) : "";
    doc.status = status;
    if (["UNDER_REVIEW", "APPROVED", "REJECTED"].includes(status)) doc.decisionNote = note;
    doc.activity.push({ action: status, note, by: req.user.id });
    await doc.save();
    return res.json({ returnRequest: await doc.populate(safePopulate) });
  } catch (error) { return next(error); }
});

router.post("/:id/inspection", staff, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Return not found." });
    if (doc.status !== "RECEIVED") return res.status(409).json({ message: "Only received items can be inspected." });
    const { condition, notes } = req.body;
    if (!["sealed", "good", "damaged", "incomplete"].includes(condition)) return res.status(400).json({ message: "Choose a valid condition." });
    if (notes != null && typeof notes !== "string") return res.status(400).json({ message: "Inspection notes must be text." });
    const cleanNotes = (notes || "").trim().slice(0, 1000);
    doc.inspection = { condition, notes: cleanNotes, inspectedBy: req.user.id, inspectedAt: new Date() };
    doc.status = "INSPECTED";
    doc.activity.push({ action: "INSPECTED", note: condition + ": " + cleanNotes, by: req.user.id });
    await doc.save();
    return res.json({ returnRequest: await doc.populate(safePopulate) });
  } catch (error) { return next(error); }
});

router.post("/:id/resolution", staff, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Return not found." });
    if (doc.status !== "INSPECTED") return res.status(409).json({ message: "Inspect the item before resolving it." });
    const { type, amount, reference, note } = req.body;
    if (!["refund", "replacement", "rejected"].includes(type)) return res.status(400).json({ message: "Invalid resolution." });
    const value = Number(amount);
    if (type === "refund" && !isValidRefundAmount(amount, doc.quantity, doc.unitPrice)) {
      return res.status(400).json({ message: "Refund amount exceeds item total or is invalid." });
    }
    if (reference != null && typeof reference !== "string") return res.status(400).json({ message: "Resolution reference must be text." });
    if (note != null && typeof note !== "string") return res.status(400).json({ message: "Resolution note must be text." });
    const cleanNote = (note || "").trim().slice(0, 1000);
    doc.resolution = { type, amount: type === "refund" ? value : 0, reference: (reference || "").trim().slice(0, 120), note: cleanNote, resolvedBy: req.user.id, resolvedAt: new Date() };
    doc.status = type === "rejected" ? "REJECTED" : "RESOLVED";
    doc.activity.push({ action: doc.status, note: type + ": " + cleanNote, by: req.user.id });
    await doc.save();
    return res.json({ returnRequest: await doc.populate(safePopulate) });
  } catch (error) { return next(error); }
});

router.patch("/:id/complete", staff, async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findById(req.params.id);
    if (!doc) return res.status(404).json({ message: "Return not found." });
    if (doc.status !== "RESOLVED") return res.status(409).json({ message: "Only resolved returns can be completed." });
    doc.status = "COMPLETED";
    doc.activity.push({ action: "COMPLETED", note: "Case closed", by: req.user.id });
    await doc.save();
    return res.json({ returnRequest: await doc.populate(safePopulate) });
  } catch (error) { return next(error); }
});

router.patch("/:id/cancel", allowRoles("customer"), async (req, res, next) => {
  try {
    if (!validId(req.params.id)) return res.status(400).json({ message: "Invalid return ID." });
    const doc = await ReturnRequest.findOne({ _id: req.params.id, customer: req.user.id });
    if (!doc) return res.status(404).json({ message: "Return not found." });
    if (doc.status !== "REQUESTED") return res.status(409).json({ message: "Only new requests can be cancelled." });
    doc.status = "CANCELLED";
    doc.activity.push({ action: "CANCELLED", note: "Cancelled by customer", by: req.user.id });
    await doc.save();
    return res.json({ returnRequest: doc });
  } catch (error) { return next(error); }
});

export default router;
