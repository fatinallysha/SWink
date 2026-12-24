import { body, validationResult } from "express-validator";

const emailText = () =>
  body("email")
    .isString()
    .withMessage("Enter your email address.")
    .bail()
    .trim()
    .customSanitizer((value) => value.toLowerCase())
    .notEmpty()
    .withMessage("Enter your email address.")
    .bail()
    .isLength({ max: 254 })
    .withMessage("Enter a valid email address.");

function rejectInvalid(req, res, next) {
  const errors = validationResult(req)
    .array()
    .map(({ path, msg }) => ({ field: path, message: msg }));

  if (errors.length > 0) {
    return res.status(400).json({ message: errors[0].message, errors });
  }
  return next();
}

export const validateLogin = [
  emailText(),
  body("password")
    .isString()
    .withMessage("Enter your password.")
    .bail()
    .isLength({ min: 1, max: 128 })
    .withMessage("Enter your password."),
  rejectInvalid,
];

export const validateForgotPassword = [emailText(), rejectInvalid];

export const validateResetPassword = [
  body("token").isString().withMessage("This reset link is not valid.").bail()
    .isLength({ min: 20, max: 100 }).withMessage("This reset link is not valid."),
  body("password").isString().withMessage("Enter a password.").bail()
    .isLength({ min: 8, max: 128 }).withMessage("Use a password with 8 to 128 characters."),
  rejectInvalid,
];

const accountValidators = (minPassword) => [
  body("name")
    .isString()
    .withMessage("Enter your name.")
    .bail()
    .trim()
    .isLength({ min: 1, max: 80 })
    .withMessage("Enter your name, up to 80 characters."),
  emailText().bail().isEmail().withMessage("Enter a valid email address."),
  body("password")
    .isString()
    .withMessage("Enter a password.")
    .bail()
    .isLength({ min: minPassword, max: 128 })
    .withMessage(`Use a password with ${minPassword} to 128 characters.`),
  rejectInvalid,
];

export const validateRegistration = accountValidators(8);
// Admin accounts need a longer password.
export const validateNewAdmin = accountValidators(12);
