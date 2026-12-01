# Database schema reference

_Generated from `src/models/*.js` by `npm run docs:schema` — do not edit by hand._

There are **24 collections**. Field type `ObjectId → X` is a link to a document of collection X.

## Contents

- **Accounts & access**: [users](#users), [userpreferences](#userpreferences), [sitecollaborators](#sitecollaborators), [notifications](#notifications)
- **Sites & editor (Editor page)**: [sites](#sites), [sitethemes](#sitethemes), [pages](#pages), [sitesettings](#sitesettings), [siteversions](#siteversions), [userdatas](#userdatas), [uploads](#uploads)
- **Home page**: [templates](#templates)
- **Publishing & visitors**: [publishedsites](#publishedsites), [pageviews](#pageviews), [formresponses](#formresponses), [submissions](#submissions)
- **Shop**: [products](#products), [coupons](#coupons), [orders](#orders)
- **Electronics store CRM & admin**: [electrocustomers](#electrocustomers), [electroorders](#electroorders), [electroactivities](#electroactivities), [auditlogs](#auditlogs), [staffmembers](#staffmembers)

---

## Accounts & access

### users

Model: `User` · file: `src/models/User.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `name` | String | required, max 80 chars, trimmed | — |
| `email` | String | required, unique, lowercase, trimmed | — |
| `password` | String | required, min 6 chars, hidden by default | — |
| `avatar` | String | — | `null` |
| `role` | String | one of: super_admin / admin / editor / viewer, indexed | `"editor"` |
| `status` | String | one of: active / suspended | `"active"` |
| `tokenVersion` | Number | — | `0` |
| `lastLoginAt` | Date | — | `null` |
| `passwordResetToken` | String | hidden by default | — |
| `passwordResetExpires` | Date | hidden by default | — |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- email — unique
- role

### userpreferences

Model: `UserPreference` · file: `src/models/UserPreference.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `user` | ObjectId → User | required, unique | — |
| `favoriteSiteIds` | Array<String> | — | `[]` |
| `favoriteTemplateIds` | Array<String> | — | `[]` |
| `home.view` | String | one of: grid / list | `"grid"` |
| `home.sortBy` | String | one of: recent / name / created / modified | `"recent"` |
| `home.category` | String | — | `"all"` |
| `recentSearches` | Array<String> | — | `[]` |
| `ui` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- user — unique

### sitecollaborators

Model: `SiteCollaborator` · file: `src/models/SiteCollaborator.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `site` | ObjectId → Site | required, indexed | — |
| `owner` | ObjectId → User | required | — |
| `email` | String | required, lowercase, trimmed | — |
| `user` | ObjectId → User | indexed | `null` |
| `role` | String | one of: Editor / Viewer | `"Viewer"` |
| `status` | String | one of: pending / active | `"pending"` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- site
- user
- site + email — unique

### notifications

Model: `Notification` · file: `src/models/Notification.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `user` | ObjectId → User | required | — |
| `type` | String | one of: order / payment / submission / invite / system | `"system"` |
| `title` | String | required, max 200 chars | — |
| `body` | String | max 1000 chars | `""` |
| `link` | String | max 300 chars | `""` |
| `data` | Mixed | — | (computed) |
| `read` | Boolean | — | `false` |
| `readAt` | Date | — | `null` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- user + read + createdAt (desc)

---

## Sites & editor (Editor page)

### sites

Model: `Site` · file: `src/models/Site.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `clientId` | String | required | — |
| `title` | String | required, trimmed | `"Untitled site"` |
| `pageTitle` | String | — | `"Your page title"` |
| `thumb` | String | — | `"blank"` |
| `templateId` | String | — | `null` |
| `blocks` | Mixed | — | (computed) |
| `heroColor` | String | — | `"#2f3b40"` |
| `heroImage` | String | — | `null` |
| `heroVideo` | String | — | `null` |
| `siteBgColor` | String | — | `"#ffffff"` |
| `themeFont` | String | — | `"google-sans"` |
| `titleSize` | Number | — | `48` |
| `fontWeight` | String | — | `"300"` |
| `fontStyle` | String | — | `"normal"` |
| `bodySize` | String | — | `"text-base"` |
| `textColor` | String | — | `"#000000"` |
| `showHeader` | Boolean | — | `true` |
| `headerData` | Mixed | — | (computed) |
| `showHero` | Boolean | — | `true` |
| `heroData` | Mixed | — | (computed) |
| `heroTitlePos` | Mixed | — | `null` |
| `heroSubtitlePos` | Mixed | — | `null` |
| `heroBadgePos` | Mixed | — | `null` |
| `heroButtonsPos` | Mixed | — | `null` |
| `heroSitenamePos` | Mixed | — | `null` |
| `heroSpotlightPos` | Mixed | — | `null` |
| `extra` | Mixed | — | (computed) |
| `customDomain` | String | lowercase, trimmed | — |
| `isPublished` | Boolean | indexed | `false` |
| `publishedAt` | Date | — | `null` |
| `subdomain` | String | lowercase, trimmed | — |
| `domainVerified` | Boolean | — | `false` |
| `domainVerifiedAt` | Date | — | `null` |
| `strictPricing` | Boolean | — | `false` |
| `generalAccess.visibility` | String | one of: restricted / anyone_with_link / public | `"restricted"` |
| `generalAccess.linkRole` | String | one of: Viewer / Editor | `"Viewer"` |
| `isTrashed` | Boolean | indexed | `false` |
| `trashedAt` | Date | — | `null` |
| `lastOpenedAt` | Date | — | now |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- isPublished
- isTrashed
- owner + clientId — unique
- owner + isTrashed + lastOpenedAt (desc)
- customDomain — unique, sparse
- subdomain — unique, sparse

### sitethemes

Model: `SiteTheme` · file: `src/models/SiteTheme.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `siteClientId` | String | required | — |
| `logo` | String | — | — |
| `activeTemplateId` | String | — | — |
| `font` | String | — | — |
| `titleSize` | Number | — | — |
| `fontWeight` | String | — | — |
| `fontStyle` | String | — | — |
| `bodySize` | String | — | — |
| `textColor` | String | — | — |
| `siteBgColor` | String | — | — |
| `showHeader` | Boolean | — | — |
| `header` | Mixed | — | — |
| `showHero` | Boolean | — | — |
| `hero` | Mixed | — | — |
| `heroPositions.title` | Mixed | — | — |
| `heroPositions.subtitle` | Mixed | — | — |
| `heroPositions.badge` | Mixed | — | — |
| `heroPositions.buttons` | Mixed | — | — |
| `heroPositions.siteName` | Mixed | — | — |
| `heroPositions.spotlight` | Mixed | — | — |
| `mode` | String | one of: single / multi | — |
| `cart.bg` | String | — | — |
| `cart.text` | String | — | — |
| `toast.bg` | String | — | — |
| `toast.text` | String | — | — |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + siteClientId — unique

### pages

Model: `Page` · file: `src/models/Page.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `siteClientId` | String | required | — |
| `pageId` | String | required | — |
| `name` | String | — | `""` |
| `slug` | String | — | `""` |
| `pageTitle` | String | — | — |
| `position` | Number | — | `0` |
| `blocks` | Array<Mixed> | — | `[]` |
| `seo.title` | String | — | — |
| `seo.description` | String | — | — |
| `seo.image` | String | — | — |
| `extra` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + siteClientId + pageId — unique
- owner + siteClientId + position

### sitesettings

Model: `SiteSetting` · file: `src/models/SiteSetting.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `siteClientId` | String | required | — |
| `key` | String | required | — |
| `value` | String | — | `""` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + siteClientId + key — unique

### siteversions

Model: `SiteVersion` · file: `src/models/SiteVersion.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `site` | ObjectId → Site | required | — |
| `siteClientId` | String | required | — |
| `kind` | String | one of: auto / manual / publish / restore-backup | `"manual"` |
| `label` | String | — | `""` |
| `createdBy` | ObjectId → User | — | `null` |
| `snapshot` | Mixed | — | (computed) |
| `blockCount` | Number | — | `0` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- site + createdAt (desc)
- site + kind + createdAt (desc)

### userdatas

Model: `UserData` · file: `src/models/UserData.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required | — |
| `key` | String | required | — |
| `value` | String | — | `""` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner + key — unique

### uploads

Model: `Upload` · file: `src/models/Upload.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `filename` | String | required | — |
| `originalName` | String | — | `""` |
| `mimetype` | String | required | — |
| `size` | Number | required | — |
| `data` | Buffer | required, hidden by default | — |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner

---

## Home page

### templates

Model: `Template` · file: `src/models/Template.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `kind` | String | required, one of: home / website | — |
| `templateId` | String | required | — |
| `title` | String | required | — |
| `category` | String | indexed | `"all"` |
| `tag` | String | — | `""` |
| `description` | String | — | `""` |
| `price` | String | — | `""` |
| `siteName` | String | — | `""` |
| `pageTitle` | String | — | `""` |
| `heroColor` | String | — | `""` |
| `heroImage` | String | — | `""` |
| `thumbnail` | String | — | `""` |
| `data` | Mixed | — | (computed) |
| `active` | Boolean | indexed | `true` |
| `featured` | Boolean | — | `false` |
| `sortOrder` | Number | — | `0` |
| `usageCount` | Number | — | `0` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- category
- active
- kind + templateId — unique
- kind + active + sortOrder

---

## Publishing & visitors

### publishedsites

Model: `PublishedSite` · file: `src/models/PublishedSite.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `site` | ObjectId → Site | required, unique | — |
| `owner` | ObjectId → User | required, indexed | — |
| `snapshot` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- site — unique
- owner

### pageviews

Model: `PageView` · file: `src/models/PageView.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required | — |
| `site` | ObjectId → Site | required | — |
| `siteClientId` | String | required | — |
| `path` | String | — | `"/"` |
| `referrer` | String | — | `""` |
| `device` | String | one of: desktop / mobile / tablet | `"desktop"` |
| `visitor` | String | required | — |
| `day` | String | required | — |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- site + day
- owner + createdAt (desc)

### formresponses

Model: `FormResponse` · file: `src/models/FormResponse.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `storageKey` | String | required | — |
| `siteClientId` | String | — | `"default"` |
| `blockId` | String | — | `""` |
| `submissionId` | String | required | — |
| `submittedAt` | Date | — | now |
| `answers` | Mixed | — | (computed) |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + storageKey + submissionId — unique
- owner + siteClientId + submittedAt (desc)

### submissions

Model: `Submission` · file: `src/models/Submission.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `site` | ObjectId → Site | required | — |
| `siteClientId` | String | required | — |
| `type` | String | one of: reservation / booking / enquiry / contact / franchise / newsletter / feedback / other | `"enquiry"` |
| `status` | String | one of: new / confirmed / done / spam | `"new"` |
| `name` | String | — | `""` |
| `email` | String | lowercase | `""` |
| `phone` | String | — | `""` |
| `message` | String | — | `""` |
| `data` | Mixed | — | (computed) |
| `note` | String | — | `""` |
| `sourceBlock` | String | — | `""` |
| `ip` | String | — | `""` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + siteClientId + createdAt (desc)
- owner + status + type
- site + type + email

---

## Shop

### products

Model: `Product` · file: `src/models/Product.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `site` | ObjectId → Site | required | — |
| `siteClientId` | String | required | — |
| `name` | String | required, max 200 chars, trimmed | — |
| `description` | String | max 2000 chars | `""` |
| `category` | String | max 100 chars | `""` |
| `price` | Number | required, min 0, max 10000000 | — |
| `compareAtPrice` | Number | min 0 | `null` |
| `image` | String | — | `""` |
| `images` | Array<String> | — | `[]` |
| `sku` | String | max 60 chars | `""` |
| `tags` | Array<String> | — | `[]` |
| `variants` | Array<Mixed> | — | `[]` |
| `trackStock` | Boolean | — | `false` |
| `stock` | Number | min 0 | `0` |
| `available` | Boolean | — | `true` |
| `position` | Number | — | `0` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- site + position + createdAt
- owner + siteClientId + sku

### coupons

Model: `Coupon` · file: `src/models/Coupon.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `siteClientId` | String | — | `""` |
| `code` | String | required, max 40 chars, uppercase, trimmed | — |
| `description` | String | max 200 chars | `""` |
| `type` | String | required, one of: percent / fixed / free_delivery | — |
| `value` | Number | min 0 | `0` |
| `minSubtotal` | Number | min 0 | `0` |
| `maxDiscount` | Number | min 0 | `null` |
| `startsAt` | Date | — | `null` |
| `expiresAt` | Date | — | `null` |
| `usageLimit` | Number | min 1 | `null` |
| `perCustomerLimit` | Number | min 1 | `null` |
| `usedCount` | Number | min 0 | `0` |
| `active` | Boolean | — | `true` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + siteClientId + code — unique

### orders

Model: `Order` · file: `src/models/Order.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `site` | ObjectId → Site | required | — |
| `siteClientId` | String | required | — |
| `orderNumber` | String | required, unique | — |
| `customer.name` | String | — | `""` |
| `customer.email` | String | lowercase | `""` |
| `customer.phone` | String | — | `""` |
| `customer.address` | String | — | `""` |
| `items` | Array<Mixed> | — | — |
| `subtotal` | Number | — | `0` |
| `discount` | Number | — | `0` |
| `couponCode` | String | — | `""` |
| `couponId` | ObjectId → Coupon | — | `null` |
| `tax` | Number | — | `0` |
| `deliveryFee` | Number | — | `0` |
| `total` | Number | — | `0` |
| `currency` | String | — | `"INR"` |
| `paymentMethod` | String | one of: cod / online | `"cod"` |
| `paymentStatus` | String | one of: pending / paid / failed / refunded | `"pending"` |
| `status` | String | one of: placed / confirmed / preparing / shipped / delivered / cancelled | `"placed"` |
| `payment.provider` | String | — | `""` |
| `payment.providerOrderId` | String | — | `""` |
| `payment.paymentId` | String | — | `""` |
| `payment.paidAt` | Date | — | `null` |
| `released` | Boolean | — | `false` |
| `notes` | String | — | `""` |
| `ip` | String | — | `""` |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- orderNumber — unique
- owner + siteClientId + createdAt (desc)
- owner + status + paymentStatus
- payment.providerOrderId

---

## Electronics store CRM & admin

### electrocustomers

Model: `ElectroCustomer` · file: `src/models/ElectroCustomer.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `customerId` | String | required | — |
| `name` | String | — | `""` |
| `email` | String | lowercase, trimmed | `""` |
| `phone` | String | — | `""` |
| `tier` | String | — | `"New Customer"` |
| `status` | String | — | `"Active"` |
| `loyaltyPoints` | Number | — | `0` |
| `seq` | Number | — | `0` |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + customerId — unique
- owner + email
- owner + seq (desc)

### electroorders

Model: `ElectroOrder` · file: `src/models/ElectroOrder.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `orderId` | String | required | — |
| `customerId` | String | indexed | `""` |
| `customerName` | String | — | `""` |
| `totalAmount` | Number | — | `0` |
| `paymentStatus` | String | — | `"Paid"` |
| `shippingStatus` | String | indexed | `"Processing"` |
| `placedAt` | Date | — | now |
| `seq` | Number | — | `0` |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- customerId
- shippingStatus
- owner + orderId — unique
- owner + placedAt (desc)
- owner + seq (desc)

### electroactivities

Model: `ElectroActivity` · file: `src/models/ElectroActivity.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `activityId` | String | required | — |
| `customerId` | String | — | `""` |
| `action` | String | — | `""` |
| `seq` | Number | — | `0` |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + activityId — unique
- owner + seq (desc)

### auditlogs

Model: `AuditLog` · file: `src/models/AuditLog.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `logId` | String | required | — |
| `actor` | String | — | `""` |
| `action` | String | — | `""` |
| `severity` | String | — | `"info"` |
| `ip` | String | — | `""` |
| `seq` | Number | — | `0` |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + logId — unique
- owner + seq (desc)

### staffmembers

Model: `StaffMember` · file: `src/models/StaffMember.js`

| Field | Type | Rules | Default |
|---|---|---|---|
| `owner` | ObjectId → User | required, indexed | — |
| `staffId` | String | required | — |
| `name` | String | — | `""` |
| `email` | String | lowercase, trimmed | `""` |
| `role` | String | — | `""` |
| `seq` | Number | — | `0` |
| `data` | Mixed | — | (computed) |
| `_id` | ObjectId | — | — |
| `createdAt` | Date | — | — |
| `updatedAt` | Date | — | — |
| `createdAt`, `updatedAt` | Date | automatic | now |

**Indexes**

- owner
- owner + staffId — unique

---

## How collections are linked

```mermaid
erDiagram
    User ||--o{ UserPreference : "user"
    Site ||--o{ SiteCollaborator : "site"
    User ||--o{ SiteCollaborator : "owner"
    User ||--o{ SiteCollaborator : "user"
    User ||--o{ Notification : "user"
    User ||--o{ Site : "owner"
    User ||--o{ SiteTheme : "owner"
    User ||--o{ Page : "owner"
    User ||--o{ SiteSetting : "owner"
    User ||--o{ SiteVersion : "owner"
    Site ||--o{ SiteVersion : "site"
    User ||--o{ SiteVersion : "createdBy"
    User ||--o{ UserData : "owner"
    User ||--o{ Upload : "owner"
    Site ||--o{ PublishedSite : "site"
    User ||--o{ PublishedSite : "owner"
    User ||--o{ PageView : "owner"
    Site ||--o{ PageView : "site"
    User ||--o{ FormResponse : "owner"
    User ||--o{ Submission : "owner"
    Site ||--o{ Submission : "site"
    User ||--o{ Product : "owner"
    Site ||--o{ Product : "site"
    User ||--o{ Coupon : "owner"
    User ||--o{ Order : "owner"
    Site ||--o{ Order : "site"
    Coupon ||--o{ Order : "couponId"
    User ||--o{ ElectroCustomer : "owner"
    User ||--o{ ElectroOrder : "owner"
    User ||--o{ ElectroActivity : "owner"
    User ||--o{ AuditLog : "owner"
    User ||--o{ StaffMember : "owner"
```

Sites are also linked by the editor's own numeric id (`siteClientId`) in `sitethemes`, `pages`, `sitesettings`, `formresponses`, `orders`, `submissions`, `coupons` and `pageviews`, together with the owner. Per-site data is always scoped to its `owner`.