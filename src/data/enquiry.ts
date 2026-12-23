/** Enquiry form options and validation, shared by the form and the API route. */

export const propertyTypes = ["Apartment", "Villa / independent house", "Office", "Shop / showroom", "Hospitality", "Other"];
export const roomOptions = ["Living room", "Bedroom", "Kitchen", "Dining", "Kids room", "Home office", "Full home", "Commercial space"];
export const areaRanges = ["Under 1,000 sq ft", "1,000 – 2,000 sq ft", "2,000 – 3,500 sq ft", "3,500 – 5,000 sq ft", "Over 5,000 sq ft", "Not sure yet"];
/** TODO: adjust to the budget bands you work in. */
export const budgetRanges = ["Under ₹5 lakh", "₹5 – 10 lakh", "₹10 – 25 lakh", "₹25 – 50 lakh", "Over ₹50 lakh", "Not sure yet"];

export type Enquiry = {
  name: string;
  phone: string;
  city: string;
  propertyType: string;
  rooms: string[];
  area: string;
  budget: string;
  message: string;
};

export type FieldErrors = Partial<Record<keyof Enquiry, string>>;

const clean = (v: unknown, max = 200) => (typeof v === "string" ? v.trim().slice(0, max) : "");

export function parseEnquiry(input: Record<string, unknown>): { data: Enquiry; errors: FieldErrors } {
  const rooms = Array.isArray(input.rooms) ? input.rooms.filter((r): r is string => typeof r === "string" && roomOptions.includes(r)) : [];
  const data: Enquiry = {
    name: clean(input.name, 80),
    phone: clean(input.phone, 24),
    city: clean(input.city, 60),
    propertyType: clean(input.propertyType, 40),
    rooms,
    area: clean(input.area, 40),
    budget: clean(input.budget, 40),
    message: clean(input.message, 2000),
  };
  const errors: FieldErrors = {};
  if (data.name.length < 2) errors.name = "Please tell us your name.";
  const digits = data.phone.replace(/\D/g, "");
  if (digits.length < 10 || digits.length > 15) errors.phone = "Please enter a phone number we can call or WhatsApp (10–15 digits).";
  if (!data.city) errors.city = "Which city is the property in?";
  if (!propertyTypes.includes(data.propertyType)) errors.propertyType = "Please choose a property type.";
  if (data.rooms.length === 0) errors.rooms = "Pick at least one room.";
  if (data.area && !areaRanges.includes(data.area)) errors.area = "Please choose an area range.";
  if (data.budget && !budgetRanges.includes(data.budget)) errors.budget = "Please choose a budget range.";
  return { data, errors };
}
