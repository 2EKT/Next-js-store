import { describe, it, expect } from "vitest";
import {
  productSchema,
  reviewSchema,
  orderConfirmSchema,
  passwordChangeSchema,
  slugify,
} from "@/lib/validators/schemas";

describe("Zod Schema Validation (Edge Cases)", () => {
  it("rejects product when salePrice exceeds ogPrice", () => {
    const res = productSchema.safeParse({
      title: "Royal Silk",
      categoryId: 1,
      shortDescription: "Washable silk finish",
      longDescription: "Long washable silk finish description for testing.",
      image: "/uploads/products/test.png",
      ogPrice: 3000,
      salePrice: 3500,
      quantities: 10,
    });
    expect(res.success).toBe(false);
  });

  it("rejects reviews with star ratings outside 1..5", () => {
    const base = {
      productId: 1,
      name: "Ali",
      email: "ali@example.com",
      comment: "Great paint quality!",
    };
    expect(reviewSchema.safeParse({ ...base, star: 0 }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, star: 6 }).success).toBe(false);
    expect(reviewSchema.safeParse({ ...base, star: 5 }).success).toBe(true);
  });

  it("validates phone format and required fields on order confirmation", () => {
    const valid = orderConfirmSchema.safeParse({
      firstName: "Sara",
      lastName: "Ahmed",
      email: "sara@example.com",
      phoneNumber: "+92 300 1234567",
      state: "Punjab",
      city: "Lahore",
      address: "House 12, Gulberg III",
      zip: "54660",
    });
    expect(valid.success).toBe(true);

    const badPhone = orderConfirmSchema.safeParse({
      firstName: "Sara",
      lastName: "Ahmed",
      email: "sara@example.com",
      phoneNumber: "DROP TABLE orders;--",
      state: "Punjab",
      city: "Lahore",
      address: "House 12, Gulberg III",
      zip: "54660",
    });
    expect(badPhone.success).toBe(false);
  });

  it("enforces strong password rules and confirmation match", () => {
    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "old",
        newPassword: "weak",
        confirmPassword: "weak",
      }).success
    ).toBe(false);

    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "old",
        newPassword: "StrongPassword1",
        confirmPassword: "MismatchPassword1",
      }).success
    ).toBe(false);

    expect(
      passwordChangeSchema.safeParse({
        currentPassword: "old",
        newPassword: "StrongPassword1",
        confirmPassword: "StrongPassword1",
      }).success
    ).toBe(true);
  });

  it("slugifies strings cleanly", () => {
    expect(slugify("  Paint Store Royal Silk & Satin!  ")).toBe(
      "paint-store-royal-silk-satin"
    );
  });
});
