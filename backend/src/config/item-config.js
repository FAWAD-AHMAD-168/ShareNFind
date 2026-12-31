// src/config/item-config.js
export const BORROWING_TYPES = ["FREE", "PAID"];
export const USAGE_TYPES = ["CAMPUS_ONLY", "ANYWHERE"];
export const APPROVAL_STATUSES = ["PENDING", "APPROVED", "REJECTED"];

// The usage type decides how the fee is charged. Fee limits are in PKR.
export const FEE_RULES = {
  CAMPUS_ONLY: { unit: "PER_USE", min: 50, max: 500 },
  ANYWHERE: { unit: "PER_DAY", min: 100, max: 1000 },
};

// Campus items must be borrowed and returned within these hours, on the same day.
// Used later by the borrowing module.
export const CAMPUS_HOURS = { start: 9, end: 16 }; // 9 AM to 4 PM

export const MAX_BORROW_DAYS = 7;
export const MAX_ITEM_IMAGES = 4;

// Browse page
export const ITEM_ORDER_BY = ["latest", "oldest", "fee_asc", "fee_desc"];
export const ITEM_PAGE_SIZE = 20;
export const ITEM_MAX_PAGE_SIZE = 50;
