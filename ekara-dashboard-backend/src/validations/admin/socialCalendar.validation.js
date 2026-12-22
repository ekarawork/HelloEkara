"use strict";

const Joi = require("joi");

// =========================
// Common Enums
// =========================

const PLATFORM_VALUES = [
  "instagram",
  "facebook",
  "linkedin",
  "youtube",
];

const STATUS_VALUES = [
    "draft",
    "approved",
    "scheduled",
    "published",
    "Overdue",
];

const CONTENT_TYPE_VALUES = [
  "post",
  "reel",
  "carousel",
  "story",
];

// =========================
// Common Fields
// =========================

const clientId = Joi.number()
  .integer()
  .positive()
  .required()
  .messages({
    "number.base": "Client ID must be a number.",
    "number.integer": "Client ID must be an integer.",
    "number.positive": "Client ID must be greater than 0.",
    "any.required": "Client ID is required.",
  });

const postDate = Joi.string()
  .pattern(/^\d{4}-\d{2}-\d{2}$/)
  .required()
  .messages({
    "string.pattern.base":
      "Post date must be in YYYY-MM-DD format.",
    "any.required": "Post date is required.",
  });

const platform = Joi.string()
  .valid(...PLATFORM_VALUES)
  .required()
  .messages({
    "any.only":
      "Platform must be one of instagram, facebook, linkedin, or youtube.",
    "any.required": "Platform is required.",
  });

const status = Joi.string()
  .valid(...STATUS_VALUES)
  .default("draft")
  .messages({
    "any.only": "Invalid social calendar status.",
  });

const contentType = Joi.string()
  .valid(...CONTENT_TYPE_VALUES)
  .required()
  .messages({
    "any.only":
      "Content type must be one of post, reel, carousel, or story.",
    "any.required": "Content type is required.",
  });

const note = Joi.string()
  .allow("", null)
  .optional()
  .messages({
    "string.base": "Note must be a string.",
  });

// =========================
// Media Validation
// =========================

const postMediaItem = Joi.object({
  media_type: Joi.string()
    .valid("thumbnail", "image", "video")
    .required()
    .messages({
      "any.only":
        "Media type must be thumbnail, image, or video.",
      "any.required": "Media type is required.",
    }),

  file_url: Joi.string()
    .uri({
      scheme: ["http", "https"],
    })
    .max(2048)
    .required()
    .messages({
      "string.uri": "Please provide a valid media URL.",
      "string.max": "Media URL cannot exceed 2048 characters.",
      "any.required": "Media URL is required.",
    }),

  public_id: Joi.string()
    .trim()
    .max(255)
    .required()
    .messages({
      "string.max": "Cloudinary public ID cannot exceed 255 characters.",
      "any.required": "Cloudinary public ID is required.",
    }),

  mime_type: Joi.string()
    .max(100)
    .allow(null)
    .optional(),

  file_size: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .optional(),

  sort_order: Joi.number()
    .integer()
    .min(0)
    .optional(),
});

const media = Joi.array()
  .items(postMediaItem)
  .optional()
  .messages({
    "array.base": "Media must be an array.",
  });

// =========================
// Create Social Calendar Post
// =========================

const createSocialCalendarSchema = Joi.object({
  client_id: clientId,

  social_account_id: Joi.number()
    .integer()
    .positive()
    .allow(null)
    .optional()
    .messages({
      "number.base": "Social account ID must be a number.",
      "number.integer": "Social account ID must be an integer.",
      "number.positive": "Social account ID must be greater than 0.",
    }),
    media,
  post_date: postDate,

  platform,

  status: status.default("draft"),

  content_type: contentType,

  note,
});

// =========================
// Update Social Calendar Post
// =========================

const updateSocialCalendarSchema = Joi.object({
  client_id: Joi.number()
    .integer()
    .positive()
    .optional()
    .messages({
      "number.base": "Client ID must be a number.",
      "number.integer": "Client ID must be an integer.",
      "number.positive": "Client ID must be greater than 0.",
    }),

    social_account_id: Joi.number()
  .integer()
  .positive()
  .allow(null)
  .optional()
  .messages({
    "number.base": "Social account ID must be a number.",
    "number.integer": "Social account ID must be an integer.",
    "number.positive": "Social account ID must be greater than 0.",
  }),
  media,
  post_date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .messages({
      "string.pattern.base":
        "Post date must be in YYYY-MM-DD format.",
    }),

  platform: Joi.string()
    .valid(...PLATFORM_VALUES)
    .optional()
    .messages({
      "any.only":
        "Platform must be one of instagram, facebook, linkedin, or youtube.",
    }),

  content_type: Joi.string()
    .valid(...CONTENT_TYPE_VALUES)
    .optional()
    .messages({
      "any.only":
        "Content type must be one of post, reel, carousel, or story.",
    }),

  note,
})
  .min(1)
  .messages({
    "object.min":
      "At least one field is required to update the social calendar post.",
  });

// =========================
// Get Social Calendar Post By ID
// =========================

const getSocialCalendarByIdSchema = Joi.object({
  id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      "number.base": "Post ID must be a number.",
      "number.integer": "Post ID must be an integer.",
      "number.positive": "Post ID must be greater than 0.",
      "any.required": "Post ID is required.",
    }),
});

// =========================
// Delete Social Calendar Post
// =========================

const deleteSocialCalendarSchema = Joi.object({
  id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      "number.base": "Post ID must be a number.",
      "number.integer": "Post ID must be an integer.",
      "number.positive": "Post ID must be greater than 0.",
      "any.required": "Post ID is required.",
    }),
});

// =========================
// Get/List Social Calendar Posts
// =========================

const getSocialCalendarListSchema = Joi.object({
  client_id: Joi.number()
    .integer()
    .positive()
    .optional()
    .messages({
      "number.base": "Client ID must be a number.",
      "number.integer": "Client ID must be an integer.",
      "number.positive": "Client ID must be greater than 0.",
    }),

  start_date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .messages({
      "string.pattern.base":
        "Start date must be in YYYY-MM-DD format.",
    }),

  end_date: Joi.string()
    .pattern(/^\d{4}-\d{2}-\d{2}$/)
    .optional()
    .messages({
      "string.pattern.base":
        "End date must be in YYYY-MM-DD format.",
    }),

  platform: Joi.string()
    .valid(...PLATFORM_VALUES)
    .optional()
    .messages({
      "any.only":
        "Platform must be one of instagram, facebook, linkedin, or youtube.",
    }),

  status: Joi.string()
    .valid(...STATUS_VALUES)
    .optional()
    .messages({
      "any.only":
        "Status must be one of draft, approved, scheduled, or published.",
    }),

  content_type: Joi.string()
    .valid(...CONTENT_TYPE_VALUES)
    .optional()
    .messages({
      "any.only":
        "Content type must be one of post, reel, carousel, or story.",
    }),
});


/* =========================
   Schedule Social Calendar Post
========================= */

const scheduleSocialCalendarSchema = Joi.object({
  scheduled_at: Joi.date()
    .iso()
    .required()
    .messages({
      "date.base": "Scheduled date must be a valid date.",
      "date.format": "Scheduled date must be in valid ISO format.",
      "any.required": "Scheduled date and time is required.",
    }),
});

/* =========================
   Get Client Social Accounts
========================= */

const getClientSocialAccountsSchema = Joi.object({
  client_id: Joi.number()
    .integer()
    .positive()
    .required()
    .messages({
      "number.base": "Client ID must be a number.",
      "number.integer": "Client ID must be an integer.",
      "number.positive": "Client ID must be greater than 0.",
      "any.required": "Client ID is required.",
    }),

  platform: Joi.string()
    .valid(...PLATFORM_VALUES)
    .optional()
    .messages({
      "any.only":
        "Platform must be one of instagram, facebook, linkedin, or youtube.",
    }),
});

// =========================
// Export
// =========================

module.exports = {
  createSocialCalendarSchema,
  updateSocialCalendarSchema,
  getSocialCalendarByIdSchema,
  deleteSocialCalendarSchema,
  getSocialCalendarListSchema,
  scheduleSocialCalendarSchema,
  getClientSocialAccountsSchema,
};